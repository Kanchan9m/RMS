
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Tag,
  CheckCircle,
  X,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const BACKEND_URL = "http://localhost:8080";
const DELIVERY_THRESHOLD = 499;
const DELIVERY_FEE = 30;
const GST_RATE = 0.05;

// Convert backend image path into a usable image URL
const getImageUrl = (image) => {
  if (!image) return "/default.png";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${BACKEND_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const Cart = () => {
  const navigate = useNavigate();

  const {
    cartItems,
    cartCount,
    subtotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponMessage, setCouponMessage] = useState("");
  const { isAuthenticated } = useAuth();

  // Bill calculations
  const deliveryFee = subtotal >= DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const tax = subtotal * GST_RATE;
  const discount = couponApplied ? subtotal * 0.10 : 0;
  const total = Math.max(0, subtotal + deliveryFee + tax - discount);

  // Apply coupon
  const applyCoupon = () => {
    if (couponInput.trim().toUpperCase() === "FEAST10") {
      setCouponApplied(true);
      setCouponMessage("Coupon applied! You saved 10% on your items.");
    } else {
      setCouponApplied(false);
      setCouponMessage("Invalid coupon code. Try FEAST10.");
    }
  };

  // Remove coupon
  const removeCoupon = () => {
    setCouponApplied(false);
    setCouponInput("");
    setCouponMessage("");
  };

  // ==========================================
  // EMPTY CART
  // ==========================================
  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />

        <div className="min-h-screen bg-gray-50">
          <div className="mx-auto max-w-5xl px-4 py-8">

            {/* Back Button */}
            <button
              onClick={() => navigate(-1)}
              className="mb-8 flex items-center gap-2 text-slate-600 transition hover:text-black"
            >
              <ArrowLeft size={20} />
              Back
            </button>

            {/* Empty Cart */}
            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">

              <div className="mb-5 flex h-28 w-28 items-center justify-center rounded-full bg-orange-50">
                <ShoppingBag size={60} className="text-orange-400" />
              </div>

              <h1 className="text-2xl font-bold text-slate-900">
                Your cart is empty
              </h1>

              <p className="mt-2 text-slate-500">
                Looks like you haven't added anything to your cart yet.
              </p>

              <button
                onClick={() => navigate("/")}
                className="mt-6 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
              >
                Explore restaurants
              </button>

            </div>
          </div>
        </div>
      </>
    );
  }

  // ==========================================
  // CART WITH ITEMS
  // ==========================================
  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-6xl px-4 py-8">

          {/* Header */}
          <div className="mb-8 flex items-center justify-between">

            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-slate-600 transition hover:text-black"
            >
              <ArrowLeft size={20} />
              Back
            </button>

            <button
              onClick={() => {
                clearCart();
                removeCoupon();
              }}
              className="text-sm font-medium text-red-500 transition hover:text-red-700"
            >
              Clear cart
            </button>

          </div>

          {/* Cart Title */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">
              Your Cart
            </h1>

            <p className="mt-2 text-slate-500">
              {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">

            {/* ================================= */}
            {/* CART ITEMS */}
            {/* ================================= */}
            <div className="space-y-4 lg:col-span-2">

              {cartItems.map((item) => (
                <div
                  key={`${item.restaurantId}-${item.id}`}
                  className="rounded-2xl bg-white p-4 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                    {/* Image */}
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.menuName}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/default.png";
                      }}
                      className="h-28 w-full rounded-xl object-cover sm:w-28"
                    />

                    {/* Item Details */}
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-900">
                        {item.menuName}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {item.category}
                      </p>

                      <p className="mt-3 font-semibold text-slate-900">
                        ₹{Number(item.price).toFixed(2)}
                      </p>
                    </div>

                    {/* Quantity and Remove */}
                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">

                      {/* Quantity */}
                      <div className="flex items-center gap-3 rounded-xl border border-green-600 px-3 py-2 text-green-700">

                        <button
                          onClick={() =>
                            decreaseQuantity(item.id, item.restaurantId)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-green-100"
                        >
                          <Minus size={16} />
                        </button>

                        <span className="min-w-5 text-center font-bold">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            increaseQuantity(item.id, item.restaurantId)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-green-100"
                        >
                          <Plus size={16} />
                        </button>

                      </div>

                      {/* Remove */}
                      <button
                        onClick={() =>
                          removeFromCart(item.id, item.restaurantId)
                        }
                        className="flex items-center gap-1 text-sm text-red-500 transition hover:text-red-700"
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>

                    </div>

                    {/* Item Total */}
                    <div className="text-right font-bold text-slate-900 sm:min-w-20">
                      ₹{(Number(item.price) * item.quantity).toFixed(2)}
                    </div>

                  </div>
                </div>
              ))}

              {/* ================================= */}
              {/* DELIVERY INFORMATION */}
              {/* ================================= */}
              <div className="rounded-2xl bg-white p-5 shadow-sm">

                <h3 className="font-semibold text-slate-900">
                  Delivery information
                </h3>

                {subtotal >= DELIVERY_THRESHOLD ? (
                  <p className="mt-2 text-sm text-green-600">
                    <CheckCircle size={16} className="mr-1 inline" />
                    You've unlocked free delivery!
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    Add ₹
                    {(DELIVERY_THRESHOLD - subtotal).toFixed(2)}
                    {" "}more to unlock free delivery.
                  </p>
                )}

                {/* Progress Bar */}
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        (subtotal / DELIVERY_THRESHOLD) * 100,
                        100
                      )}%`,
                    }}
                  />
                </div>

              </div>

              {/* ================================= */}
              {/* COUPON */}
              {/* ================================= */}
              <div className="rounded-2xl bg-white p-5 shadow-sm">

                <div className="mb-4 flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                    <Tag size={20} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Apply coupon
                    </h3>

                    <p className="text-sm text-slate-500">
                      Save on your order
                    </p>
                  </div>

                </div>

                {!couponApplied ? (
                  <div className="flex flex-col gap-3 sm:flex-row">

                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value);
                        setCouponMessage("");
                      }}
                      placeholder="Enter coupon code"
                      className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 uppercase outline-none transition focus:border-orange-500"
                    />

                    <button
                      onClick={applyCoupon}
                      disabled={!couponInput.trim()}
                      className="rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Apply
                    </button>

                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4">

                    <div className="flex items-center gap-2 text-green-700">
                      <CheckCircle size={20} />

                      <div>
                        <p className="font-semibold">
                          FEAST10 applied
                        </p>

                        <p className="text-sm">
                          10% discount on items
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={removeCoupon}
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                      title="Remove coupon"
                    >
                      <X size={18} />
                    </button>

                  </div>
                )}

                {/* Coupon Message */}
                {couponMessage && (
                  <p
                    className={`mt-3 text-sm ${
                      couponApplied
                        ? "text-green-600"
                        : "text-red-500"
                    }`}
                  >
                    {couponMessage}
                  </p>
                )}

              </div>

            </div>

            {/* ================================= */}
            {/* BILL SUMMARY */}
            {/* ================================= */}
            <div>
              <div className="sticky top-6 rounded-2xl bg-white p-6 shadow-sm">

                <h2 className="mb-6 text-xl font-bold text-slate-900">
                  Bill Details
                </h2>

                <div className="space-y-4">

                  {/* Items */}
                  <div className="flex justify-between text-slate-600">
                    <span>Items ({cartCount})</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>

                  {/* Delivery */}
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery fee</span>

                    {deliveryFee === 0 ? (
                      <span className="font-medium text-green-600">
                        FREE
                      </span>
                    ) : (
                      <span>₹{deliveryFee.toFixed(2)}</span>
                    )}
                  </div>

                  {/* Tax */}
                  <div className="flex justify-between text-slate-600">
                    <span>GST (5%)</span>
                    <span>₹{tax.toFixed(2)}</span>
                  </div>

                  {/* Discount */}
                  {couponApplied && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount (10%)</span>
                      <span>-₹{discount.toFixed(2)}</span>
                    </div>
                  )}

                  {/* Total */}
                  <div className="border-t border-dashed pt-4">
                    <div className="flex justify-between text-lg font-bold text-slate-900">
                      <span>Total</span>
                      <span>₹{total.toFixed(2)}</span>
                    </div>
                  </div>

                </div>

                {/* Checkout */}
                <button
                  onClick={() => {
    if (isAuthenticated) {
      navigate("/checkout");
    } else {
      navigate("/login", {
        state: { from: "/checkout" },
      });
    }
  }}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3.5 font-semibold text-white transition hover:bg-orange-600"
                >
                  Proceed to Checkout
                </button>

                <p className="mt-3 text-center text-xs leading-relaxed text-slate-400">
                  Delivery fees, taxes and discounts are demo calculations
                  and will be finalized during checkout.
                </p>

              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default Cart;
