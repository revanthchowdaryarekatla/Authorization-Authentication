import React, { useContext } from "react";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const { userData, isLoggedin } = useContext(AppContext);

  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center mt-20 px-4 text-center text-gray-800">

      {/* Profile Image */}
      <img
        src={assets.header_img}
        alt=""
        className="w-32 h-32 sm:w-36 sm:h-36 rounded-full mb-6 object-cover"
      />

      {/* Greeting */}
      <h1 className="flex items-center gap-2 text-xl sm:text-3xl font-medium mb-2">
        Hey{" "}
        {isLoggedin
          ? userData?.name || "Developer"
          : "Developer"}

        <img
          src={assets.hand_wave}
          alt=""
          className="w-8 aspect-square"
        />
      </h1>

      {/* Main Heading */}
      <h2 className="text-3xl sm:text-5xl font-semibold mb-4">
        Welcome to our App
      </h2>

      {/* Description */}
      <p className="mb-8 max-w-lg text-gray-500 leading-relaxed">
        Let's start with a quick product tour and we
        will have you up and running in no time!
      </p>

      {!isLoggedin && (
        <button
          onClick={() => navigate("/login")}
          className="bg-black text-white px-8 py-3 rounded-full hover:bg-gray-800 transition-all"
        >
          Get Started
        </button>
      )}

      {isLoggedin && !userData?.isAccountVerified && (
        <button
          onClick={() => navigate("/email-verify")}
          className="bg-black text-white px-8 py-3 rounded-full hover:bg-gray-800 transition-all"
        >
          Verify Email
        </button>
      )}

      {isLoggedin && userData?.isAccountVerified && (
        <div className="flex items-center gap-2 text-green-600 font-medium">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          Account Verified
        </div>
      )}

    </div>
  );
};

export default Header;