
import api from "./api";

export const createMenuItem = (restaurantId, menuData) => {
  return api.post(
    `/rms/owner/restaurant/${restaurantId}/menu`,
    menuData
  );
};

// export const getMenuItems = () => {
//   return api.get("/rms/owner/restaurant/menu");
// };


export const getMenuItems = (restaurantId) =>
  api.get(`/rms/owner/restaurant/${restaurantId}/menu`);

export const getMenuItemById = (menuItemId) => {
  return api.get(`/rms/owner/restaurant/menu/${menuItemId}`);
};

export const updateMenuItem = (menuItemId, menuData) => {
  return api.put(
    `/rms/owner/restaurant/menu/${menuItemId}`,
    menuData
  );
};

export const deleteMenuItem = (menuItemId) => {
  return api.delete(`/rms/owner/restaurant/menu/${menuItemId}`);
};
