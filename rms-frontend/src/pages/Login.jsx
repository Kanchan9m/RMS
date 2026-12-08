import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    Utensils
} from "lucide-react";

import { loginUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

function Login() {

    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const response = await loginUser(email, password);

            if (response.role !== "ROLE_OWNER") {
                setError(
                    "You are not authorized to access the Owner panel."
                );
                return;
            }

            login(response);
            navigate("/owner/dashboard");

        } catch (error) {

            console.error("Login error:", error);

            if (error.response) {
                setError(
                    error.response.data?.message ||
                    "Invalid email or password"
                );
            } else {
                setError("Unable to connect to the server.");
            }

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="min-h-screen bg-[#f7f7f5] flex items-center justify-center px-5 py-10">

            <div className="w-full max-w-[500px]">

                {/* Card */}

                <div className="bg-white border border-gray-200 rounded-[28px] px-7 py-9 sm:px-10 sm:py-10 shadow-sm">

                    {/* Logo */}

                    <div className="flex justify-center mb-8">

                        <div className="flex items-center gap-2">

                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">

                                <Utensils
                                    size={21}
                                    className="text-white"
                                />

                            </div>

                            <div>

                                <h1 className="text-2xl font-black tracking-tight text-gray-900">
                                    Feast<span className="text-orange-500">Hub</span>
                                </h1>

                            </div>

                        </div>

                    </div>


                    {/* Heading */}

                    <div className="text-center">

                        <h2 className="text-3xl font-bold text-gray-900">
                            Welcome
                        </h2>

                        <p className="mt-2 text-gray-500">
                            Sign in to continue to your owner dashboard
                        </p>

                    </div>


                    {/* Error */}

                    {error && (

                        <div className="mt-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3">

                            <p className="text-sm text-red-600">
                                {error}
                            </p>

                        </div>

                    )}


                    {/* Form */}

                    <form
                        onSubmit={handleSubmit}
                        className="mt-7 space-y-5"
                    >

                        {/* Email */}

                        <div>

                            <label className="block text-sm font-medium text-gray-800 mb-2">
                                Email address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    placeholder="you@example.com"
                                    required
                                    className="w-full h-14 pl-12 pr-4 rounded-xl border border-gray-300 bg-white text-gray-900 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                />

                            </div>

                        </div>


                        {/* Password */}

                        <div>

                            <div className="flex items-center justify-between mb-2">

                                <label className="text-sm font-medium text-gray-800">
                                    Password
                                </label>

                                <Link
                                    to="/forgot-password"
                                    className="text-sm font-medium text-orange-500 hover:text-orange-600"
                                >
                                    Forgot password?
                                </Link>

                            </div>

                            <div className="relative">

                                <Lock
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="Enter your password"
                                    required
                                    className="w-full h-14 pl-12 pr-12 rounded-xl border border-gray-300 bg-white text-gray-900 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >

                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }

                                </button>

                            </div>

                        </div>


                        {/* Sign In */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-14 mt-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600 transition disabled:opacity-60"
                        >

                            {loading
                                ? "Signing in..."
                                : (
                                    <>
                                        Sign In
                                        <ArrowRight size={19} />
                                    </>
                                )
                            }

                        </button>

                    </form>


                    {/* Register */}

                    <div className="mt-7 text-center">

                        <p className="text-sm text-gray-500">

                            Don't have an account?{" "}

                            <Link
                                to="/owner/register"
                                className="font-semibold text-orange-500 hover:text-orange-600"
                            >
                                Create an account
                            </Link>

                        </p>

                    </div>


                    {/* Security */}

                    <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">

                        <ShieldCheck size={16} />

                        <span>
                            Secure owner authentication
                        </span>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Login;