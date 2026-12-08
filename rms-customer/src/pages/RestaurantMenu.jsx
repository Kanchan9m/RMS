import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  MapPin,
  LoaderCircle,
  Search,
  SlidersHorizontal,
  X,
  Plus,
  Minus,
} from "lucide-react";

import SwitchRestaurantModal from "../components/SwitchRestaurantModal";
import Navbar from "../components/Navbar";
import {
  getRestaurantById,
  getRestaurantMenu,
} from "../services/restaurantService";

import { useCart } from "../context/CartContext";

const BACKEND_URL = "http://localhost:8080";

const getImageUrl = (image) => {
  if (!image) return "/default-restaurant.png";

  if (image.startsWith("http")) {
    return image;
  }

  return `${BACKEND_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

function RestaurantMenu() {
  const { restaurantId } = useParams();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Menu filters
  const [foodFilter, setFoodFilter] = useState("ALL");
  const [sortByRating, setSortByRating] = useState(false);
  const [menuSearch, setMenuSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  // Cart context
  const {
    cartItems,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    pendingItem,
    pendingRestaurantId,
    confirmRestaurantSwitch,
    cancelRestaurantSwitch,
  } = useCart();

  // Fetch restaurant and menu
  useEffect(() => {
    const fetchRestaurantData = async () => {
      try {
        setLoading(true);
        setError("");

        const [restaurantData, menuData] = await Promise.all([
          getRestaurantById(restaurantId),
          getRestaurantMenu(restaurantId),
        ]);

        setRestaurant(restaurantData);
        setMenuItems(menuData || []);
      } catch (err) {
        console.error("Error fetching restaurant data:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load restaurant details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurantData();
  }, [restaurantId]);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderCircle
          className="animate-spin text-orange-500"
          size={40}
        />
      </div>
    );
  }

  // Get quantity of item in current restaurant's cart
  const getCartQuantity = (itemId) => {
    const cartItem = cartItems.find(
      (item) =>
        item.id === itemId &&
        item.restaurantId === restaurant?.id
    );

    return cartItem ? cartItem.quantity : 0;
  };

  // Error state
  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <p className="text-center text-red-600">{error}</p>

        <button
          onClick={() => navigate("/")}
          className="rounded-lg bg-orange-500 px-5 py-2 text-white hover:bg-orange-600"
        >
          Back to restaurants
        </button>
      </div>
    );
  }

  if (!restaurant) {
    return <div className="p-10">Restaurant not found.</div>;
  }

  // Temporary frontend rating values for dishes
  const menuItemsWithRatings = menuItems.map((item, index) => ({
    ...item,
    displayRating:
      item.rating ??
      Number((4.1 + (index % 5) * 0.1).toFixed(1)),
  }));

  // Search, food filtering, price filtering and sorting
  const filteredMenuItems = menuItemsWithRatings
    .filter((item) => {
      // Veg filter
      if (foodFilter === "VEG" && item.isVeg !== true) {
        return false;
      }

      // Non-veg filter
      if (foodFilter === "NON_VEG" && item.isVeg !== false) {
        return false;
      }

      // Search by dish name or category
      const searchText = menuSearch.trim().toLowerCase();

      if (searchText) {
        const matchesName = item.menuName
          ?.toLowerCase()
          .includes(searchText);

        const matchesCategory = item.category
          ?.toLowerCase()
          .includes(searchText);

        if (!matchesName && !matchesCategory) {
          return false;
        }
      }

      // Maximum price filter
      if (
        maxPrice !== "" &&
        Number(item.price) > Number(maxPrice)
      ) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortByRating) {
        return b.displayRating - a.displayRating;
      }

      return 0;
    });

  // Reset all filters
  const resetFilters = () => {
    setFoodFilter("ALL");
    setSortByRating(false);
    setMenuSearch("");
    setMaxPrice("");
  };

  // Handle quantity increase from selector
  const handleQuantityIncrease = (item) => {
    const quantity = getCartQuantity(item.id);

    if (quantity === 0) {
      addToCart(item, restaurant.id);
    } else {
      increaseQuantity(item.id, restaurant.id);
    }
  };

  // Handle quantity decrease from selector
  const handleQuantityDecrease = (item) => {
    if (getCartQuantity(item.id) > 0) {
      decreaseQuantity(item.id, restaurant.id);
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-50">

        {/* Navigation */}
        <div className="mx-auto max-w-7xl px-4 py-5">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 transition hover:text-orange-500"
          >
            <ArrowLeft size={20} />
            Back
          </button>
        </div>

        {/* Restaurant Details */}
        <div className="mx-auto max-w-7xl px-4">
          <div className="relative overflow-hidden rounded-2xl shadow-sm">

            {/* Background Image */}
            <div className="absolute inset-0">
              <img
                src={getImageUrl(restaurant.image)}
                alt={restaurant.restaurantName}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/default-restaurant.png";
                }}
              />

              {/* Dark Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            </div>

            {/* Restaurant Details */}
            <div className="relative flex min-h-[350px] flex-col justify-end p-6 md:min-h-[420px] md:p-10">

              <h1 className="text-3xl font-bold text-white md:text-4xl">
                {restaurant.restaurantName}
              </h1>

              {/* Address */}
              <div className="mt-4 flex flex-col gap-3 text-white/90 md:flex-row md:gap-8">
                <div className="flex items-center gap-2">
                  <MapPin size={18} className="text-orange-400" />

                  <span>
                    {restaurant.address}
                    {restaurant.city ? `, ${restaurant.city}` : ""}
                    {restaurant.state ? `, ${restaurant.state}` : ""}
                  </span>
                </div>

                {/* Opening Hours */}
                <div className="flex items-center gap-2">
                  <Clock size={18} className="text-orange-400" />

                  <span>
                    {restaurant.openingTime || "--:--"} -{" "}
                    {restaurant.closingTime || "--:--"}
                  </span>
                </div>
              </div>

              {/* Operating Days */}
              <div className="mt-4 text-sm text-white/80">
                {restaurant.openDays?.length > 0
                  ? restaurant.openDays.join(", ")
                  : "Operating days not specified"}
              </div>

            </div>
          </div>
        </div>

        {/* Menu Section */}
        <div className="mx-auto max-w-7xl px-4 py-10">

          <div>
            <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">
              Menu
            </h2>
          </div>

          {/* Search and Price Filter */}
          <div className="mt-6 flex flex-col gap-4 sm:flex-row">

            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Search dishes or categories..."
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            {/* Maximum Price */}
            <div className="relative sm:w-64">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                ₹
              </span>

              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Maximum price"
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-9 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>
          </div>

          {/* Filter Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3">

            {/* All */}
            <button
              onClick={() => setFoodFilter("ALL")}
              className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
                foodFilter === "ALL"
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-orange-300"
              }`}
            >
              All
            </button>

            {/* Veg */}
            <button
              onClick={() => setFoodFilter("VEG")}
              className={`flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-medium transition ${
                foodFilter === "VEG"
                  ? "border-green-600 bg-green-600 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-green-300"
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-sm border border-green-600 bg-white">
                <span className="h-2 w-2 rounded-full bg-green-600" />
              </span>
              Veg
            </button>

            {/* Non-veg */}
            <button
              onClick={() => setFoodFilter("NON_VEG")}
              className={`flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-medium transition ${
                foodFilter === "NON_VEG"
                  ? "border-red-600 bg-red-600 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-red-300"
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-sm border border-red-600 bg-white">
                <span className="h-2 w-2 rounded-full bg-red-600" />
              </span>
              Non-veg
            </button>

            {/* Sort by Rating */}
            <button
              onClick={() => setSortByRating(!sortByRating)}
              className={`flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-medium transition ${
                sortByRating
                  ? "border-orange-500 bg-orange-50 text-orange-600"
                  : "border-gray-200 bg-white text-gray-700 hover:border-orange-300"
              }`}
            >
              <span>★</span>
              {sortByRating
                ? "Rating: High to Low"
                : "Sort by rating"}
            </button>

            {/* Reset */}
            {(foodFilter !== "ALL" ||
              sortByRating ||
              menuSearch !== "" ||
              maxPrice !== "") && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 text-sm font-semibold text-orange-600 transition hover:text-orange-700"
              >
                <X size={16} />
                Reset filters
              </button>
            )}
          </div>

          {/* Menu Results */}
          <div className="mt-8">

            {/* No Menu Items */}
            {menuItems.length === 0 && (
              <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                <h3 className="text-lg font-semibold">
                  No menu items available
                </h3>
              </div>
            )}

            {/* No Filter Results */}
            {menuItems.length > 0 &&
              filteredMenuItems.length === 0 && (
                <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                  <SlidersHorizontal
                    size={40}
                    className="mx-auto text-gray-300"
                  />

                  <p className="mt-2 text-gray-500">
                    No dishes found
                  </p>
                </div>
              )}

            {/* Food Cards */}
            {filteredMenuItems.length > 0 && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                {filteredMenuItems.map((item) => {
                  const isVeg = item.isVeg === true;

                  return (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md"
                    >
                      <div className="flex gap-4 p-4">

                        {/* Food Details */}
                        <div className="flex flex-1 flex-col min-w-0">

                          {/* Veg / Non-veg Indicator + Dish Name */}
                          <div className="mb-2 flex items-center gap-2">
                            <span
                              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                                isVeg
                                  ? "border-green-600"
                                  : "border-red-600"
                              }`}
                            >
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  isVeg
                                    ? "bg-green-600"
                                    : "bg-red-600"
                                }`}
                              />
                            </span>

                            <h3 className="font-semibold text-gray-900 break-words">
                              {item.menuName}
                            </h3>
                          </div>

                          {/* Rating */}
                          <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-1 text-sm font-semibold text-green-700 self-start">
                            <span>★</span>
                            <span>{item.displayRating}</span>
                          </div>

                          {/* Category */}
                          {item.category && (
                            <p className="mt-2 text-xs text-gray-500">
                              {item.category}
                            </p>
                          )}

                          {/* Description */}
                          <p className="mt-2 line-clamp-3 text-sm text-gray-500">
                            {item.description ||
                              "Deliciously prepared."}
                          </p>

                          {/* Price */}
                          <p className="mt-3 font-bold text-gray-900">
                            ₹{item.price}
                          </p>
                        </div>

                        {/* Food Image + Separate Quantity Selector and ADD Button */}
                        <div className="w-36 shrink-0 flex flex-col items-center">

                          {/* Food Image */}
                          <img
                            src={getImageUrl(item.image)}
                            alt={item.menuName}
                            className="h-36 w-full rounded-lg object-cover"
                            onError={(e) => {
                              e.currentTarget.src =
                                "/default-restaurant.png";
                            }}
                          />

                          {/* Quantity Selector + ADD Button */}
                          <div className="mt-3 flex w-full items-center justify-between gap-1">

                            {/* Quantity Selector */}
                            <div className="flex items-center gap-1 rounded-lg border border-green-600 px-1 py-1 text-green-700">
                              <button
                                onClick={() =>
                                  handleQuantityDecrease(item)
                                }
                                disabled={
                                  getCartQuantity(item.id) === 0
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={16} />
                              </button>

                              <span className="min-w-5 text-center font-bold">
                                {getCartQuantity(item.id)}
                              </span>

                              <button
                                onClick={() =>
                                  handleQuantityIncrease(item)
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-green-100"
                                aria-label="Increase quantity"
                              >
                                <Plus size={16} />
                              </button>
                            </div>

                            {/* Separate ADD Button */}
                            <button
                              onClick={() =>
                                addToCart(item, restaurant.id)
                              }
                              className="flex items-center justify-center rounded-lg border border-green-600 px-3 py-2 font-semibold text-green-700 transition hover:bg-green-600 hover:text-white"
                            >
                              ADD
                            </button>

                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Switch Restaurant Modal */}
        <SwitchRestaurantModal
          open={pendingItem !== null && pendingRestaurantId !== null}
          onConfirm={confirmRestaurantSwitch}
          onCancel={cancelRestaurantSwitch}
        />
      </div>
    </>
  );
}

export default RestaurantMenu;