import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    MailCheck,
    ShieldCheck,
    ArrowRight,
    Utensils
} from "lucide-react";

import {
    verifyOwnerEmail,
    resendVerificationOtp,
} from "../services/authService";

function OwnerVerifyEmail() {

    const location = useLocation();
    const navigate = useNavigate();

    const params = new URLSearchParams(location.search);
    const email = params.get("email") || "";

    const [otp, setOtp] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleVerify = async (e) => {

        e.preventDefault();

        setMessage("");
        setError("");
        setLoading(true);

        try {

            const response = await verifyOwnerEmail(
                email,
                otp
            );

            setMessage(
                response.message ||
                "Email verified successfully."
            );

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Invalid or expired OTP."
            );

        } finally {

            setLoading(false);
        }
    };

    const handleResend = async () => {

        setMessage("");
        setError("");

        try {

            const response =
                await resendVerificationOtp(email);

            setMessage(
                response.message ||
                "OTP sent successfully."
            );

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to resend OTP."
            );
        }
    };

    return (

        <div className="min-h-screen bg-[#f7f7f5] flex items-center justify-center px-5 py-10">

            <div className="w-full max-w-[500px]">

                <div className="bg-white border border-gray-200 rounded-[28px] px-7 py-9 sm:px-10 shadow-sm">

                    {/* Logo */}

                    <div className="flex justify-center mb-8">

                        <div className="flex items-center gap-2">

                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center">

                                <Utensils
                                    size={21}
                                    className="text-white"
                                />

                            </div>

                            <h1 className="text-2xl font-black tracking-tight text-gray-900">
                                Feast<span className="text-orange-500">
                                    Hub
                                </span>
                            </h1>

                        </div>

                    </div>


                    {/* Icon */}

                    <div className="flex justify-center mb-5">

                        <div className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center">

                            <MailCheck
                                size={32}
                                className="text-orange-500"
                            />

                        </div>

                    </div>


                    {/* Heading */}

                    <div className="text-center">

                        <h2 className="text-3xl font-bold text-gray-900">
                            Verify your email
                        </h2>

                        <p className="mt-2 text-gray-500">
                            We've sent a verification code to
                        </p>

                        <p className="mt-1 font-semibold text-gray-800 break-all">
                            {email}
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


                    {/* Success */}

                    {message && (

                        <div className="mt-6 rounded-xl bg-green-50 border border-green-200 px-4 py-3">

                            <p className="text-sm text-green-600">
                                {message}
                            </p>

                        </div>

                    )}


                    {/* Form */}

                    <form
                        onSubmit={handleVerify}
                        className="mt-7"
                    >

                        <label className="block text-sm font-medium text-gray-800 mb-2">
                            Verification code
                        </label>

                        <input
                            type="text"
                            value={otp}
                            onChange={(e) =>
                                setOtp(
                                    e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 6)
                                )
                            }
                            placeholder="Enter 6-digit code"
                            inputMode="numeric"
                            maxLength={6}
                            required
                            className="w-full h-14 px-4 text-center text-xl font-semibold tracking-[0.4em] rounded-xl border border-gray-300 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                        />


                        {/* Verify */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-14 mt-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600 transition disabled:opacity-60"
                        >

                            {loading
                                ? "Verifying..."
                                : (
                                    <>
                                        Verify Email
                                        <ArrowRight size={19} />
                                    </>
                                )
                            }

                        </button>

                    </form>


                    {/* Resend */}

                    <div className="text-center mt-6">

                        <p className="text-sm text-gray-500">
                            Didn't receive the code?
                        </p>

                        <button
                            type="button"
                            onClick={handleResend}
                            className="mt-1 text-sm font-semibold text-orange-500 hover:text-orange-600"
                        >
                            Resend verification code
                        </button>

                    </div>


                    {/* Back */}

                    <div className="text-center mt-6">

                        <Link
                            to="/login"
                            className="text-sm text-gray-500 hover:text-gray-800"
                        >
                            ← Back to Login
                        </Link>

                    </div>


                    {/* Security */}

                    <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">

                        <ShieldCheck size={16} />

                        <span>
                            Secure email verification
                        </span>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default OwnerVerifyEmail;