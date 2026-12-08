import api from "./api";

// Fetch all approved restaurants
export const getCustomerRestaurants = async () => {
    const response = await api.get("/rms/customer/restaurants");
    return response.data;
};

// Fetch restaurant details
export const getRestaurantById = async (restaurantId) => {
    const response = await api.get(
        `/rms/customer/restaurants/${restaurantId}`
    );
    return response.data;
};

// Fetch available menu items
export const getRestaurantMenu = async (restaurantId) => {
    const response = await api.get(
        `/rms/customer/restaurants/${restaurantId}/menu`
    );
    return response.data;
};