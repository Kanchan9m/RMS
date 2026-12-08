
import {
    Plus,
    Search,
    MapPin,
    Store,
    Phone,
    ArrowRight,
    RefreshCw,
    Utensils,
    CheckCircle2,
    Clock3
} from "lucide-react";

import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import Toast from "../../components/Toast";

import {
    getOwnerRestaurants,
    getOwnerSubscription
} from "../../services/restaurantService";


function Restaurants() {

    const [restaurants, setRestaurants] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [subscription, setSubscription] = useState(null);
    const [subscriptionLoading, setSubscriptionLoading] = useState(true);

    const navigate = useNavigate();
    const location = useLocation();

    const [successMessage, setSuccessMessage] = useState(
        location.state?.successMessage || ""
    );

    // Load restaurants and subscription
    useEffect(() => {
        loadRestaurants();
        loadSubscription();
    }, []);

    // Clear navigation state after displaying success message
    useEffect(() => {
        if (location.state?.successMessage) {
            navigate(location.pathname, {
                replace: true,
                state: null
            });
        }
    }, [location, navigate]);

    // Fetch owner restaurants
    const loadRestaurants = async () => {

        try {

            setLoading(true);
            setError("");

            const data = await getOwnerRestaurants();

            console.log("Owner restaurants:", data);

            setRestaurants(Array.isArray(data) ? data : []);

        } catch (error) {

            console.error("Unable to load restaurants:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load restaurants."
            );

        } finally {

            setLoading(false);

        }
    };

    // Fetch subscription details
    const loadSubscription = async () => {

        try {

            setSubscriptionLoading(true);

            const data = await getOwnerSubscription();

            console.log("Owner subscription:", data);

            setSubscription(data);

        } catch (error) {

            console.error(
                "Unable to load subscription:",
                error
            );

        } finally {

            setSubscriptionLoading(false);

        }
    };

    // Search restaurants by name, city or state
    const filteredRestaurants = useMemo(() => {

        const searchValue = search.toLowerCase().trim();

        return restaurants.filter(restaurant => {

            const name =
                restaurant.restaurantName?.toLowerCase() || "";

            const city =
                restaurant.city?.toLowerCase() || "";

            const state =
                restaurant.state?.toLowerCase() || "";

            return (
                name.includes(searchValue) ||
                city.includes(searchValue) ||
                state.includes(searchValue)
            );

        });

    }, [restaurants, search]);

    // Add restaurant based on subscription limit
    const handleAddRestaurant = () => {

        if (subscriptionLoading) {
            return;
        }

        const isFreePlan =
            subscription?.planName?.toUpperCase() === "FREE";

        const restaurantLimit =
            subscription?.restaurantLimit ?? 3;

        if (
            isFreePlan &&
            restaurants.length >= restaurantLimit
        ) {

            navigate("/owner/pricing");

            return;
        }

        navigate("/owner/restaurants/add");
    };

    // Restaurant approval counts
    const approvedCount =
        restaurants.filter(
            restaurant => restaurant.approved
        ).length;

    const pendingCount =
        restaurants.length - approvedCount;


    return (

        <div className="mx-auto max-w-[1500px] space-y-7">

            <Toast
                message={successMessage}
                onClose={() => setSuccessMessage("")}
            />

            {/* PAGE HEADER */}

            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                <div>

                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-orange-500">

                        <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />

                        RESTAURANT MANAGEMENT

                    </div>

                    <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                        Your Restaurants
                    </h1>
                    
                </div>

                <button
                    type="button"
                    onClick={handleAddRestaurant}
                    disabled={subscriptionLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Plus size={18} />

                    {subscriptionLoading
                        ? "Checking plan..."
                        : "Add Restaurant"
                    }

                </button>

            </div>


            {/* SUMMARY CARDS */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <SummaryCard
                    icon={<Store size={20} />}
                    title="Total Restaurants"
                    value={restaurants.length}
                    description="Registered restaurants"
                    iconClass="bg-orange-50 text-orange-600"
                />

                <SummaryCard
                    icon={<CheckCircle2 size={20} />}
                    title="Approved"
                    value={approvedCount}
                    description="Ready to operate"
                    iconClass="bg-emerald-50 text-emerald-600"
                />

                <SummaryCard
                    icon={<Clock3 size={20} />}
                    title="Pending"
                    value={pendingCount}
                    description="Awaiting approval"
                    iconClass="bg-amber-50 text-amber-600"
                />

            </div>


            {/* SEARCH */}

            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">

                <div className="flex flex-col gap-3 sm:flex-row">

                    <div className="relative flex-1">

                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            placeholder="Search by restaurant, city or state..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                        />

                    </div>

                    <button
                        onClick={loadRestaurants}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >

                        <RefreshCw
                            size={17}
                            className={
                                loading ? "animate-spin" : ""
                            }
                        />

                        Refresh

                    </button>

                </div>

            </div>


            {/* LOADING */}

            {loading && (

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

                    {[1, 2, 3].map(item => (

                        <div
                            key={item}
                            className="overflow-hidden rounded-3xl border border-slate-200 bg-white"
                        >

                            <div className="h-44 animate-pulse bg-slate-100" />

                            <div className="space-y-3 p-5">

                                <div className="h-5 w-2/3 animate-pulse rounded bg-slate-100" />

                                <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />

                                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />

                            </div>

                        </div>

                    ))}

                </div>

            )}


            {/* ERROR */}

            {!loading && error && (

                <div className="rounded-2xl border border-red-100 bg-red-50 p-6">

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                        <div>

                            <h3 className="font-bold text-red-800">
                                Something went wrong
                            </h3>

                            <p className="mt-1 text-sm text-red-600">
                                {error}
                            </p>

                        </div>

                        <button
                            onClick={loadRestaurants}
                            className="rounded-xl bg-red-100 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-200"
                        >
                            Try Again
                        </button>

                    </div>

                </div>

            )}


            {/* EMPTY STATE */}

            {!loading &&
                !error &&
                filteredRestaurants.length === 0 && (

                    <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-50 text-orange-500">

                            {search ? (
                                <Search size={34} />
                            ) : (
                                <Utensils size={34} />
                            )}

                        </div>

                        <h2 className="mt-5 text-lg font-black text-slate-900">

                            {search
                                ? "No restaurants found"
                                : "No restaurants yet"
                            }

                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">

                            {search
                                ? "Try searching with a different restaurant name, city, or state."
                                : "Add your first restaurant to start managing your business through FeastHub."
                            }

                        </p>

                        {!search && (

                            <Link
                                to="/owner/restaurants/add"
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                            >
                                <Plus size={17} />
                                Add Your First Restaurant
                            </Link>

                        )}

                    </div>

                )}


            {/* RESTAURANT CARDS */}

            {!loading &&
                !error &&
                filteredRestaurants.length > 0 && (

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

                        {filteredRestaurants.map(restaurant => (

                            <RestaurantCard
                                key={restaurant.id}
                                restaurant={restaurant}
                            />

                        ))}

                    </div>

                )}

        </div>
    );
}


/* ============================================================
   SUMMARY CARD
============================================================ */

function SummaryCard({
    icon,
    title,
    value,
    description,
    iconClass
}) {

    return (

        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">

            <div className="flex items-center gap-4">

                <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
                >
                    {icon}
                </div>

                <div>

                    <p className="text-xs font-semibold text-slate-400">
                        {title}
                    </p>

                    <p className="mt-1 text-2xl font-black text-slate-900">
                        {value}
                    </p>

                    <p className="mt-0.5 text-[10px] text-slate-400">
                        {description}
                    </p>

                </div>

            </div>

        </div>

    );
}


/* ============================================================
   RESTAURANT CARD
============================================================ */

function RestaurantCard({ restaurant }) {

    const approved = restaurant.approved;

    // Handle both external URLs and locally uploaded images
    const imageUrl = restaurant.image
        ? restaurant.image.startsWith("http")
            ? restaurant.image
            : `http://localhost:8080${restaurant.image}`
        : null;

    return (

        <div className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl">

            {/* IMAGE / COVER */}

            <div className="relative h-44 overflow-hidden bg-slate-200">

                {imageUrl ? (

                    <img
                        src={imageUrl}
                        alt={restaurant.restaurantName}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        onError={(e) => {
                            console.error(
                                "Restaurant image failed:",
                                imageUrl
                            );

                            e.currentTarget.style.display = "none";
                        }}
                    />

                ) : (

                    <div className="flex h-full items-center justify-center bg-orange-50">
                        <Store
                            size={42}
                            className="text-orange-400"
                        />
                    </div>

                )}

                {/* APPROVAL STATUS */}

                <div className="absolute right-4 top-4">

                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold backdrop-blur-md ${
                            approved
                                ? "border-emerald-300/20 bg-emerald-400/15 text-emerald-200"
                                : "border-amber-300/20 bg-amber-400/15 text-amber-200"
                        }`}
                    >

                        <span
                            className={`h-1.5 w-1.5 rounded-full ${
                                approved
                                    ? "bg-emerald-400"
                                    : "bg-amber-400"
                            }`}
                        />

                        {approved ? "Approved" : "Pending"}

                    </span>

                </div>

            </div>


            {/* CARD CONTENT */}

            <div className="p-5">

                <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0">

                        <h2 className="truncate text-lg font-black text-slate-900">
                            {restaurant.restaurantName}
                        </h2>

                        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">

                            <MapPin
                                size={14}
                                className="shrink-0 text-orange-500"
                            />

                            <span className="truncate">
                                {restaurant.city},{" "}
                                {restaurant.state}
                            </span>

                        </div>

                    </div>

                </div>


                {/* DETAILS */}

                <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">

                    <div className="flex items-center gap-2 text-xs text-slate-500">

                        <Phone
                            size={14}
                            className="text-slate-400"
                        />

                        <span className="truncate">
                            {restaurant.phone || "Phone not available"}
                        </span>

                    </div>

                </div>


                {/* FOOTER */}

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Restaurant
                    </span>

                    <Link
                        to={`/owner/restaurants/${restaurant.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-orange-600 transition hover:bg-orange-50"
                    >
                        Manage
                        <ArrowRight size={14} />
                    </Link>

                </div>

            </div>

        </div>

    );
}


export default Restaurants;
