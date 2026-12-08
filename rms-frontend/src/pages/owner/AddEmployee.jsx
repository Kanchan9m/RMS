
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    UserPlus,
    User,
    Mail,
    Phone,
    ShieldCheck,
    Loader2,
    CheckCircle,
    AlertCircle,
    FlaskConical,
} from "lucide-react";

import { inviteEmployee } from "../../services/employeeService";

const ROLES = [
    { value: "ROLE_MANAGER", label: "Manager" },
    { value: "ROLE_CHEF", label: "Chef" },
    { value: "ROLE_WAITER", label: "Waiter" },
    { value: "ROLE_CASHIER", label: "Cashier" },
];

const TEST_EMPLOYEE_DATA = {
    employeeName: "Mohan Sharma",
    email: "mohan.test@example.com",
    phone: "9876543210",
    role: "ROLE_WAITER",
};

const AddEmployee = () => {
    const { restaurantId } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        employeeName: "",
        email: "",
        phone: "",
        role: "ROLE_WAITER",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fill all fields with test data
    const handleFillTestDetails = () => {
        setFormData(TEST_EMPLOYEE_DATA);
        setError("");
        setSuccess("");
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
            setError("Please enter a valid 10-digit phone number.");
            return;
        }

        try {
            setLoading(true);

            const employeeData = {
                employeeName: formData.employeeName.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                restaurantId: Number(restaurantId),
                role: formData.role,
            };

            const response = await inviteEmployee(employeeData);

            setSuccess(
                response?.message ||
                "Employee invitation sent successfully!"
            );

            setFormData({
                employeeName: "",
                email: "",
                phone: "",
                role: "ROLE_WAITER",
            });

        } catch (err) {
            console.error("Employee invitation failed:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to send employee invitation. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-full bg-[#f8f8f6] p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-3xl">

                {/* Back navigation */}
                <Link
                    to={`/owner/restaurants/${restaurantId}/employees`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-500"
                >
                    <ArrowLeft size={17} />
                    Back to Employees
                </Link>

                {/* Header */}
                <div className="mb-7 mt-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                            <UserPlus size={24} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-black text-slate-900">
                                Add Employee
                            </h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Invite a new employee to your restaurant.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form Card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    {/* Form Header */}
                    <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

                        <div>
                            <h2 className="font-bold text-slate-900">
                                Employee Information
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Enter the employee's details and assign a role.
                            </p>
                        </div>

                        {/* Test Details Button - Right Side */}
                        <button
                            type="button"
                            onClick={handleFillTestDetails}
                            disabled={loading}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-600 transition hover:border-orange-300 hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <FlaskConical size={17} />
                            Fill Test Details
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">

                        {/* Error */}
                        {error && (
                            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                                {error}
                            </div>
                        )}

                        {/* Success */}
                        {success && (
                            <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                                <CheckCircle size={19} className="mt-0.5 shrink-0" />
                                <div>
                                    <p className="font-semibold">{success}</p>
                                    <p className="mt-1">
                                        The employee can use the invitation email to complete registration.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Employee Name */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Employee Name
                            </label>

                            <div className="relative">
                                <User
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="text"
                                    name="employeeName"
                                    value={formData.employeeName}
                                    onChange={handleChange}
                                    placeholder="Enter employee name"
                                    required
                                    maxLength={100}
                                    className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="employee@example.com"
                                    required
                                    className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />
                            </div>

                            <p className="mt-1.5 text-xs text-slate-400">
                                The invitation email will be sent to this address.
                            </p>
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Phone Number
                            </label>

                            <div className="relative">
                                <Phone
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Enter 10-digit phone number"
                                    required
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />
                            </div>
                        </div>

                        {/* Role */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Employee Role
                            </label>

                            <div className="relative">
                                <ShieldCheck
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    required
                                    className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                >
                                    {ROLES.map((role) => (
                                        <option
                                            key={role.value}
                                            value={role.value}
                                        >
                                            {role.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

                            <Link
                                to={`/owner/restaurants/${restaurantId}/employees`}
                                className="rounded-xl border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                disabled={loading}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Sending Invitation...
                                    </>
                                ) : (
                                    <>
                                        <UserPlus size={18} />
                                        Send Invitation
                                    </>
                                )}
                            </button>
                        </div>

                    </form>
                </div>

                {/* Information */}
                {/* <div className="mt-5 rounded-xl border border-orange-100 bg-orange-50 p-4">
                    <div className="flex gap-3">
                        <Mail size={20} className="shrink-0 text-orange-600" />

                        <div>
                            <h3 className="text-sm font-semibold text-slate-800">
                                How employee invitations work
                            </h3>
                            <p className="mt-1 text-sm leading-6 text-slate-600">
                                After you send the invitation, the employee
                                receives an email with a registration link.
                                They can use that link to set their username
                                and password and join your restaurant.
                            </p>
                        </div>
                    </div>
                </div> */}

            </div>
        </div>
    );
};

export default AddEmployee;
