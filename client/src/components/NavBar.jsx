import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";

const NavBar = () => {
    const {
        isLoggedin,
        userData,
        logout,
    } = useContext(AppContext);

    const navigate = useNavigate();

    const [showMenu, setShowMenu] = useState(false);

    const handleLogout = async () => {
        setShowMenu(false);

        await logout();

        navigate("/");
    };

    return (
        <nav className="w-full flex items-center justify-between px-5 sm:px-10 lg:px-20 py-5 absolute top-0 left-0 z-50">

            {/* Logo */}
            <img
                src={assets.logo}
                alt="Logo"
                onClick={() => navigate("/")}
                className="w-28 sm:w-32 cursor-pointer"
            />

            {/* Login button */}
            {!isLoggedin && (
                <button
                    onClick={() => navigate("/login")}
                    className="flex items-center gap-2 border border-gray-400 px-5 sm:px-7 py-2 rounded-full text-gray-800 hover:bg-gray-100 transition"
                >
                    Login

                    <img
                        src={assets.arrow_icon}
                        alt=""
                        className="w-4"
                    />
                </button>
            )}

            {/* Logged in user */}
            {isLoggedin && (
                <div className="relative">

                    {/* Profile */}
                    <button
                        onClick={() =>
                            setShowMenu(!showMenu)
                        }
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black text-white flex items-center justify-center text-lg font-medium"
                    >
                        {userData?.name
                            ?.charAt(0)
                            .toUpperCase() || "U"}
                    </button>

                    {/* Dropdown */}
                    {showMenu && (
                        <div className="absolute right-0 top-14 w-52 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">

                            {/* User information */}
                            <div className="px-4 py-3 border-b">

                                <p className="text-xs text-gray-400">
                                    Signed in as
                                </p>

                                <p className="font-medium text-gray-800 truncate">
                                    {userData?.name}
                                </p>

                            </div>

                            {/* Verify Email
                                Only show when NOT verified */}
                            {!userData?.isAccountVerified && (
                                <button
                                    onClick={() => {
                                        setShowMenu(false);
                                        navigate("/email-verify");
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm hover:bg-gray-100 transition"
                                >
                                    Verify Email
                                </button>
                            )}

                            {/* Logout */}
                            <button
                                onClick={handleLogout}
                                className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition"
                            >
                                Logout
                            </button>

                        </div>
                    )}

                </div>
            )}

        </nav>
    );
};

export default NavBar;