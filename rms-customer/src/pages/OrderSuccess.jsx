import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useState } from "react";
import {
    CheckCircle,
    Package,
    MapPin,
    ShoppingBag,
    X,
    Clock,
    Download,
} from "lucide-react";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const OrderSuccess = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [showTracking, setShowTracking] = useState(false);

    const order = state?.order;

    if (!order) {
        return (
            <>
                <Navbar />
                <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
                    <Package size={60} className="text-orange-400 mb-4" />
                    <h1 className="text-2xl font-bold text-slate-800">
                        Order details not found
                    </h1>
                    <button
                        onClick={() => navigate("/my-orders")}
                        className="mt-5 rounded-xl bg-orange-500 px-6 py-3 text-white font-semibold hover:bg-orange-600"
                    >
                        View My Orders
                    </button>
                </div>
            </>
        );
    }

    const {
        orderId,
        items = [],
        address = {},
        subtotal = 0,
        deliveryFee = 0,
        tax = 0,
        total = 0,
        paymentMethod = "COD",
    } = order;

    const steps = [
        {
            status: "PENDING",
            label: "Order placed",
            description: "Your order has been received.",
        },
        {
            status: "CONFIRMED",
            label: "Order confirmed",
            description: "The restaurant has confirmed your order.",
        },
        {
            status: "PREPARING",
            label: "Preparing your food",
            description: "Your delicious food is being prepared.",
        },
        {
            status: "READY",
            label: "Food is ready",
            description: "Your order is ready.",
        },
        {
            status: "OUT_FOR_DELIVERY",
            label: "Out for delivery",
            description: "Your order is on its way.",
        },
        {
            status: "DELIVERED",
            label: "Delivered",
            description: "Enjoy your meal!",
        },
    ];

    const currentStatus = order.orderStatus || "PENDING";

    const currentIndex = steps.findIndex(
        (step) => step.status === currentStatus
    );

    // Download PDF Receipt
