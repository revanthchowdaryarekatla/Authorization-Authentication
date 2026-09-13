import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";

const EmailVerify = () => {
    const {
        backendUrl,
        userData,
        getUserData,
        isLoggedin,
    } = useContext(AppContext);

    const navigate = useNavigate();

    const [otp, setOtp] = useState([
        "",
        "",
        "",
        "",
        "",
        "",
    ]);

    const [loading, setLoading] = useState(false);

    const inputRefs = useRef([]);

    // If user is already verified, don't allow this page
    useEffect(() => {
        if (!isLoggedin) {
            navigate("/login");
            return;
        }

        if (userData?.isAccountVerified) {
            toast.info("Your email is already verified.");
            navigate("/");
        }
    }, [isLoggedin, userData, navigate]);

    // Send verification OTP only if email is not verified
    useEffect(() => {
        if (
            isLoggedin &&
            userData &&
            !userData.isAccountVerified
        ) {
            sendVerificationOtp();
        }
    }, [isLoggedin, userData]);

    const sendVerificationOtp = async () => {
        // Extra protection
        if (userData?.isAccountVerified) {
            toast.info("Your email is already verified.");
            navigate("/");
            return;
        }

        try {
            const { data } = await axios.post(
                `${backendUrl}/api/auth/send-verify-otp`,
                {},
                {
                    withCredentials: true,
                }
            );

            if (data.sucess) {
                toast.success(data.message);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to send verification OTP"
            );
        }
    };

    const handleChange = (value, index) => {
        if (!/^\d?$/.test(value)) {
            return;
        }

        const newOtp = [...otp];
        newOtp[index] = value;

        setOtp(newOtp);

        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (
            e.key === "Backspace" &&
            !otp[index] &&
            index > 0
        ) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();

        const pastedOtp = e.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 6);

        if (!pastedOtp) {
            return;
        }

        const newOtp = [...otp];

        pastedOtp.split("").forEach((digit, index) => {
            newOtp[index] = digit;
        });

        setOtp(newOtp);

        const nextIndex = Math.min(
            pastedOtp.length,
            5
        );

        inputRefs.current[nextIndex]?.focus();
    };

    const onSubmitHandler = async (e) => {
        e.preventDefault();

        const enteredOtp = otp.join("");

        if (enteredOtp.length !== 6) {
            toast.error("Please enter the 6-digit OTP");
            return;
        }

        setLoading(true);

        try {
            const { data } = await axios.post(
                `${backendUrl}/api/auth/verify-account`,
                {
                    otp: enteredOtp,
                },
                {
                    withCredentials: true,
                }
            );

            if (data.sucess) {
                toast.success(data.message);

                await getUserData();

                navigate("/");
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Email verification failed"
            );
        } finally {
            setLoading(false);
        }
    };

    // Don't render anything while redirecting
    if (!isLoggedin || userData?.isAccountVerified) {
        return null;
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-5">

            <div className="w-full max-w-md">

                {/* Logo */}
                <div className="flex justify-center mb-8">
                    <img
                        src={assets.logo}
                        alt="Logo"
                        onClick={() => navigate("/")}
                        className="w-32 cursor-pointer"
                    />
                </div>

                {/* Card */}
                <div className="bg-white rounded-2xl shadow-xl p-7 sm:p-9">

                    {/* Icon and Heading */}
                    <div className="text-center">

                        <div className="w-16 h-16 mx-auto rounded-full bg-indigo-100 flex items-center justify-center mb-5">
                            <img
                                src={assets.mail_icon}
                                alt=""
                                className="w-8"
                            />
                        </div>

                        <h1 className="text-3xl font-semibold text-gray-800">
                            Verify Your Email
                        </h1>

                        <p className="text-gray-500 mt-3">
                            We've sent a 6-digit verification
                            code to your email address.
                        </p>

                    </div>

                    {/* OTP Form */}
                    <form
                        onSubmit={onSubmitHandler}
                        className="mt-8"
                    >

                        <div
                            className="flex justify-center gap-2 sm:gap-3"
                            onPaste={handlePaste}
                        >
                            {otp.map((value, index) => (
                                <input
                                    key={index}
                                    ref={(element) =>
                                        (inputRefs.current[index] =
                                            element)
                                    }
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={value}
                                    onChange={(e) =>
                                        handleChange(
                                            e.target.value,
                                            index
                                        )
                                    }
                                    onKeyDown={(e) =>
                                        handleKeyDown(e, index)
                                    }
                                    className="w-11 h-13 sm:w-12 sm:h-14 border border-gray-300 rounded-lg text-center text-xl font-semibold outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            ))}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-8 bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
                        >
                            {loading
                                ? "Verifying..."
                                : "Verify Email"}
                        </button>

                    </form>

                    {/* Resend */}
                    <div className="text-center mt-5">

                        <button
                            type="button"
                            onClick={sendVerificationOtp}
                            className="text-sm text-indigo-600 hover:underline"
                        >
                            Didn't receive the code? Resend
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default EmailVerify;