import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Users,
    UserPlus,
    Search,
    Pencil,
    Trash2,
    X,
    Loader2,
    AlertCircle,
    CheckCircle,
    RefreshCw,
} from "lucide-react";

import {
    getEmployees,
    updateEmployee,
    deleteEmployee,
} from "../../services/employeeService";

const ROLES = [
    { value: "ROLE_MANAGER", label: "Manager" },
    { value: "ROLE_CHEF", label: "Chef" },
    { value: "ROLE_WAITER", label: "Waiter" },
    { value: "ROLE_CASHIER", label: "Cashier" },
];

const EmployeeManagement = () => {
    const { restaurantId } = useParams();

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");

    const [editingEmployee, setEditingEmployee] = useState(null);
    const [saving, setSaving] = useState(false);

    // Delete confirmation modal states
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [formData, setFormData] = useState({
        employeeName: "",
        phone: "",
        role: "",
    });

    // Fetch employees
    const fetchEmployees = useCallback(async () => {
        if (!restaurantId) {
            setError("Restaurant ID is missing.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const data = await getEmployees(restaurantId);
            setEmployees(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to fetch employees:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to load employees."
            );
        } finally {
            setLoading(false);
        }
    }, [restaurantId]);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

    // Search employees
    const filteredEmployees = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return employees;

        return employees.filter((employee) =>
            employee.employeeName?.toLowerCase().includes(query) ||
            employee.email?.toLowerCase().includes(query) ||
            employee.role?.toLowerCase().includes(query)
        );
    }, [employees, search]);

    // Role label
    const getRoleLabel = (role) => {
        return ROLES.find((item) => item.value === role)?.label || role;
    };

    // Role badge styling
    const getRoleStyle = (role) => {
        switch (role) {
            case "ROLE_MANAGER":
                return "bg-purple-100 text-purple-700";

            case "ROLE_CHEF":
                return "bg-orange-100 text-orange-700";

            case "ROLE_WAITER":
                return "bg-blue-100 text-blue-700";

            case "ROLE_CASHIER":
                return "bg-green-100 text-green-700";

            default:
                return "bg-slate-100 text-slate-700";
        }
    };

    // Open edit modal
    const openEditModal = (employee) => {
        setEditingEmployee(employee);

        setFormData({
            employeeName: employee.employeeName || "",
            phone: employee.phone || "",
            role: employee.role || "",
        });

        setError("");
        setSuccess("");
    };

    // Close edit modal
    const closeEditModal = () => {
        setEditingEmployee(null);

        setFormData({
            employeeName: "",
            phone: "",
            role: "",
        });
    };

    // Handle form changes
    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Update employee
    const handleUpdate = async (event) => {
        event.preventDefault();

        if (!editingEmployee) return;

        if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
            setError("Please enter a valid 10-digit phone number.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const requestData = {
                employeeName: formData.employeeName.trim(),
                phone: formData.phone.trim(),
                role: formData.role,
            };

            await updateEmployee(
                editingEmployee.assignmentId,
                requestData
            );

            setEmployees((previous) =>
                previous.map((employee) =>
                    employee.assignmentId === editingEmployee.assignmentId
                        ? { ...employee, ...requestData }
                        : employee
                )
            );

            closeEditModal();
            setSuccess("Employee updated successfully.");

        } catch (err) {
            console.error("Failed to update employee:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to update employee."
            );
        } finally {
            setSaving(false);
        }
    };

    // Open delete confirmation popup
    const confirmDelete = (employee) => {
        setSelectedEmployee(employee);
        setShowDeleteModal(true);
        setError("");
        setSuccess("");
    };

    // Close delete confirmation popup
    const closeDeleteModal = () => {
        if (deleting) return;

        setShowDeleteModal(false);
        setSelectedEmployee(null);
    };

    // Delete employee after confirmation
    const handleDelete = async () => {
        if (!selectedEmployee) return;

        try {
            setDeleting(true);
            setError("");
            setSuccess("");

            await deleteEmployee(selectedEmployee.assignmentId);

            setEmployees((previous) =>
                previous.filter(
                    (item) =>
                        item.assignmentId !== selectedEmployee.assignmentId
                )
            );

            setShowDeleteModal(false);
            setSelectedEmployee(null);

            setSuccess("Employee removed from restaurant successfully.");

        } catch (err) {
            console.error("Failed to delete employee:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to remove employee."
            );
        } finally {
            setDeleting(false);
        }
    };

    // Statistics
    const managerCount = employees.filter(
        (employee) => employee.role === "ROLE_MANAGER"
    ).length;

    const otherStaffCount = employees.length - managerCount;

    return (
        <div className="mx-auto max-w-7xl pb-10">

            {/* Back navigation */}
            <Link
                to={`/owner/restaurants/${restaurantId}`}
                className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-orange-600"
            >
                <ArrowLeft size={17} />
                Back to Restaurant
            </Link>

            {/* Page header */}
            <div className="mb-7 mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                        <Users size={23} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Employee Management
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage your restaurant employees and their roles.
                        </p>
                    </div>
                </div>

                <Link
                    to={`/owner/restaurants/${restaurantId}/employees/add`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
                >
                    <UserPlus size={18} />
                    Add Employee
                </Link>
            </div>

            {/* Error message */}
            {error && (
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={19} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Success message */}
            {success && (
                <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                    <CheckCircle size={19} />

                    <span>{success}</span>

                    <button
                        type="button"
                        onClick={() => setSuccess("")}
                        className="ml-auto"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">

                <StatCard
                    title="Total Employees"
                    value={employees.length}
                    icon={<Users size={21} />}
                    color="orange"
                />

                <StatCard
                    title="Managers"
                    value={managerCount}
                    icon={<Users size={21} />}
                    color="purple"
                />

                <StatCard
                    title="Other Staff"
                    value={otherStaffCount}
                    icon={<Users size={21} />}
                    color="blue"
                />

            </div>

            {/* Employee list */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                {/* List header */}
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">

                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Restaurant Employees
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {employees.length} employee(s) assigned
                        </p>
                    </div>

                    <div className="flex gap-2">

                        {/* Search */}
                        <div className="relative flex-1 sm:w-64">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search employees..."
                                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                            />
                        </div>

                        {/* Refresh */}
                        <button
                            type="button"
                            onClick={fetchEmployees}
                            disabled={loading}
                            title="Refresh employees"
                            className="rounded-xl border border-slate-300 px-3 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />
                        </button>

                    </div>
                </div>

                {/* Loading state */}
                {loading ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                        <Loader2
                            size={30}
                            className="animate-spin text-orange-500"
                        />

                        <p className="text-sm text-slate-500">
                            Loading employees...
                        </p>
                    </div>

                ) : filteredEmployees.length === 0 ? (

                    /* Empty state */
                    <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">

                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-500">
                            <Users size={26} />
                        </div>

                        <h3 className="font-semibold text-slate-900">
                            {search ? "No employees found" : "No employees yet"}
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-slate-500">
                            {search
                                ? "Try searching with another name, email or role."
                                : "Invite your first employee to start managing your restaurant team."}
                        </p>
                    </div>

                ) : (

                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left">

                                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">
                                            Employee
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Phone
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Role
                                        </th>

                                        <th className="px-6 py-4 text-right font-semibold">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">

                                    {filteredEmployees.map((employee) => (
                                        <tr
                                            key={employee.assignmentId}
                                            className="transition hover:bg-slate-50"
                                        >

                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">

                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 font-semibold text-orange-700">
                                                        {employee.employeeName?.charAt(0)?.toUpperCase() || "E"}
                                                    </div>

                                                    <div>
                                                        <p className="font-medium text-slate-900">
                                                            {employee.employeeName}
                                                        </p>

                                                        <p className="text-sm text-slate-500">
                                                            {employee.email}
                                                        </p>
                                                    </div>

                                                </div>
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {employee.phone || "—"}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getRoleStyle(employee.role)}`}
                                                >
                                                    {getRoleLabel(employee.role)}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex justify-end gap-2">

                                                    {/* Edit button */}
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(employee)}
                                                        title="Edit employee"
                                                        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    {/* Delete button */}
                                                    <button
                                                        type="button"
                                                        onClick={() => confirmDelete(employee)}
                                                        title="Remove employee"
                                                        className="rounded-lg border border-slate-200 p-2 text-red-500 transition hover:border-red-200 hover:bg-red-50"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    ))}

                                </tbody>
                            </table>
                        </div>

                        {/* Mobile cards */}
                        <div className="divide-y divide-slate-100 md:hidden">

                            {filteredEmployees.map((employee) => (
                                <div
                                    key={employee.assignmentId}
                                    className="p-4"
                                >
                                    <div className="flex items-start gap-3">

                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 font-semibold text-orange-700">
                                            {employee.employeeName?.charAt(0)?.toUpperCase() || "E"}
                                        </div>

                                        <div className="min-w-0 flex-1">

                                            <p className="font-semibold text-slate-900">
                                                {employee.employeeName}
                                            </p>

                                            <p className="break-all text-sm text-slate-500">
                                                {employee.email}
                                            </p>

                                            <p className="mt-1 text-sm text-slate-500">
                                                {employee.phone || "—"}
                                            </p>

                                            <span
                                                className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getRoleStyle(employee.role)}`}
                                            >
                                                {getRoleLabel(employee.role)}
                                            </span>

                                        </div>

                                        <div className="flex gap-1">

                                            {/* Edit button */}
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(employee)}
                                                className="rounded-lg p-2 text-slate-600 hover:bg-orange-50 hover:text-orange-600"
                                                title="Edit employee"
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            {/* Delete button */}
                                            <button
                                                type="button"
                                                onClick={() => confirmDelete(employee)}
                                                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                                title="Remove employee"
                                            >
                                                <Trash2 size={17} />
                                            </button>

                                        </div>
                                    </div>
                                </div>
                            ))}

                        </div>
                    </>
                )}
            </section>

            {/* Delete Employee Confirmation Modal */}
            {showDeleteModal && selectedEmployee && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    onClick={closeDeleteModal}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-employee-title"
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >

                        {/* Icon and heading */}
                        <div className="flex items-start gap-4">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-100">
                                <Trash2
                                    size={23}
                                    className="text-red-600"
                                />
                            </div>

                            <div>
                                <h2
                                    id="delete-employee-title"
                                    className="text-lg font-bold text-gray-900"
                                >
                                    Remove employee?
                                </h2>

                                <p className="mt-2 text-sm leading-6 text-gray-500">
                                    Are you sure you want to remove{" "}
                                    <span className="font-semibold text-gray-800">
                                        {selectedEmployee.employeeName}
                                    </span>
                                    {" "}from this restaurant? This action cannot be undone.
                                </p>
                            </div>

                        </div>

                        {/* Action buttons */}
                        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                            <button
                                type="button"
                                disabled={deleting}
                                onClick={closeDeleteModal}
                                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={deleting}
                                onClick={handleDelete}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {deleting ? (
                                    <>
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                        Removing...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={16} />
                                        Yes, Remove
                                    </>
                                )}
                            </button>

                        </div>
                    </div>
                </div>
            )}

            {/* Edit Employee Modal */}
            {editingEmployee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

                        <div className="mb-6 flex items-center justify-between">

                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Edit Employee
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Update employee information and role.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeEditModal}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form
                            onSubmit={handleUpdate}
                            className="space-y-5"
                        >

                            {/* Employee name */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Employee Name
                                </label>

                                <input
                                    type="text"
                                    name="employeeName"
                                    value={formData.employeeName}
                                    onChange={handleFormChange}
                                    required
                                    maxLength={100}
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    value={editingEmployee.email || ""}
                                    disabled
                                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                                />

                                <p className="mt-1 text-xs text-slate-400">
                                    Email cannot be changed here.
                                </p>
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Phone Number
                                </label>

                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleFormChange}
                                    required
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    placeholder="10-digit phone number"
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />
                            </div>

                            {/* Role */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Employee Role
                                </label>

                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleFormChange}
                                    required
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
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

                            {/* Edit modal buttons */}
                            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    disabled={saving}
                                    className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2
                                                size={17}
                                                className="animate-spin"
                                            />
                                            Saving...
                                        </>
                                    ) : (
                                        "Save Changes"
                                    )}
                                </button>

                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

// Statistics card component
const StatCard = ({ title, value, icon, color }) => {
    const colors = {
        orange: "bg-orange-50 text-orange-600",
        purple: "bg-purple-50 text-purple-600",
        blue: "bg-blue-50 text-blue-600",
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                    {title}
                </p>

                <div className={`rounded-xl p-2.5 ${colors[color]}`}>
                    {icon}
                </div>
            </div>

            <p className="mt-3 text-3xl font-bold text-slate-900">
                {value}
            </p>

        </div>
    );
};

export default EmployeeManagement;