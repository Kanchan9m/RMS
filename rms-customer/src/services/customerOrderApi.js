import api from "./api";

// Place customer order
export const placeCustomerOrder = async (orderData) => {
    const response = await api.post(
        "/rms/customer/auth/orders",
        orderData
    );

    return response.data;
};

// Create Razorpay payment order
export const createRazorpayOrder = async (orderId) => {
    const response = await api.post(
        `/rms/customer/auth/orders/${orderId}/payment`
    );

    return response.data;
};

// Verify Razorpay payment
export const verifyRazorpayPayment = async (paymentData) => {
    const response = await api.post(
        "/rms/customer/auth/orders/payment/verify",
        paymentData
    );

    return response.data;
};

export const getMyOrders = async () => {
  const response = await api.get("/rms/customer/auth/orders");
  return response.data;
};