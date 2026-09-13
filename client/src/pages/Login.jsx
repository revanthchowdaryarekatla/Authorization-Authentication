import React, { useContext, useState } from "react";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();

  const {
    backendUrl,
    setIsLoggedin,
    getUserData,
  } = useContext(AppContext);

  const [state, setState] = useState("Login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      let data;

      if (state === "Sign Up") {
        const response = await axios.post(
          `${backendUrl}/api/auth/register`,
          {
            name,
            email,
            password,
          },
          {
            withCredentials: true,
          }
        );

        data = response.data;
      } else {
        const response = await axios.post(
          `${backendUrl}/api/auth/login`,
          {
            email,
            password,
          },
          {
            withCredentials: true,
          }
        );

        data = response.data;
      }

      if (data.sucess) {
        setIsLoggedin(true);

        await getUserData();

        toast.success(
          state === "Login"
            ? "Login successful"
            : "Account created successfully"
        );

        navigate("/");
      } else {
        toast.error(data.message || "Something went wrong");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Something went wrong"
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

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-7 sm:p-9">

          {/* Heading */}
          <div className="text-center mb-8">

            <h1 className="text-3xl font-semibold text-gray-800">
              {state === "Login"
                ? "Welcome Back"
                : "Create Account"}
            </h1>

            <p className="text-gray-500 mt-2">
              {state === "Login"
                ? "Login to continue to your account"
                : "Create your account to get started"}
            </p>

          </div>

          <form onSubmit={onSubmitHandler}>

            {/* Name */}
            {state === "Sign Up" && (
              <div className="mb-5">

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>

                <div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-indigo-500">

                  <img
                    src={assets.person_icon}
                    alt=""
                    className="w-5"
                  />

                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    required
                    className="w-full px-3 py-3 outline-none"
                  />

                </div>

              </div>
            )}

            {/* Email */}
            <div className="mb-5">

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>

              <div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-indigo-500">

                <img
                  src={assets.mail_icon}
                  alt=""
                  className="w-5"
                />

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                  className="w-full px-3 py-3 outline-none"
                />

              </div>

            </div>

            {/* Password */}
            <div className="mb-2">

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>

              <div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-indigo-500">

                <img
                  src={assets.lock_icon}
                  alt=""
                  className="w-5"
                />

                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  required
                  className="w-full px-3 py-3 outline-none"
                />

              </div>

            </div>

            {/* Forgot password */}
            {state === "Login" && (
              <div className="text-right mb-6">

                <button
                  type="button"
                  onClick={() =>
                    navigate("/reset-password")
                  }
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Forgot Password?
                </button>

              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : state === "Login"
                ? "Login"
                : "Create Account"}
            </button>

          </form>

          {/* Switch Login/Register */}
          <div className="text-center mt-6 text-sm text-gray-500">

            {state === "Login" ? (
              <>
                Don't have an account?{" "}
                <button
                  onClick={() => setState("Sign Up")}
                  className="text-indigo-600 font-medium hover:underline"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  onClick={() => setState("Login")}
                  className="text-indigo-600 font-medium hover:underline"
                >
                  Login
                </button>
              </>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default Login;