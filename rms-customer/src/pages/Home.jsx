
import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Navbar from "../components/Navbar";


import {
    Search,
    MapPin,
    ShoppingCart,
    UserRound,
    ChevronDown,
    ArrowRight,
    Menu,
    X,
    Utensils,
    Bike,
    Clock,
    RefreshCw,
    Store,
} from "lucide-react";

import { getCustomerRestaurants } from "../services/restaurantService";
import { useLocationContext } from "../context/LocationContext";
import LocationModal from "../components/LocationModal";

const BACKEND_URL = "http://localhost:8080";

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300";

const categories = [
    {
        name: "Biryani",
        image: "https://images.unsplash.com/photo-1697155406055-2db32d47ca07?w=300",
    },
    {
        name: "Pizza",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300",
    },
    {
        name: "Burgers",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300",
    },
    {
        name: "North Indian",
        image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300",
    },
    {
        name: "Chinese",
        image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300",
    },
    {
        name: "Desserts",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300",
    },
];


// Convert backend image path into a usable image URL
const getImageUrl = (image) => {
    if (!image) {
        return DEFAULT_IMAGE;
    }

    if (
        image.startsWith("http://") ||
        image.startsWith("https://")
    ) {
        return image;
    }

    return `${BACKEND_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};


// Navbar



// Hero Section
// Hero Section
function HeroSection({ search, setSearch }) {
    const navigate = useNavigate();
    const { location } = useLocationContext();
const [showLocationModal, setShowLocationModal] = useState(false);

    return (
        <section className="relative min-h-[650px] overflow-hidden bg-slate-950">

            {/* Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                    backgroundImage:
                        "url('https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=2000&q=90')",
                }}
            />

            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/50" />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/20" />

            {/* Hero Content */}
            <div className="relative z-10 mx-auto flex min-h-[650px] max-w-7xl items-center px-5 py-20 lg:px-8">

                <div className="max-w-4xl">

                    {/* Badge */}
                    {/* <div className="inline-flex items-center gap-2 rounded-full border border-orange-300/30 bg-orange-500/20 px-4 py-2 text-sm font-semibold text-orange-300 backdrop-blur-md">
                        <Utensils size={16} />
                        Delicious food, delivered fresh
                    </div> */}

                    {/* Heading */}
                    <h1 className="mt-7 text-5xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
                        Your cravings,
                        <span className="block text-orange-500">
                            our mission.
                        </span>
                    </h1>

                    {/* Description */}
                    <p className="mt-6 max-w-2xl text-base leading-8 text-gray-200 sm:text-lg">
                        Discover amazing restaurants, explore mouth-watering dishes
                        and get your favourite food delivered right to your doorstep.
                    </p>

                    {/* Search */}
                    <div className="mt-8 flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-2xl sm:flex-row sm:items-center">

                        {/* Location */}
                        {/* <div className="flex items-center gap-3 px-3 py-2 sm:w-[220px]">
                            <MapPin className="shrink-0 text-orange-500" size={22} />

                            <div>
                                <p className="text-xs text-gray-400">
                                    Deliver to
                                </p>
                                <p className="font-medium text-gray-700">
                                    Select your location
                                </p>
                            </div>
                        </div> */}

                        <button
  onClick={() => setShowLocationModal(true)}
  className="flex items-center gap-3 px-3 py-2 text-left sm:w-[220px]"
>
  <MapPin className="shrink-0 text-orange-500" size={22} />

  <div className="min-w-0">
    <p className="text-xs text-gray-400">
      Deliver to
    </p>

    <p className="truncate font-medium text-gray-700">
      {location?.area || location?.city || "Select your location"}
    </p>
  </div>
</button>

                        {/* Divider */}
                        <div className="hidden h-12 border-l border-gray-200 sm:block" />

                        {/* Search Input */}
                        <div className="flex flex-1 items-center gap-3 px-3 py-3">
                            <Search
                                className="shrink-0 text-gray-400"
                                size={22}
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search restaurants, cuisines or dishes..."
                                className="w-full bg-transparent text-gray-700 outline-none placeholder:text-gray-400"
                            />
                        </div>

                        {/* Explore Button */}
                        <button
                            onClick={() =>
                                document.getElementById("restaurants")?.scrollIntoView({
                                    behavior: "smooth",
                                })
                            }
                            className="rounded-xl bg-orange-500 px-7 py-4 font-semibold text-white transition hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-500/20"
                        >
                            Explore <ArrowRight className="ml-2 inline" size={18} />
                        </button>

                    </div>

                    {/* Highlights */}
                    <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 text-sm text-white/90">

                        <div className="flex items-center gap-2">
                            <Clock className="text-orange-400" size={18} />
                            Quick delivery
                        </div>

                        <div className="flex items-center gap-2">
                            <Utensils className="text-orange-400" size={18} />
                            Multiple cuisines
                        </div>

                        <div className="flex items-center gap-2">
                            <Store className="text-orange-400" size={18} />
                            Local restaurants
                        </div>

                    </div>

                </div>
            </div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-white/70">
                <a
                    href="#restaurants"
                    className="flex flex-col items-center gap-2 text-xs transition hover:text-white"
                >
                    Explore more
                    <div className="h-8 w-5 rounded-full border border-white/50 p-1">
                        <div className="mx-auto h-2 w-1 rounded-full bg-white animate-bounce" />
                    </div>
                </a>
            </div>
            {showLocationModal && (
  <LocationModal
    onClose={() => setShowLocationModal(false)}
  />
)}

        </section>
    );
}


// Food Categories
function Categories() {

    return (

        <section className="max-w-7xl mx-auto px-5 lg:px-8 py-12">

            <div className="mb-7">

                <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                    What's on your mind?
                </h2>

                <p className="text-slate-500 mt-1">
                    Explore popular food categories
                </p>

            </div>


            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-5">

                {categories.map((category) => (

                    <div
                        key={category.name}
                        className="group text-center"
                    >

                        <div className="rounded-full overflow-hidden w-24 h-24 sm:w-28 sm:h-28 mx-auto border-4 border-transparent group-hover:border-orange-300 transition">

                            <img
                                src={category.image}
                                alt={category.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                            />

                        </div>

                        <p className="mt-3 font-semibold text-slate-700 text-sm sm:text-base">
                            {category.name}
                        </p>

                    </div>

                ))}

            </div>

        </section>

    );

}



function RestaurantCard({ restaurant, onExplore }) {
  const imageUrl = getImageUrl(restaurant.image);
  const rating = restaurant.rating ?? "4.3";

  return (
    <div
      onClick={() => onExplore(restaurant)}
      className="group min-w-0 cursor-pointer"
    >
      {/* Restaurant Image */}
      <div className="overflow-hidden rounded-2xl">
        <img
          src={imageUrl}
          alt={restaurant.restaurantName}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = DEFAULT_IMAGE;
          }}
          className="h-52 w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>

      {/* Restaurant Details */}
      <div className="px-2 pt-3">

        {/* Restaurant Name */}
        <h3 className="truncate text-lg font-bold text-slate-900">
          {restaurant.restaurantName}
        </h3>

        {/* Rating and Delivery Time */}
        {/* Rating and Delivery Time */}
<div className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
  <span className="flex items-center gap-1">
    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-xs text-white">
      ★
    </span>
    {rating}
  </span>

  <span>•</span>

  <span>{restaurant.deliveryTime || "30–35 mins"}</span>
</div>
        {/* <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
          {restaurant.rating != null && (
            <span className="flex items-center gap-1">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-xs text-white">
                ★
              </span>
              {restaurant.rating}
            </span>
          )} */}

          {/* {restaurant.deliveryTime && (
            <span>{restaurant.deliveryTime}</span>
          )}

          {!restaurant.rating && !restaurant.deliveryTime && (
            <span className="text-slate-500">Explore menu</span>
          )}
        </div> */}

        {/* Cuisine */}
        <p className="mt-1 truncate text-sm text-slate-500">
          {restaurant.cuisines?.length
            ? restaurant.cuisines.join(", ")
            : restaurant.city || restaurant.state || "Restaurant"}
        </p>

        {/* Location */}
        <p className="mt-1 truncate text-sm text-slate-500">
          {restaurant.address || "Location unavailable"}
        </p>
      </div>
    </div>
  );
}



// Loading State
function LoadingRestaurants() {

    return (

        <div className="text-center py-20">

            <div className="animate-spin w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full mx-auto" />

            <p className="text-slate-500 mt-5">
                Loading restaurants...
            </p>

        </div>

    );

}


// Empty State
function EmptyRestaurants({ onReset }) {

    return (

        <div className="text-center py-20">

            <Store size={50} className="mx-auto text-slate-300" />

            <h3 className="text-xl font-bold mt-4 text-slate-800">
                No restaurants found
            </h3>

            <p className="text-slate-500 mt-2">
                No approved restaurants are currently available.
            </p>

            <button
                onClick={onReset}
                className="mt-5 text-orange-600 font-semibold"
            >
                Clear Search
            </button>

        </div>

    );

}


// Main App
function Home() {

    const [restaurants, setRestaurants] = useState([]);

    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [cartCount] = useState(0);
    const navigate = useNavigate();


    // Fetch restaurants from Spring Boot
    const fetchRestaurants = async () => {

        try {

            setLoading(true);

            setError("");

            const data = await getCustomerRestaurants();

            setRestaurants(Array.isArray(data) ? data : []);

        } catch (err) {

            console.error("Restaurant fetching error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load restaurants. Please check your backend connection."
            );

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        fetchRestaurants();

    }, []);


    // Search restaurants
    const filteredRestaurants = useMemo(() => {

        const searchText = search.trim().toLowerCase();

        if (!searchText) {
            return restaurants;
        }

        return restaurants.filter((restaurant) => {

            return (

                restaurant.restaurantName
                    ?.toLowerCase()
                    .includes(searchText) ||

                restaurant.city
                    ?.toLowerCase()
                    .includes(searchText) ||

                restaurant.state
                    ?.toLowerCase()
                    .includes(searchText) ||

                restaurant.address
                    ?.toLowerCase()
                    .includes(searchText)

            );

        });

    }, [restaurants, search]);


    // Restaurant selection
    const handleExplore = (restaurant) => {

        navigate(`/restaurant/${restaurant.id}`);

    };


    return (

        <>

            <Navbar
                cartCount={cartCount}
                search={search}
                setSearch={setSearch}
            />


            <HeroSection search={search}
    setSearch={setSearch} />


            <Categories />


            {/* Restaurant Section */}
            <section
                id="restaurants"
                className="max-w-7xl mx-auto px-5 lg:px-8 py-10"
            >

                <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-5 mb-8">

                    <div>

                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                            Popular Restaurants
                        </h2>

                        <p className="text-slate-500 mt-2">
                            Discover restaurants available in Feasthub.
                        </p>

                    </div>


                    {/* Desktop Search */}
                    {/* <div className="relative w-full md:w-80">

                        <Search
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            size={19}
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search restaurants..."
                            className="w-full border border-slate-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-orange-500"
                        />

                    </div> */}

                </div>


                {/* Loading */}
                {loading && <LoadingRestaurants />}


                {/* Error */}
                {!loading && error && (

                    <div className="text-center py-16">

                        <p className="text-red-500">
                            {error}
                        </p>

                        <button
                            onClick={fetchRestaurants}
                            className="mt-5 bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-xl inline-flex items-center gap-2"
                        >

                            <RefreshCw size={17} />

                            Try Again

                        </button>

                    </div>

                )}


                {/* Restaurants */}
                {!loading && !error && filteredRestaurants.length > 0 && (

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">

                        {filteredRestaurants.map((restaurant) => (

                            <RestaurantCard
                                key={restaurant.id}
                                restaurant={restaurant}
                                onExplore={handleExplore}
                            />

                        ))}

                    </div>

                )}


                {/* Empty State */}
                {!loading && !error && filteredRestaurants.length === 0 && (

                    <EmptyRestaurants
                        onReset={() => setSearch("")}
                    />

                )}

            </section>


            {/* Promotional Section */}
            <section className="bg-orange-50 mt-12">

                <div className="max-w-7xl mx-auto px-5 lg:px-8 py-12 flex flex-col md:flex-row justify-between items-center gap-5">

                    <div>

                        <h2 className="text-2xl font-bold text-slate-900">
                            Good food brings happiness!
                        </h2>

                        <p className="text-slate-600 mt-2">
                            Discover your favourite restaurants with Feasthub.
                        </p>

                    </div>

                    <a
                        href="#restaurants"
                        className="bg-orange-500 text-white px-7 py-3 rounded-xl font-semibold hover:bg-orange-600"
                    >
                        Explore Restaurants
                    </a>

                </div>

            </section>


            {/* Footer */}
            <footer className="bg-slate-950 text-white">

                <div className="max-w-7xl mx-auto px-5 lg:px-8 py-12">

                    <div className="flex flex-col md:flex-row justify-between gap-8">

                        <div>

                            <h2 className="text-2xl font-extrabold">
                                Feast<span className="text-orange-500">hub</span>
                            </h2>

                            <p className="text-slate-400 mt-3 max-w-sm text-sm">
                                Discover great restaurants and enjoy delicious food delivered right to your doorstep.
                            </p>

                        </div>


                        <div>

                            <h3 className="font-bold mb-3">
                                Explore
                            </h3>

                            <p className="text-slate-400 text-sm mb-2">
                                Restaurants
                            </p>

                            <p className="text-slate-400 text-sm mb-2">
                                About Us
                            </p>

                            <p className="text-slate-400 text-sm">
                                Contact
                            </p>

                        </div>


                        <div>

                            <h3 className="font-bold mb-3">
                                Customer Support
                            </h3>

                            <p className="text-slate-400 text-sm mb-2">
                                Help & Support
                            </p>

                            <p className="text-slate-400 text-sm">
                                Terms & Conditions
                            </p>

                        </div>

                    </div>


                    <div className="border-t border-slate-800 mt-10 pt-6 text-center text-slate-500 text-sm">

                        © 2026 Feasthub. All rights reserved.

                    </div>

                </div>

            </footer>

        </>

    );

}

export default Home;
