
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  Clock,
  CreditCard,
  X,
  CheckCircle2,
  Circle,
  ShoppingCart,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { getMyOrders } from "../services/customerOrderApi";
import { useCart } from "../context/CartContext";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const navigate = useNavigate();
  const { reorderItems } = useCart();

  // Fetch customer orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getMyOrders();
        setOrders(data);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        setError("Unable to load your orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Status colors
  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case "CONFIRMED":
        return "bg-green-100 text-green-700";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "PREPARING":
        return "bg-orange-100 text-orange-700";
      case "OUT_FOR_DELIVERY":
        return "bg-purple-100 text-purple-700";
      case "DELIVERED":
        return "bg-blue-100 text-blue-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Delivery tracking steps
  const trackingSteps = [
    { status: "PENDING", label: "Order Placed" },
    { status: "CONFIRMED", label: "Order Confirmed" },
    { status: "PREPARING", label: "Preparing Order" },
    { status: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
    { status: "DELIVERED", label: "Delivered" },
  ];

  // Tracking index
  const getTrackingIndex = (status) => {
    const normalizedStatus = status?.toUpperCase();

    switch (normalizedStatus) {
      case "PENDING":
        return 0;
      case "CONFIRMED":
        return 1;
      case "PREPARING":
        return 2;
      case "OUT_FOR_DELIVERY":
        return 3;
      case "DELIVERED":
        return 4;
      default:
        return -1;
    }
  };

  // Reorder
  const handleReorder = (order) => {
    if (!order.restaurantId) {
      alert("Restaurant information is missing for this order.");
      return;
    }

    if (!order.items || order.items.length === 0) {
      alert("No items available to reorder.");
      return;
    }

    reorderItems(order.items, order.restaurantId);

    setSelectedOrder(null);
    navigate("/cart");
  };

  // Loading screen
  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <p className="text-gray-500">Loading your orders...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg hover:bg-gray-200 transition"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                My Orders
              </h1>
              <p className="text-sm text-gray-500">
                Track and view your recent orders
              </p>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Empty Orders */}
          {!error && orders.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm p-10 text-center">
              <Package
                size={48}
                className="mx-auto text-gray-400 mb-4"
              />

              <h2 className="text-lg font-semibold text-gray-800">
                No orders yet
              </h2>

              <p className="text-gray-500 mt-2">
                Your orders will appear here once you place one.
              </p>

              <button
                onClick={() => navigate("/")}
                className="mt-5 bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition"
              >
                Explore Restaurants
              </button>
            </div>
          )}

          {/* Orders Grid */}
          {!error && orders.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {orders.map((order) => (
                <div
                  key={order.orderId}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition duration-300 flex flex-col"
                >
                  {/* Order Header */}
                  <div className="flex justify-between items-start gap-2 mb-5">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">
                        Order ID
                      </p>
                      <h2 className="font-bold text-gray-800">
                        #{order.orderId}
                      </h2>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusColor(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus?.replaceAll("_", " ")}
                    </span>
                  </div>

                  {/* Restaurant */}
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-1">
                      Restaurant
                    </p>
                    <p className="font-medium text-gray-800">
                      {order.restaurantName || "N/A"}
                    </p>
                  </div>

                  {/* Order Date */}
                  <div className="flex items-center gap-3 mb-4">
                    <Clock
                      size={18}
                      className="text-gray-400 shrink-0"
                    />

                    <div>
                      <p className="text-xs text-gray-500">
                        Order Date
                      </p>
                      <p className="text-sm text-gray-700">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleString()
                          : "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Payment */}
                  <div className="flex items-center gap-3 mb-5">
                    <CreditCard
                      size={18}
                      className="text-gray-400 shrink-0"
                    />

                    <div>
                      <p className="text-xs text-gray-500">
                        Payment
                      </p>
                      <p className="text-sm text-gray-700">
                        {order.paymentMethod} - {order.paymentStatus}
                      </p>
                    </div>
                  </div>

                  {/* Items Preview */}
                  <div className="border-t border-gray-100 pt-4 flex-1">
                    <h3 className="text-sm font-semibold text-gray-800 mb-3">
                      Order Items
                    </h3>

                    <div className="space-y-3">
                      {order.items?.slice(0, 3).map((item, index) => (
                        <div
                          key={item.menuItemId || index}
                          className="flex justify-between items-start gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-700 break-words">
                              {item.menuName}
                            </p>

                            <p className="text-xs text-gray-500">
                              Qty: {item.quantity}
                            </p>
                          </div>

                          <p className="text-sm font-medium text-gray-800 whitespace-nowrap">
                            ₹{item.price}
                          </p>
                        </div>
                      ))}

                      {order.items?.length > 3 && (
                        <p className="text-xs text-orange-600 font-medium">
                          + {order.items.length - 3} more items
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="border-t border-gray-100 mt-5 pt-4 flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Total Amount
                    </span>

                    <span className="text-lg font-bold text-orange-600">
                      ₹{order.totalAmount}
                    </span>
                  </div>

                  {/* Card Actions */}
                  <div className="flex gap-3 mt-5">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex-1 border border-orange-500 text-orange-600 py-2.5 rounded-lg font-medium hover:bg-orange-50 transition"
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => handleReorder(order)}
                      className="flex-1 bg-orange-500 text-white py-2.5 rounded-lg font-medium hover:bg-orange-600 transition flex items-center justify-center gap-2"
                    >
                      <ShoppingCart size={18} />
                      Reorder
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Order Details
                </h2>
                <p className="text-sm text-gray-500">
                  Order #{selectedOrder.orderId}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 sm:p-6">

              {/* Status */}
              <div className="mb-6">
                <span
                  className={`inline-flex px-3 py-1.5 rounded-full text-sm font-semibold ${getStatusColor(
                    selectedOrder.orderStatus
                  )}`}
                >
                  {selectedOrder.orderStatus?.replaceAll("_", " ")}
                </span>
              </div>

              {/* Tracking Timeline */}
              {/* {selectedOrder.orderStatus?.toUpperCase() === "CANCELLED" ? (
                <div className="bg-red-50 rounded-xl p-4 mb-6">
                  <h3 className="font-semibold text-red-700">
                    Order Cancelled
                  </h3>
                  <p className="text-sm text-red-600 mt-1">
                    This order has been cancelled.
                  </p>
                </div>
              ) : (
                <div className="mb-8">
                  <h3 className="font-semibold text-gray-800 mb-5">
                    Delivery Progress
                  </h3>

                  <div className="space-y-5">
                    {trackingSteps.map((step, index) => {
                      const currentIndex = getTrackingIndex(
                        selectedOrder.orderStatus
                      );

                      const completed = index <= currentIndex;
                      const current = index === currentIndex;

                      return ( */}
                        {/* <div
                          key={step.status}
                          className="flex items-start gap-4"
                        >
                          {/* <div className="flex flex-col items-center">
                            {completed ? (
                              <CheckCircle2
                                size={24}
                                className="text-green-500"
                              />
                            ) : (
                              <Circle
                                size={24}
                                className="text-gray-300"
                              />
                            )}

                            {index !== trackingSteps.length - 1 && (
                              <div
                                className={`w-0.5 h-8 mt-1 ${
                                  completed
                                    ? "bg-green-400"
                                    : "bg-gray-200"
                                }`}
                              />
                            )}
                          </div> */}

                          {/* <div className="pt-1">
                            <p
                              className={`text-sm font-medium ${
                                completed
                                  ? "text-gray-800"
                                  : "text-gray-400"
                              }`}
                            >
                              {step.label}
                            </p>

                            {current && (
                              <p className="text-xs text-green-600 mt-1">
                                Current status
                              </p>
                            )}
                          </div> */}
                        {/* </div> */}
                 
                  {/* </div>
                </div> */}
              {/* )} */}

              {/* Order Date & Payment */}
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <Clock size={20} className="text-gray-500" />

                  <div>
                    <p className="text-xs text-gray-500">
                      Order Date
                    </p>
                    <p className="text-sm font-medium text-gray-800">
                      {selectedOrder.createdAt
                        ? new Date(
                            selectedOrder.createdAt
                          ).toLocaleString()
                        : "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CreditCard size={20} className="text-gray-500" />

                  <div>
                    <p className="text-xs text-gray-500">
                      Payment Method
                    </p>
                    <p className="text-sm font-medium text-gray-800">
                      {selectedOrder.paymentMethod}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Payment Status: {selectedOrder.paymentStatus}
                    </p>
                  </div>
                </div>
              </div>

              {/* Restaurant & Delivery Details */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Restaurant & Delivery Details
                </h3>

                <div className="bg-gray-50 rounded-xl p-4 space-y-4">
                  {/* Restaurant */}
                  <div>
                    <p className="text-xs text-gray-500 mb-1">
                      Restaurant
                    </p>
                    <p className="text-sm font-medium text-gray-800">
                      {selectedOrder.restaurantName || "N/A"}
                    </p>
                  </div>

                  {/* Delivery Address */}
                  <div>
                    <p className="text-xs text-gray-500 mb-1">
                      Delivery Address
                    </p>

                    <p className="text-sm text-gray-800 leading-relaxed">
                      {selectedOrder.deliveryAddress || "N/A"}
                      {selectedOrder.city && `, ${selectedOrder.city}`}
                      {selectedOrder.state && `, ${selectedOrder.state}`}
                      {selectedOrder.pincode && ` - ${selectedOrder.pincode}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Full Items List */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Items Ordered
                </h3>

                <div className="space-y-4">
                  {selectedOrder.items?.map((item, index) => (
                    <div
                      key={item.menuItemId || index}
                      className="bg-gray-50 rounded-xl p-4"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <p className="font-medium text-gray-800">
                            {item.menuName}
                          </p>

                          <p className="text-sm text-gray-500 mt-1">
                            ₹{item.price} × {item.quantity}
                          </p>
                        </div>

                        <p className="font-semibold text-gray-800 whitespace-nowrap">
                          ₹{item.totalPrice}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bill Summary */}
              <div className="border-t border-gray-200 pt-5 mt-6">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Bill Summary
                </h3>

                <div className="space-y-3">
                  {/* Subtotal */}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="text-gray-800">
                      ₹{selectedOrder.subtotal}
                    </span>
                  </div>

                  {/* Delivery Fee */}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Delivery Fee</span>
                    <span className="text-gray-800">
                      ₹{selectedOrder.deliveryFee}
                    </span>
                  </div>

                  {/* Tax */}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Tax</span>
                    <span className="text-gray-800">
                      ₹{selectedOrder.tax}
                    </span>
                  </div>

                  {/* Grand Total */}
                  <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                    <span className="font-semibold text-gray-800">
                      Total Amount
                    </span>

                    <span className="text-xl font-bold text-orange-600">
                      ₹{selectedOrder.totalAmount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Reorder Button */}
              <button
                onClick={() => handleReorder(selectedOrder)}
                className="w-full mt-6 bg-orange-500 text-white py-3 rounded-lg font-medium hover:bg-orange-600 transition flex items-center justify-center gap-2"
              >
                <ShoppingCart size={18} />
                Reorder
              </button>

              {/* Close Button */}
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full mt-3 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MyOrders;
