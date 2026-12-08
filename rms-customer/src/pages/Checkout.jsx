import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, ShoppingBag, ArrowLeft } from "lucide-react";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

import {
    placeCustomerOrder,
    createRazorpayOrder,
    verifyRazorpayPayment,
} from "../services/customerOrderApi";

import { loadRazorpay } from "../utils/loadRazorpay";

const DELIVERY_THRESHOLD = 499;
const DELIVERY_FEE = 30;
const GST_RATE = 0.05;

const Checkout = () => {
    const navigate = useNavigate();
    const { cartItems, cartCount, subtotal, clearCart } = useCart();
    const { auth } = useAuth();

    const [address, setAddress] = useState({
        fullName: auth?.username || "",
        phone: "",
        street: "",
        city: "",
        state: "",
        pincode: "",
    });

    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const deliveryFee = subtotal >= DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const tax = subtotal * GST_RATE;
    const total = subtotal + deliveryFee + tax;

    const handleChange = (e) => {
        setAddress({
            ...address,
            [e.target.name]: e.target.value,
        });
    };

    const validateAddress = () => {
        if (
            !address.fullName.trim() ||
            !address.phone.trim() ||
            !address.street.trim() ||
            !address.city.trim() ||
            !address.state.trim() ||
            !address.pincode.trim()
        ) {
            setError("Please fill in all delivery address fields.");
            return false;
        }

        if (!/^[6-9]\d{9}$/.test(address.phone)) {
            setError("Please enter a valid 10-digit mobile number.");
            return false;
        }

        if (!/^\d{6}$/.test(address.pincode)) {
            setError("Please enter a valid 6-digit PIN code.");
            return false;
        }

        setError("");
        return true;
    };

    const buildOrderData = () => ({
        fullName: address.fullName,
        phoneNumber: address.phone,
        deliveryAddress: address.street,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        paymentMethod: paymentMethod,
        items: cartItems.map((item) => ({
            menuItemId: item.id,
            quantity: item.quantity,
        })),
    });

    const handlePlaceOrder = async () => {
        if (!validateAddress()) return;

        try {
            setLoading(true);
            setError("");

            // Step 1: Create the RMS order in the backend
            const orderData = buildOrderData();

            const createdOrder = await placeCustomerOrder(orderData);

            console.log("RMS Order created:", createdOrder);

            // COD flow
if (paymentMethod === "COD") {
    const successOrder = {
        orderId: createdOrder.orderId,
        restaurantName: cartItems[0]?.restaurantName || "Restaurant",
    orderDate: new Date().toISOString(),
    estimatedDelivery: "30–45 minutes",
        items: cartItems.map((item) => ({
            menuItemId: item.id,
            menuName: item.menuName,
            price: Number(item.price),
            quantity: item.quantity,
            totalPrice: Number(item.price) * item.quantity,
        })),
        address: { ...address },
        subtotal,
        deliveryFee,
        tax,
        total,
        paymentMethod: "COD",
    };

    clearCart();

    navigate("/order-success", {
        state: { order: successOrder },
    });

    return;
}

            // Step 2: Load Razorpay Checkout SDK
            const loaded = await loadRazorpay();

            if (!loaded) {
                throw new Error("Unable to load Razorpay Checkout.");
            }

            // Step 3: Create Razorpay payment order
const rmsOrderId = createdOrder.orderId;

console.log("RMS Order ID for Razorpay:", rmsOrderId);

if (!rmsOrderId) {
    throw new Error("RMS order ID was not returned by the backend.");
}

const razorpayOrder = await createRazorpayOrder(rmsOrderId);

console.log("Razorpay order:", razorpayOrder);

            // Step 4: Configure Razorpay Checkout
            const options = {
                key: razorpayOrder.keyId,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                name: "RMS",
                description: "Restaurant order payment",
                order_id: razorpayOrder.razorpayOrderId,

                handler: async function (response) {
                    try {
                        setLoading(true);

                        // Step 5: Verify payment with backend
                        const verificationData = { razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature,
                        };

                        await verifyRazorpayPayment(verificationData);

const successOrder = {
    orderId: rmsOrderId,
    items: cartItems.map((item) => ({
        menuItemId: item.id,
        menuName: item.menuName,
        price: Number(item.price),
        quantity: item.quantity,
        totalPrice: Number(item.price) * item.quantity,
    })),
    address: { ...address },
    subtotal,
    deliveryFee,
    tax,
    total,
    paymentMethod: "RAZORPAY",
};

clearCart();

navigate("/order-success", {
    state: { order: successOrder },
});

                    } catch (verificationError) {
                        console.error(
                            "Payment verification error:",
                            verificationError
                        );

                        setError(
                            "Payment completed, but verification failed. Please contact support before retrying."
                        );
                    } finally {
                        setLoading(false);
                    }
                },

                prefill: {
                    name: address.fullName,
                    contact: address.phone,
                    email: auth?.email || "",
                },

                notes: {
                    rmsOrderId: String(rmsOrderId),
                },

                theme: {
                    color: "#f97316",
                },
            };

            // Step 6: Open Razorpay Checkout
            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", function (response) {
                console.error("Payment failed:", response);

                setError(
                    response.error?.description ||
                    "Payment failed. Please try again."
                );

                setLoading(false);
            });

            razorpay.open();

        } catch (err) {
            console.error("Place order error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to place order. Please try again."
            );

            setLoading(false);
        } finally {
            // Don't reset loading if the Razorpay popup was opened.
            // The handler or payment.failed callback will reset it.
        }
    };

    if (cartItems.length === 0) {
        return (
            <>
                <Navbar />

                <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
                    <ShoppingBag size={64} className="text-orange-400 mb-4" />

                    <h1 className="text-2xl font-bold">
                        Your cart is empty
                    </h1>

                    <button
                        onClick={() => navigate("/")}
                        className="mt-5 rounded-xl bg-orange-500 px-6 py-3 text-white font-semibold hover:bg-orange-600"
                    >
                        Explore restaurants
                    </button>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />

            <div className="min-h-screen bg-gray-50">
                <div className="mx-auto max-w-6xl px-4 py-8">

                    <button
                        onClick={() => navigate("/cart")}
                        className="mb-6 flex items-center gap-2 text-slate-600 hover:text-black"
                    >
                        <ArrowLeft size={20} />
                        Back to cart
                    </button>

                    <h1 className="text-3xl font-bold text-slate-900 mb-2">
                        Checkout
                    </h1>

                    <p className="text-slate-500 mb-8">
                        Complete your delivery details and place your order.
                    </p>

                    <div className="grid gap-8 lg:grid-cols-3">

                        {/* Delivery Address */}
                        <div className="space-y-6 lg:col-span-2">

                            <div className="rounded-2xl bg-white p-6 shadow-sm">
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                                        <MapPin size={22} />
                                    </div>

                                    <div>
                                        <h2 className="text-xl font-bold">
                                            Delivery Address
                                        </h2>

                                        <p className="text-sm text-slate-500">
                                            Where should we deliver your order?
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">

                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-sm font-medium">
                                            Full Name
                                        </label>

                                        <input
                                            name="fullName"
                                            value={address.fullName}
                                            onChange={handleChange}
                                            placeholder="Enter your full name"
                                            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-sm font-medium">
                                            Mobile Number
                                        </label>

                                        <input
                                            name="phone"
                                            value={address.phone}
                                            onChange={handleChange}
                                            maxLength={10}
                                            placeholder="10-digit mobile number"
                                            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-sm font-medium">
                                            House / Street / Area
                                        </label>

                                        <textarea
                                            name="street"
                                            value={address.street}
                                            onChange={handleChange}
                                            placeholder="House number, street, landmark"
                                            rows={3}
                                            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-medium">
                                            City
                                        </label>

                                        <input
                                            name="city"
                                            value={address.city}
                                            onChange={handleChange}
                                            placeholder="City"
                                            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-medium">
                                            State
                                        </label>

                                        <input
                                            name="state"
                                            value={address.state}
                                            onChange={handleChange}
                                            placeholder="State"
                                            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-sm font-medium">
                                            PIN Code
                                        </label>

                                        <input
                                            name="pincode"
                                            value={address.pincode}
                                            onChange={handleChange}
                                            maxLength={6}
                                            placeholder="6-digit PIN code"
                                            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                        />
                                    </div>

                                </div>
                            </div>

                            {/* Payment */}
                            <div className="rounded-2xl bg-white p-6 shadow-sm">
                                <h2 className="mb-4 text-xl font-bold">
                                    Payment Method
                                </h2>

                                <div className="space-y-3">

                                    {/* COD */}
                                    <label
                                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                                            paymentMethod === "COD"
                                                ? "border-orange-300 bg-orange-50"
                                                : "border-gray-200"
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="COD"
                                            checked={paymentMethod === "COD"}
                                            onChange={(e) =>
                                                setPaymentMethod(e.target.value)
                                            }
                                        />

                                        <div>
                                            <p className="font-semibold text-slate-900">
                                                Cash on Delivery
                                            </p>

                                            <p className="text-sm text-slate-500">
                                                Pay when your order arrives.
                                            </p>
                                        </div>
                                    </label>

                                    {/* Razorpay */}
                                    <label
                                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                                            paymentMethod === "RAZORPAY"
                                                ? "border-orange-300 bg-orange-50"
                                                : "border-gray-200"
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="RAZORPAY"
                                            checked={paymentMethod === "RAZORPAY"}
                                            onChange={(e) =>
                                                setPaymentMethod(e.target.value)
                                            }
                                        />

                                        <div>
                                            <p className="font-semibold text-slate-900">
                                                Pay Online
                                            </p>

                                            <p className="text-sm text-slate-500">
                                                Pay securely using Razorpay.
                                            </p>
                                        </div>
                                    </label>

                                </div>
                            </div>

                        </div>

                        {/* Order Summary */}
                        <div>
                            <div className="sticky top-6 rounded-2xl bg-white p-6 shadow-sm">

                                <h2 className="mb-6 text-xl font-bold">
                                    Order Summary
                                </h2>

                                <div className="mb-5 space-y-4">
                                    {cartItems.map((item) => (
                                        <div
                                            key={`${item.restaurantId}-${item.id}`}
                                            className="flex justify-between gap-3"
                                        >
                                            <div>
                                                <p className="font-medium text-slate-900">
                                                    {item.menuName}
                                                </p>

                                                <p className="text-sm text-slate-500">
                                                    Qty: {item.quantity}
                                                </p>
                                            </div>

                                            <p className="font-semibold">
                                                ₹{(
                                                    item.price *
                                                    item.quantity
                                                ).toFixed(2)}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-3 border-t pt-4 text-sm">

                                    <div className="flex justify-between">
                                        <span>Items ({cartCount})</span>
                                        <span>₹{subtotal.toFixed(2)}</span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span>Delivery Fee</span>

                                        <span>
                                            {deliveryFee === 0
                                                ? "FREE"
                                                : `₹${deliveryFee.toFixed(2)}`}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span>GST (5%)</span>
                                        <span>₹{tax.toFixed(2)}</span>
                                    </div>

                                    <div className="flex justify-between border-t pt-4 text-lg font-bold">
                                        <span>Total</span>
                                        <span>₹{total.toFixed(2)}</span>
                                    </div>

                                </div>

                                {error && (
                                    <p className="mt-4 text-sm text-red-500">
                                        {error}
                                    </p>
                                )}

                                <button
                                    onClick={handlePlaceOrder}
                                    disabled={loading}
                                    className="mt-6 w-full rounded-xl bg-orange-500 py-3.5 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {loading
                                        ? "Processing..."
                                        : `Place Order • ₹${total.toFixed(2)}`}
                                </button>

                                <p className="mt-3 text-center text-xs text-slate-400">
                                    Your order will be confirmed after submission.
                                </p>

                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
};

export default Checkout;