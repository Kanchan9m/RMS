
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    UserRound,
    LockKeyhole,
    Eye,
    EyeOff,
    CheckCircle,
    AlertCircle,
    UserPlus,
    Loader2,
    Mail,
} from "lucide-react";

import { acceptEmployeeInvitation } from "../../services/employeeService";

const AcceptInvitation = () => {
    const [searchParams] = useSearchParams();

    // Token received through the invitation email URL
    const token = searchParams.get("token");

    const [formData, setFormData] = useState({
        username: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        if (!token) {
            setError("Invitation token is missing. Please use the link from your invitation email.");
            return;
        }

        if (formData.username.trim().length < 3) {
            setError("Username must contain at least 3 characters.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const requestData = {
                token: token,
                username: formData.username.trim(),
                password: formData.password,
            };

            await acceptEmployeeInvitation(requestData);

            setSuccess(true);

            setFormData({
                username: "",
                password: "",
                confirmPassword: "",
            });

        } catch (err) {
            console.error("Invitation acceptance failed:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to accept invitation. The invitation may have expired or already been used."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#f8f8f6] px-4 py-10">

            <div className="w-full max-w-lg">

                {/* Brand */}
                <div className="mb-8 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                        <UserPlus size={28} />
                    </div>

                    <h1 className="mt-4 text-3xl font-black text-slate-900">
                        Feasthub
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Restaurant Management System
                    </p>
                </div>

                {/* Main Card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    <div className="border-b border-slate-100 p-6 sm:p-8">
                        <h2 className="text-2xl font-bold text-slate-900">
                            Accept Invitation
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Complete your employee registration by creating
                            your username and password.
                        </p>
                    </div>

                    <div className="p-6 sm:p-8">

                        {/* Success State */}
                        {success ? (
                            <div className="py-5 text-center">

                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                                    <CheckCircle size={34} />
                                </div>

                                <h3 className="mt-5 text-xl font-bold text-slate-900">
                                    Registration Successful!
                                </h3>

                                <p className="mt-3 text-sm leading-6 text-slate-500">
                                    Your employee account has been created
                                    successfully. You can now sign in using
                                    your new credentials.
                                </p>

                                <Link
                                    to="/login"
                                    className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
                                >
                                    Go to Login
                                </Link>
                            </div>
                        ) : (
                            <>

                                {/* Missing Token */}
                                {!token && (
                                    <div className="mb-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                        <AlertCircle size={19} className="shrink-0" />

                                        <p>
                                            Invitation token is missing.
                                            Please open the registration link
                                            from your invitation email.
                                        </p>
                                    </div>
                                )}

                                {/* Error */}
                                {error && (
                                    <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                        <AlertCircle size={19} className="mt-0.5 shrink-0" />
                                        <p>{error}</p>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-5">

                                    {/* Username */}
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Username
                                        </label>

                                        <div className="relative">
                                            <UserRound
                                                size={18}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                            />

                                            <input
                                                type="text"
                                                name="username"
                                                value={formData.username}
                                                onChange={handleChange}
                                                placeholder="Create your username"
                                                required
                                                minLength={3}
                                                maxLength={50}
                                                autoComplete="username"
                                                className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                            />
                                        </div>
                                    </div>

                                    {/* Password */}
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Create Password
                                        </label>

                                        <div className="relative">
                                            <LockKeyhole
                                                size={18}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                            />

                                            <input
                                                type={showPassword ? "text" : "password"}
                                                name="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                placeholder="Create a password"
                                                required
                                                minLength={8}
                                                autoComplete="new-password"
                                                className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-12 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                            >
                                                {showPassword
                                                    ? <EyeOff size={18} />
                                                    : <Eye size={18} />}
                                            </button>
                                        </div>

                                        <p className="mt-1.5 text-xs text-slate-400">
                                            Use at least 8 characters.
                                        </p>
                                    </div>

                                    {/* Confirm Password */}
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Confirm Password
                                        </label>

                                        <div className="relative">
                                            <LockKeyhole
                                                size={18}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                            />

                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                placeholder="Confirm your password"
                                                required
                                                autoComplete="new-password"
                                                className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-12 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                            >
                                                {showConfirmPassword
                                                    ? <EyeOff size={18} />
                                                    : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Submit */}
                                    <button
                                        type="submit"
                                        disabled={loading || !token}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 size={19} className="animate-spin" />
                                                Creating Account...
                                            </>
                                        ) : (
                                            <>
                                                <UserPlus size={19} />
                                                Accept Invitation
                                            </>
                                        )}
                                    </button>

                                </form>

                                <div className="mt-6 flex items-start gap-2 border-t border-slate-100 pt-5">
                                    <Mail size={17} className="mt-0.5 shrink-0 text-orange-500" />

                                    <p className="text-xs leading-5 text-slate-500">
                                        Your invitation link is unique to you.
                                        Do not share it with anyone else.
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <p className="mt-6 text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} Feasthub. All rights reserved.
                </p>

            </div>
        </div>
    );
};

export default AcceptInvitation;