const downloadReceipt = () => {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(22);
    doc.setTextColor(255, 115, 0);
    doc.text("Feasthub", 14, 20);

    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text("Order Receipt", 14, 30);

    // Order details
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    doc.text(`Order ID: ${orderId}`, 14, 42);

    doc.text(
        `Restaurant: ${order.restaurantName || "Restaurant"}`,
        14,
        49
    );

    doc.text(
        `Date: ${
            order.orderDate
                ? new Date(order.orderDate).toLocaleString("en-IN")
                : new Date().toLocaleString("en-IN")
        }`,
        14,
        56
    );

    doc.text(
        `Payment: ${
            paymentMethod === "COD"
                ? "Cash on Delivery"
                : "Online Payment"
        }`,
        14,
        63
    );

    doc.text(`Order Status: ${currentStatus}`, 14, 70);

    // Order Items heading
    let finalY = 82;

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);

    doc.text("Order Items", 14, finalY);

    finalY += 12;

    // Items - clean receipt layout
    doc.setFontSize(11);

    items.forEach((item) => {
        const itemName = item.menuName || "Item";
        const quantity = Number(item.quantity || 0);
        const price = Number(item.price || 0);
        const itemTotal = Number(
            item.totalPrice ?? price * quantity
        );

        // Check for page overflow
        if (finalY > 255) {
            doc.addPage();
            finalY = 20;
        }

        // Item name on left
        doc.setFont("helvetica", "normal");
        doc.setTextColor(0, 0, 0);
        doc.text(itemName, 14, finalY);

        // Item total on right
        doc.setFont("helvetica", "bold");
        doc.text(
            `Rs. ${itemTotal.toFixed(2)}`,
            196,
            finalY,
            { align: "right" }
        );

        finalY += 7;

        // Quantity below item name
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 100, 100);
        doc.setFontSize(10);
        doc.text(`Qty: ${quantity}`, 14, finalY);

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);

        finalY += 12;
    });

    // Divider after items
    doc.setDrawColor(80, 80, 80);
    doc.setLineWidth(0.3);
    doc.line(14, finalY, 196, finalY);

    finalY += 12;

    // Bill Summary
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);

    // Subtotal
    doc.text("Subtotal", 14, finalY);
    doc.text(
        `Rs. ${Number(subtotal).toFixed(2)}`,
        196,
        finalY,
        { align: "right" }
    );

    finalY += 10;

    // Delivery Fee
    doc.text("Delivery Fee", 14, finalY);
    doc.text(
        `Rs. ${Number(deliveryFee).toFixed(2)}`,
        196,
        finalY,
        { align: "right" }
    );

    finalY += 10;

    // GST
    doc.text("GST", 14, finalY);
    doc.text(
        `Rs. ${Number(tax).toFixed(2)}`,
        196,
        finalY,
        { align: "right" }
    );

    finalY += 12;

    // Divider before total
    doc.setDrawColor(80, 80, 80);
    doc.line(14, finalY, 196, finalY);

    finalY += 12;

    // Total
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);

    doc.setTextColor(0, 0, 0);
    doc.text("Total", 14, finalY);

    doc.setTextColor(255, 87, 34);
    doc.text(
        `Rs. ${Number(total).toFixed(2)}`,
        196,
        finalY,
        { align: "right" }
    );

    doc.setTextColor(0, 0, 0);

    // Delivery Address
    finalY += 18;

    if (finalY > 250) {
        doc.addPage();
        finalY = 20;
    }

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");

    doc.text("Delivery Address", 14, finalY);

    finalY += 10;

    const addressLines = [
        address.fullName || "",
        address.street || "",
        `${address.city || ""}, ${address.state || ""} - ${
            address.pincode || ""
        }`,
        `Phone: ${address.phone || ""}`,
    ].filter(Boolean);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    addressLines.forEach((line) => {
        const wrappedLines = doc.splitTextToSize(line, 180);

        if (finalY + wrappedLines.length * 6 > 275) {
            doc.addPage();
            finalY = 20;
        }

        doc.text(wrappedLines, 14, finalY);
        finalY += wrappedLines.length * 6;
    });

    // Footer
    finalY += 12;

    if (finalY > 275) {
        doc.addPage();
        finalY = 20;
    }

    doc.setFontSize(10);
    doc.setTextColor(150);

    doc.text(
        "Thank you for ordering with Feasthub!",
        14,
        finalY
    );

    // Download PDF
    doc.save(`Feasthub-Receipt-${orderId}.pdf`);
};

    return (
        <>
            <Navbar />

            <div className="min-h-screen bg-gray-50 px-4 py-10">
                <div className="mx-auto max-w-3xl">

                    {/* Success Header */}
                    <div className="mb-8 text-center">
                        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                            <CheckCircle
                                size={48}
                                className="text-green-600"
                            />
                        </div>

                        <h1 className="text-3xl font-bold text-slate-900">
                            Order placed successfully!
                        </h1>

                        <p className="mt-2 text-slate-500">
                            Thank you for ordering with Feasthub.
                        </p>
                    </div>

                    {/* Receipt */}
                    <div className="overflow-hidden rounded-2xl bg-white shadow-sm">

                        {/* Order Info */}
                        <div className="border-b border-dashed p-6">
                            <div className="flex flex-wrap justify-between gap-4">

                                {/* Order Details */}
                                <div>
                                    <p className="text-sm text-slate-500">
                                        Order ID
                                    </p>

                                    <h2 className="mt-1 text-xl font-bold">
                                        #{orderId}
                                    </h2>

                                    {order.restaurantName && (
                                        <p className="mt-2 font-medium text-slate-700">
                                            {order.restaurantName}
                                        </p>
                                    )}

                                    {order.orderDate && (
                                        <p className="mt-1 text-sm text-slate-500">
                                            {new Date(
                                                order.orderDate
                                            ).toLocaleString("en-IN", {
                                                dateStyle: "medium",
                                                timeStyle: "short",
                                            })}
                                        </p>
                                    )}
                                </div>

                                {/* Download Receipt & Payment */}
                                <div className="flex flex-col items-end gap-3">

                                    <button
                                        onClick={downloadReceipt}
                                        className="flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-600 transition hover:bg-orange-100"
                                    >
                                        <Download size={18} />
                                        Download Receipt
                                    </button>

                                    <div className="text-right">
                                        <p className="text-sm text-slate-500">
                                            Payment method
                                        </p>

                                        <p className="mt-1 font-semibold">
                                            {paymentMethod === "COD"
                                                ? "Cash on Delivery"
                                                : "Online Payment"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Confirmation */}
                            <div className="mt-4 flex items-center gap-2 rounded-xl bg-green-50 p-3 text-green-700">
                                <CheckCircle size={20} />

                                <span className="font-medium">
                                    {paymentMethod === "COD"
                                        ? "Order confirmed"
                                        : "Payment successful"}
                                </span>
                            </div>
                        </div>

                        {/* Items */}
                        <div className="p-6">
                            <h3 className="mb-4 text-lg font-bold">
                                Order Items
                            </h3>

                            <div className="space-y-4">
                                {items.map((item, index) => (
                                    <div
                                        key={
                                            item.menuItemId ||
                                            item.id ||
                                            index
                                        }
                                        className="flex justify-between gap-4"
                                    >
                                        <div>
                                            <p className="font-medium text-slate-800">
                                                {item.menuName}
                                            </p>

                                            <p className="text-sm text-slate-500">
                                                Qty: {item.quantity}
                                            </p>
                                        </div>

                                        <p className="font-semibold">
                                            ₹
                                            {Number(
                                                item.totalPrice ??
                                                    item.price *
                                                        item.quantity
                                            ).toFixed(2)}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Bill */}
                            <div className="mt-6 space-y-3 border-t pt-5">
                                <div className="flex justify-between text-slate-600">
                                    <span>Subtotal</span>
                                    <span>
                                        ₹{Number(subtotal).toFixed(2)}
                                    </span>
                                </div>

                                <div className="flex justify-between text-slate-600">
                                    <span>Delivery Fee</span>
                                    <span>
                                        {Number(deliveryFee) === 0
                                            ? "FREE"
                                            : `₹${Number(
                                                  deliveryFee
                                              ).toFixed(2)}`}
                                    </span>
                                </div>

                                <div className="flex justify-between text-slate-600">
                                    <span>GST</span>
                                    <span>
                                        ₹{Number(tax).toFixed(2)}
                                    </span>
                                </div>

                                <div className="flex justify-between border-t pt-4 text-lg font-bold">
                                    <span>Total</span>

                                    <span className="text-orange-600">
                                        ₹{Number(total).toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Delivery Address */}
                        <div className="border-t p-6">
                            <div className="mb-3 flex items-center gap-2">
                                <MapPin className="text-orange-500" />

                                <h3 className="text-lg font-bold">
                                    Delivery Address
                                </h3>
                            </div>

                            <p className="font-medium">
                                {address.fullName}
                            </p>

                            <p className="mt-1 text-sm text-slate-600">
                                {address.street}
                            </p>

                            <p className="text-sm text-slate-600">
                                {address.city}, {address.state} -{" "}
                                {address.pincode}
                            </p>

                            <p className="mt-1 text-sm text-slate-600">
                                Phone: {address.phone}
                            </p>
                        </div>

                        {/* Estimated Delivery */}
                        <div className="border-t p-6">
                            <div className="flex items-center gap-3 rounded-xl bg-orange-50 p-4">
                                <Clock
                                    className="text-orange-500"
                                    size={24}
                                />

                                <div>
                                    <p className="text-sm text-slate-500">
                                        Estimated delivery
                                    </p>

                                    <p className="font-bold text-orange-600">
                                        {order.estimatedDelivery ||
                                            "30–45 minutes"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex flex-col gap-3 border-t bg-gray-50 p-6 sm:flex-row">
                            <button
                                onClick={() => setShowTracking(true)}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
                            >
                                <Package size={20} />
                                Track Order
                            </button>

                            <button
                                onClick={() => navigate("/")}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:bg-gray-100"
                            >
                                <ShoppingBag size={20} />
                                Continue Shopping
                            </button>
                        </div>
                    </div>

                    <p className="mt-6 text-center text-sm text-slate-400">
                        Thank you for choosing Feasthub ❤️
                    </p>
                </div>
            </div>

            {/* Tracking Modal */}
            {showTracking && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
                    onClick={() => setShowTracking(false)}
                >
                    <div
                        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setShowTracking(false)}
                            className="absolute right-4 top-4 rounded-full bg-gray-100 p-2 text-slate-500 transition hover:bg-gray-200"
                        >
                            <X size={20} />
                        </button>

                        {/* Modal Header */}
                        <div className="mb-6">
                            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-orange-100">
                                <Package
                                    className="text-orange-500"
                                    size={28}
                                />
                            </div>

                            <h2 className="text-2xl font-bold text-slate-900">
                                Track your order
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Order #{orderId}
                            </p>

                            {order.restaurantName && (
                                <p className="mt-1 font-medium text-slate-700">
                                    {order.restaurantName}
                                </p>
                            )}

                            <div className="mt-4 rounded-xl bg-orange-50 p-3">
                                <p className="text-sm text-slate-500">
                                    Estimated delivery
                                </p>

                                <p className="mt-1 font-semibold text-orange-600">
                                    {order.estimatedDelivery ||
                                        "30–45 minutes"}
                                </p>
                            </div>
                        </div>

                        {/* Timeline */}
                        <div className="space-y-0">
                            {steps.map((step, index) => {
                                const completed =
                                    currentIndex >= 0 &&
                                    index <= currentIndex;

                                const isCurrent =
                                    index === currentIndex;

                                return (
                                    <div
                                        key={step.status}
                                        className="flex gap-4"
                                    >
                                        {/* Timeline Icon */}
                                        <div className="flex flex-col items-center">
                                            <div
                                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                                                    completed
                                                        ? "bg-green-100 text-green-600"
                                                        : "bg-gray-100 text-gray-400"
                                                }`}
                                            >
                                                {completed ? (
                                                    <CheckCircle size={20} />
                                                ) : (
                                                    <Package size={18} />
                                                )}
                                            </div>

                                            {index !==
                                                steps.length - 1 && (
                                                <div
                                                    className={`min-h-12 w-0.5 ${
                                                        index <
                                                        currentIndex
                                                            ? "bg-green-300"
                                                            : "bg-gray-200"
                                                    }`}
                                                />
                                            )}
                                        </div>

                                        {/* Timeline Content */}
                                        <div className="pb-6 pt-1">
                                            <p
                                                className={`font-semibold ${
                                                    completed
                                                        ? "text-green-700"
                                                        : "text-slate-400"
                                                }`}
                                            >
                                                {step.label}
                                            </p>

                                            <p
                                                className={`mt-1 text-sm ${
                                                    completed
                                                        ? "text-slate-600"
                                                        : "text-slate-400"
                                                }`}
                                            >
                                                {step.description}
                                            </p>

                                            {isCurrent && (
                                                <span className="mt-2 inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                                                    Current status
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Delivery Details */}
                        <div className="mt-2 rounded-xl border border-gray-100 bg-gray-50 p-4">
                            <div className="flex items-start gap-3">
                                <MapPin
                                    size={20}
                                    className="mt-1 text-orange-500"
                                />

                                <div>
                                    <p className="font-semibold text-slate-800">
                                        Delivering to
                                    </p>

                                    <p className="mt-1 text-sm text-slate-600">
                                        {address.street}
                                    </p>

                                    <p className="text-sm text-slate-600">
                                        {address.city}, {address.state} -{" "}
                                        {address.pincode}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <button
                            onClick={() => setShowTracking(false)}
                            className="mt-6 w-full rounded-xl bg-slate-900 py-3 font-semibold text-white transition hover:bg-slate-800"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default OrderSuccess;