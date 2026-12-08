import api from "./api";


export const getOwnerRestaurants = async () => {

    const response = await api.get(
        "/rms/owner/restaurant"
    );

    return response.data;
};


export const createRestaurant = async (data) => {

    const response = await api.post("/rms/owner/restaurant",data);

    return response.data;
};


export const getRestaurantById = async (restaurantId) => {

    const response = await api.get(
        `/rms/owner/restaurant/${restaurantId}`
    );

    return response.data;
};

export const updateRestaurant = async (
  restaurantId,
  restaurantData,
  imageFile = null
) => {
  const formData = new FormData();

  formData.append(
    "restaurant",
    new Blob([JSON.stringify(restaurantData)], {
      type: "application/json",
    })
  );

  if (imageFile) {
    formData.append("image", imageFile);
  }

  const response = await api.put(
    `/rms/owner/restaurant/${restaurantId}`,
    formData
  );

  return response.data;
};

// export const updateRestaurant = async (restaurantId, restaurantData) => {
    
//     const response = await api.put(
//         `/rms/owner/restaurant/${restaurantId}`,
//         restaurantData
//     );

//     return response.data;
// };

export const getOwnerSubscription = async () => {
    const response = await api.get("/rms/owner/subscription");
    console.log("Subscription data received:", response.data);
    return response.data;
};

export const createPremiumSubscription = async () => {
    const response = await api.post(
        "/rms/owner/subscription/create"
    );

    return response.data;
};

export const verifyRazorpayPayment = async (paymentData) => {
    const response = await api.post(
        "/rms/owner/subscription/verify",
        paymentData
    );
    console.log("Updated subscription:", response);

    return response.data;
};

// export const updateRestaurant = async (
//     restaurantId,
//     restaurantData
// ) => {
//     const response = await api.put(
//         `/rms/owner/restaurant/${restaurantId}`,
//         restaurantData
//     );

//     return response.data;
// };