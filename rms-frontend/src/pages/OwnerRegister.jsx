import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    Utensils
} from "lucide-react";

import { registerOwner } from "../services/authService";

function OwnerRegister() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        phone: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const response = await registerOwner(formData);

            console.log("Registration response:", response);

            navigate(
                `/owner/verify-email?email=${encodeURIComponent(
                    formData.email
                )}`
            );

        } catch (error) {

            console.error("Registration error:", error);

            if (error.response) {

                setError(
                    error.response.data?.message ||
                    "Registration failed."
                );

            } else {

                setError("Unable to connect to the server.");
            }

        } finally {

            setLoading(false);
        }
    };

    return (

        <div className="min-h-screen bg-[#f7f7f5] flex items-center justify-center px-5 py-8">

            <div className="w-full max-w-[500px]">

                <div className="bg-white border border-gray-200 rounded-[28px] px-7 py-8 sm:px-10 sm:py-9 shadow-sm">

                    {/* Logo */}

                    <div className="flex justify-center mb-6">

                        <div className="flex items-center gap-2">

                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">

                                <Utensils
                                    size={21}
                                    className="text-white"
                                />

                            </div>

                            <h1 className="text-2xl font-black tracking-tight text-gray-900">
                                Feast<span className="text-orange-500">Hub</span>
                            </h1>

                        </div>

                    </div>


                    {/* Heading */}

                    <div className="text-center">

                        <h2 className="text-3xl font-bold text-gray-900">
                            Create your account
                        </h2>

                        <p className="mt-2 text-gray-500">
                            Start managing your restaurant with FeastHub
                        </p>

                    </div>


                    {/* Error */}

                    {error && (

                        <div className="mt-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3">

                            <p className="text-sm text-red-600">
                                {error}
                            </p>

                        </div>

                    )}


                    {/* Form */}

                    <form
                        onSubmit={handleSubmit}
                        className="mt-6 space-y-4"
                    >

                        {/* Username */}

                        <div>

                            <label className="block text-sm font-medium text-gray-800 mb-2">
                                Username
                            </label>

                            <div className="relative">

                                <User
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    placeholder="Enter your username"
                                    minLength={3}
                                    maxLength={50}
                                    required
                                    className="w-full h-13 pl-12 pr-4 rounded-xl border border-gray-300 bg-white outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                />

                            </div>

                        </div>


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
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    required
                                    className="w-full h-13 pl-12 pr-4 rounded-xl border border-gray-300 bg-white outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                />

                            </div>

                        </div>


                        {/* Phone */}

                        <div>

                            <label className="block text-sm font-medium text-gray-800 mb-2">
                                Phone number
                            </label>

                            <div className="relative">

                                <Phone
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="10 digit phone number"
                                    pattern="[0-9]{10}"
                                    maxLength={10}
                                    required
                                    className="w-full h-13 pl-12 pr-4 rounded-xl border border-gray-300 bg-white outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                />

                            </div>

                        </div>


                        {/* Password */}

                        <div>

                            <label className="block text-sm font-medium text-gray-800 mb-2">
                                Password
                            </label>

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
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Create a password"
                                    minLength={8}
                                    maxLength={100}
                                    required
                                    className="w-full h-13 pl-12 pr-12 rounded-xl border border-gray-300 bg-white outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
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


                        {/* Submit */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-14 mt-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600 transition disabled:opacity-60"
                        >

                            {loading
                                ? "Creating account..."
                                : (
                                    <>
                                        Create Account
                                        <ArrowRight size={19} />
                                    </>
                                )
                            }

                        </button>

                    </form>


                    {/* Login */}

                    <div className="mt-6 text-center">

                        <p className="text-sm text-gray-500">

                            Already have an account?{" "}

                            <Link
                                to="/login"
                                className="font-semibold text-orange-500 hover:text-orange-600"
                            >
                                Sign in
                            </Link>

                        </p>

                    </div>


                    {/* Security */}

                    <div className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-400">

                        <ShieldCheck size={16} />

                        <span>
                            Secure owner registration
                        </span>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default OwnerRegister;