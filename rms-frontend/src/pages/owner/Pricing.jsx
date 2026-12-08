
import { useState, useEffect, useCallback } from "react";
import {
    Check,
    Crown,
    Building2,
    ArrowLeft,
    ShieldCheck,
    Zap,
    UtensilsCrossed,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import {
    createPremiumSubscription,
    verifyRazorpayPayment,
    getOwnerSubscription,
} from "../../services/restaurantService";

const plans = [
    {
        name: "Free",
        key: "FREE",
        price: "₹0",
        period: "/month",
        description: "Perfect for getting started with your restaurant.",
        restaurantLimit: "Up to 3 Restaurants",
        icon: UtensilsCrossed,
        features: [
            "Up to 3 Restaurants",
            "10 Staff Members",
            "Basic Menu Management",
            "Basic Reports",
        ],
    },
    {
        name: "Premium",
        key: "PREMIUM",
        price: "₹999",
        period: "/month",
        description: "Powerful tools for growing restaurant businesses.",
        restaurantLimit: "Up to 10 Restaurants",
        icon: Crown,
        popular: true,
        features: [
            "Up to 10 Restaurants",
            "25 Staff Members",
            "Advanced Menu Management",
            "Advanced Reports",
            "Priority Support",
        ],
    },
    {
        name: "Enterprise",
        key: "ENTERPRISE",
        price: "Custom",
        period: "",
        description: "Flexible solutions for large restaurant businesses.",
        restaurantLimit: "Unlimited Restaurants",
        icon: Building2,
        features: [
            "Unlimited Restaurants",
            "Unlimited Staff",
            "Advanced Menu Management",
            "Advanced Reports",
            "Dedicated Support",
        ],
    },
];

/**
 * Supports responses such as:
 * { plan: "PREMIUM", planName: "Premium" }
 * { data: { plan: "PREMIUM" } }
 * { plan: { name: "Premium" } }
 */
function normalizeSubscription(response) {
    let data = response?.data ?? response;

    // Also handle an API wrapper that contains another data property.
    if (
        data?.data &&
        !data?.plan &&
        !data?.planName &&
        !data?.subscriptionPlan
    ) {
        data = data.data;
    }

    const rawPlan =
        data?.planName ??
        data?.plan?.name ??
        data?.subscriptionPlan?.name ??
        data?.subscriptionPlan ??
        data?.plan ??
        data?.currentPlan?.name ??
        data?.currentPlan ??
        data?.subscription?.planName ??
        data?.subscription?.plan?.name ??
        data?.subscription?.plan ??
        "FREE";

    const planName =
        typeof rawPlan === "object"
            ? rawPlan?.name ?? rawPlan?.planName ?? "FREE"
            : rawPlan;

    const normalizedPlan = String(planName)
        .trim()
        .toUpperCase();

    return {
        ...data,
        planName: normalizedPlan || "FREE",
    };
}

function Pricing() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [currentPlan, setCurrentPlan] = useState(null);
    const [subscriptionLoading, setSubscriptionLoading] = useState(true);
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);

    const fetchSubscription = useCallback(async () => {
        setSubscriptionLoading(true);
        setError("");

        try {
            const response = await getOwnerSubscription();
            console.log("Owner subscription API response:", response);

            const subscription = normalizeSubscription(response);
            console.log("Normalized subscription:", subscription);

            setCurrentPlan(subscription.planName);
        } catch (err) {
            console.error("Failed to fetch owner subscription:", err);
            setError(
                err?.response?.data?.message ||
                    "Unable to load your current subscription. Please try again."
            );
            setCurrentPlan(null);
        } finally {
            setSubscriptionLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSubscription();
    }, [fetchSubscription]);

    const loadRazorpayScript = () =>
        new Promise((resolve) => {
            const scriptUrl =
                "https://checkout.razorpay.com/v1/checkout.js";

            const existingScript = document.querySelector(
                `script[src="${scriptUrl}"]`
            );

            if (existingScript) {
                if (window.Razorpay) {
                    resolve(true);
                } else {
                    existingScript.addEventListener(
                        "load",
                        () => resolve(true),
                        { once: true }
                    );
                    existingScript.addEventListener(
                        "error",
                        () => resolve(false),
                        { once: true }
                    );
                }
                return;
            }

            const script = document.createElement("script");
            script.src = scriptUrl;
            script.async = true;
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });

    const handlePremiumUpgrade = async () => {
        if (loading || currentPlan === "PREMIUM") return;

        setLoading(true);
        setError("");

        try {
            const razorpayLoaded = await loadRazorpayScript();

            if (!razorpayLoaded || !window.Razorpay) {
                throw new Error(
                    "Unable to load Razorpay Checkout. Please try again."
                );
            }

            const subscription = await createPremiumSubscription();

            if (
                !subscription?.keyId ||
                !subscription?.subscriptionId
            ) {
                throw new Error(
                    "The server did not return the Razorpay subscription details."
                );
            }

            const options = {
                key: subscription.keyId,
                subscription_id: subscription.subscriptionId,
                name: "Restaurant Management System",
                description: "Premium Plan - ₹999/month",

                handler: async (paymentResponse) => {
                    setLoading(true);
                    setError("");

                    try {
                        await verifyRazorpayPayment({
                            razorpayPaymentId:
                                paymentResponse.razorpay_payment_id,
                            razorpaySubscriptionId:
                                paymentResponse.razorpay_subscription_id,
                            razorpaySignature:
                                paymentResponse.razorpay_signature,
                        });

                        // Refresh from the backend after verification.
                        const latestResponse =
                            await getOwnerSubscription();

                        const latestSubscription =
                            normalizeSubscription(latestResponse);

                        setCurrentPlan(latestSubscription.planName);

                        if (
                            latestSubscription.planName !== "PREMIUM"
                        ) {
                            setError(
                                "Payment was submitted, but the backend has not yet confirmed your Premium plan. Please refresh or try again shortly."
                            );
                            return;
                        }

                        setShowSuccessPopup(true);
                    } catch (err) {
                        console.error(
                            "Payment verification or subscription refresh failed:",
                            err
                        );

                        setError(
                            err?.response?.data?.message ||
                                err?.message ||
                                "Unable to verify the payment. Please check your subscription before trying again."
                        );
                    } finally {
                        setLoading(false);
                    }
                },

                modal: {
                    ondismiss: () => {
                        setLoading(false);
                    },
                },

                theme: {
                    color: "#f97316",
                },
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", (paymentError) => {
                console.error(
                    "Razorpay payment failed:",
                    paymentError.error
                );

                setError(
                    paymentError.error?.description ||
                        "Payment failed. Please try again."
                );
                setLoading(false);
            });

            razorpay.open();
        } catch (err) {
            console.error("Premium upgrade failed:", err);

            setError(
                err?.response?.data?.message ||
                    err?.message ||
                    "Unable to start the Premium subscription."
            );
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
            {/* Navigation */}
            <header className="border-b border-orange-100 bg-white/80 backdrop-blur-md">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        <Link
                            to="/owner/restaurants"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-orange-600"
                        >
                            <ArrowLeft size={18} />
                            Back to Restaurants
                        </Link>

                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 shadow-md">
                                <UtensilsCrossed
                                    size={19}
                                    className="text-white"
                                />
                            </div>
                            <span className="hidden font-bold text-gray-900 sm:block">
                                Restaurant Management
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
                {/* Heading */}
                <section className="mx-auto max-w-3xl text-center">
                    <h1 className="text-4xl font-black tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                        Choose the right plan
                        <span className="mt-2 block bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 bg-clip-text text-transparent">
                            for your restaurant
                        </span>
                    </h1>

                    <p className="mt-5 text-base leading-relaxed text-gray-600 sm:text-lg">
                        Start for free and upgrade when your restaurant
                        business grows. Choose a plan that fits your needs.
                    </p>
                </section>

                {/* Current subscription status */}
                <section
                    className="mx-auto mt-8 max-w-2xl"
                    aria-live="polite"
                >
                    {subscriptionLoading ? (
                        <div className="rounded-2xl border border-gray-200 bg-white px-5 py-4 text-center text-sm text-gray-600">
                            Checking your current subscription...
                        </div>
                    ) : currentPlan ? (
                        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-center sm:flex-row">
                            <ShieldCheck
                                size={20}
                                className="text-green-600"
                            />
                            <p className="text-sm text-green-800">
                                Your current plan:{" "}
                                <strong>{currentPlan}</strong>
                            </p>
                        </div>
                    ) : null}
                </section>

                {/* Errors and retry */}
                {error && (
                    <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
                        <p className="text-sm font-medium text-red-700">
                            {error}
                        </p>

                        {!loading && (
                            <button
                                type="button"
                                onClick={fetchSubscription}
                                className="mt-3 text-sm font-bold text-red-700 underline hover:text-red-900"
                            >
                                Retry loading subscription
                            </button>
                        )}
                    </div>
                )}

                {/* Pricing cards */}
                <div className="mt-12 grid grid-cols-1 items-stretch gap-6 md:grid-cols-3 lg:gap-8">
                    {plans.map((plan) => {
                        const Icon = plan.icon;
                        const isCurrent = currentPlan === plan.key;

                        const isDisabled =
                            subscriptionLoading ||
                            loading ||
                            !currentPlan ||
                            isCurrent ||
                            plan.key === "FREE" ||
                            plan.key === "ENTERPRISE";

                        return (
                            <article
                                key={plan.key}
                                className={`relative flex flex-col rounded-3xl border bg-white transition-all duration-300 hover:-translate-y-1 ${
                                    plan.popular
                                        ? "border-orange-400 shadow-2xl shadow-orange-100 ring-2 ring-orange-100"
                                        : "border-gray-200 shadow-lg shadow-gray-100 hover:shadow-xl"
                                }`}
                            >
                                {plan.popular && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                                        <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-black uppercase tracking-wide text-white shadow-lg">
                                            <Crown size={14} />
                                            Most Popular
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-1 flex-col p-7 sm:p-8">
                                    {/* Icon */}
                                    <div className="flex items-start justify-between">
                                        <div
                                            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                                                plan.popular
                                                    ? "bg-orange-100 text-orange-600"
                                                    : "bg-gray-100 text-gray-600"
                                            }`}
                                        >
                                            <Icon size={24} />
                                        </div>

                                        {plan.key === "FREE" && (
                                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">
                                                Starter
                                            </span>
                                        )}
                                    </div>

                                    {/* Plan description */}
                                    <div className="mt-6">
                                        <h2 className="text-2xl font-black text-gray-900">
                                            {plan.name}
                                        </h2>
                                        <p className="mt-2 min-h-[42px] text-sm leading-relaxed text-gray-500">
                                            {plan.description}
                                        </p>
                                    </div>

                                    {/* Price */}
                                    <div className="mt-7 flex items-end gap-1">
                                        <span
                                            className={`font-black tracking-tight text-gray-900 ${
                                                plan.price === "Custom"
                                                    ? "text-4xl"
                                                    : "text-5xl"
                                            }`}
                                        >
                                            {plan.price}
                                        </span>

                                        {plan.period && (
                                            <span className="mb-2 text-sm font-medium text-gray-500">
                                                {plan.period}
                                            </span>
                                        )}
                                    </div>

                                    {/* Capacity */}
                                    <div
                                        className={`mt-6 rounded-2xl border px-4 py-4 ${
                                            plan.popular
                                                ? "border-orange-100 bg-orange-50"
                                                : "border-gray-100 bg-gray-50"
                                        }`}
                                    >
                                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                            Restaurant Capacity
                                        </p>
                                        <p
                                            className={`mt-1 font-bold ${
                                                plan.popular
                                                    ? "text-orange-700"
                                                    : "text-gray-800"
                                            }`}
                                        >
                                            {plan.restaurantLimit}
                                        </p>
                                    </div>

                                    {/* Features */}
                                    <div className="mt-7 flex-1">
                                        <p className="mb-4 text-sm font-bold text-gray-900">
                                            What's included
                                        </p>

                                        <div className="space-y-4">
                                            {plan.features.map((feature) => (
                                                <div
                                                    key={feature}
                                                    className="flex items-start gap-3"
                                                >
                                                    <div
                                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                                            plan.popular
                                                                ? "bg-orange-100"
                                                                : "bg-green-100"
                                                        }`}
                                                    >
                                                        <Check
                                                            size={13}
                                                            strokeWidth={3}
                                                            className={
                                                                plan.popular
                                                                    ? "text-orange-600"
                                                                    : "text-green-600"
                                                            }
                                                        />
                                                    </div>
                                                    <span className="text-sm text-gray-600">
                                                        {feature}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Action */}
                                    <button
                                        type="button"
                                        disabled={isDisabled}
                                        onClick={() => {
                                            if (
                                                plan.key === "PREMIUM" &&
                                                currentPlan !== "PREMIUM"
                                            ) {
                                                handlePremiumUpgrade();
                                            }
                                        }}
                                        className={`mt-8 flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 font-bold transition-all duration-200 disabled:cursor-not-allowed ${
                                            isCurrent
                                                ? "bg-green-100 text-green-700"
                                                : subscriptionLoading ||
                                                    !currentPlan
                                                  ? "bg-gray-100 text-gray-500"
                                                  : plan.key === "FREE"
                                                    ? "bg-gray-100 text-gray-500"
                                                    : plan.key === "PREMIUM"
                                                      ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-200 hover:shadow-xl disabled:opacity-60"
                                                      : "bg-gray-900 text-white hover:bg-gray-800"
                                        }`}
                                    >
                                        {subscriptionLoading
                                            ? "Checking plan..."
                                            : loading &&
                                                plan.key === "PREMIUM"
                                              ? "Processing..."
                                              : !currentPlan
                                                ? "Plan unavailable"
                                                : isCurrent
                                                  ? "Current Plan"
                                                  : plan.key === "FREE"
                                                    ? "Free Plan"
                                                    : plan.key === "PREMIUM"
                                                      ? "Upgrade to Premium"
                                                      : "Contact Sales"}
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>

                {/* Trust section */}
                <div className="mt-12 flex flex-col items-center justify-center gap-6 text-sm text-gray-500 sm:flex-row sm:gap-10">
                    <div className="flex items-center gap-2">
                        <ShieldCheck
                            size={19}
                            className="text-green-600"
                        />
                        Secure Payments
                    </div>

                    <div className="flex items-center gap-2">
                        <Zap size={19} className="text-orange-500" />
                        Upgrade Anytime
                    </div>

                    <div className="flex items-center gap-2">
                        <Check size={19} className="text-green-600" />
                        No Hidden Charges
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-10 text-center">
                    <Link
                        to="/owner/restaurants"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-orange-600"
                    >
                        <ArrowLeft size={16} />
                        Back to your restaurants
                    </Link>
                </div>
            </main>
            {/* Premium Subscription Success Popup */}
{/* Compact Success Popup */}
{showSuccessPopup && (
    <div className="fixed right-5 top-5 z-50">
        <div
            role="status"
            className="flex items-center gap-3 rounded-xl border border-green-200 bg-white px-4 py-3 shadow-lg"
        >
            <Check
                size={20}
                className="shrink-0 text-green-600"
            />

            <span className="whitespace-nowrap text-sm font-semibold text-gray-800">
                Premium subscription activated successfully!
            </span>

            <button
                type="button"
                onClick={() => navigate("/owner/dashboard")}
                className="ml-2 text-sm font-bold text-orange-600 hover:text-orange-700"
            >
                Dashboard →
            </button>
        </div>
    </div>
)}
        </div>
    );
}

export default Pricing;
