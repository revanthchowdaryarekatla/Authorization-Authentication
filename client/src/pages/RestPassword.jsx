import React, {
  useContext,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";

const RestPassword = () => {
  const { backendUrl } = useContext(AppContext);

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [otp, setOtp] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  const [newPassword, setNewPassword] =
    useState("");

  const [step, setStep] = useState(1);

  const [loading, setLoading] = useState(false);

  const inputRefs = useRef([]);

  const sendResetOtp = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const { data } = await axios.post(
        `${backendUrl}/api/auth/send-reset-otp`,
        {
          email,
        }
      );

      if (data.sucess) {
        toast.success(data.message);
        setStep(2);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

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

  const handleResetPassword = async (e) => {
    e.preventDefault();

    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      toast.error("Please enter the 6-digit OTP");
      return;
    }

    if (newPassword.length < 6) {
      toast.error(
        "Password must contain at least 6 characters"
      );
      return;
    }

    setLoading(true);

    try {
      const { data } = await axios.post(
        `${backendUrl}/api/auth/reset-password`,
        {
          email,
          otp: enteredOtp,
          newPassword,
        }
      );

      if (data.sucess) {
        toast.success(data.message);

        navigate("/login");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4">

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex justify-center mb-8">
          <img
            src={assets.logo}
            alt="Logo"
            className="w-32 cursor-pointer"
            onClick={() => navigate("/")}
          />
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-7 sm:p-9">

          <div className="text-center mb-8">

            <div className="w-16 h-16 mx-auto rounded-full bg-indigo-100 flex items-center justify-center mb-5">
              <img
                src={assets.lock_icon}
                alt=""
                className="w-8"
              />
            </div>

            <h1 className="text-3xl font-semibold text-gray-800">
              Reset Password
            </h1>

            <p className="text-gray-500 mt-2">
              {step === 1
                ? "Enter your email to receive a reset code"
                : "Enter the OTP and your new password"}
            </p>

          </div>

          {/* STEP 1 */}
          {step === 1 && (
            <form onSubmit={sendResetOtp}>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>

              <div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-indigo-500">

                <img
                  src={assets.mail_icon}
                  alt=""
                  className="w-5"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  placeholder="Enter your email"
                  required
                  className="w-full px-3 py-3 outline-none"
                />

              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
              >
                {loading
                  ? "Sending..."
                  : "Send OTP"}
              </button>

            </form>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form onSubmit={handleResetPassword}>

              <p className="text-sm text-gray-500 mb-5 text-center">
                OTP sent to{" "}
                <span className="font-medium text-gray-700">
                  {email}
                </span>
              </p>

              {/* OTP */}
              <div className="flex justify-center gap-2 mb-7">

                {otp.map((value, index) => (
                  <input
                    key={index}
                    ref={(el) =>
                      (inputRefs.current[index] = el)
                    }
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={value}
                    onChange={(e) =>
                      handleOtpChange(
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

              {/* New password */}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Password
              </label>

              <div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-indigo-500">

                <img
                  src={assets.lock_icon}
                  alt=""
                  className="w-5"
                />

                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) =>
                    setNewPassword(e.target.value)
                  }
                  placeholder="Enter new password"
                  required
                  className="w-full px-3 py-3 outline-none"
                />

              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
              >
                {loading
                  ? "Resetting..."
                  : "Reset Password"}
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full mt-4 text-sm text-indigo-600 hover:underline"
              >
                Change Email
              </button>

            </form>
          )}

          {/* Back */}
          <button
            onClick={() => navigate("/login")}
            className="w-full mt-5 text-sm text-gray-500 hover:text-gray-800"
          >
            ← Back to Login
          </button>

        </div>

      </div>

    </div>
  );
};

export default RestPassword;