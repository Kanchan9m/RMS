import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getOwnerRestaurants,
  getOwnerSubscription,
} from "../../services/restaurantService";
import { useAuth } from "../../context/AuthContext";

function OwnerDashboard() {
  const navigate = useNavigate();

  const [restaurants, setRestaurants] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [restaurantResult, subscriptionResult] =
        await Promise.allSettled([
          getOwnerRestaurants(),
          getOwnerSubscription(),
        ]);

      // Restaurants
      if (restaurantResult.status === "fulfilled") {
        const data = restaurantResult.value;

        if (Array.isArray(data)) {
          setRestaurants(data);
        } else if (Array.isArray(data?.content)) {
          setRestaurants(data.content);
        } else {
          setRestaurants([]);
        }
      } else {
        console.error(
          "Failed to load restaurants:",
          restaurantResult.reason
        );
      }

      // Subscription
      if (subscriptionResult.status === "fulfilled") {
        setSubscription(subscriptionResult.value);
      } else {
        console.error(
          "Failed to load subscription:",
          subscriptionResult.reason
        );
      }
    } catch (err) {
      console.error("Dashboard loading failed:", err);
      setError("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // --------------------------------------------------
  // Restaurant statistics
  // --------------------------------------------------

  const totalRestaurants = restaurants.length;

  const approvedRestaurants = useMemo(() => {
    return restaurants.filter((restaurant) => {
      const status =
        restaurant?.status ||
        restaurant?.approvalStatus ||
        "";

      return String(status).toLowerCase() === "approved";
    }).length;
  }, [restaurants]);

  const pendingRestaurants = useMemo(() => {
    return restaurants.filter((restaurant) => {
      const status =
        restaurant?.status ||
        restaurant?.approvalStatus ||
        "";

      return String(status).toLowerCase() === "pending";
    }).length;
  }, [restaurants]);

  // --------------------------------------------------
  // Helpers
  // --------------------------------------------------

  const getRestaurantName = (restaurant) => {
    return (
      restaurant?.name ||
      restaurant?.restaurantName ||
      restaurant?.restaurant_name ||
      "Unnamed Restaurant"
    );
  };

  const getRestaurantLocation = (restaurant) => {
    return (
      restaurant?.city ||
      restaurant?.location ||
      restaurant?.address ||
      "Location not available"
    );
  };

  const getRestaurantStatus = (restaurant) => {
    return (
      restaurant?.status ||
      restaurant?.approvalStatus ||
      "Pending"
    );
  };

  const getStatusStyles = (status) => {
    const normalized = String(status).toLowerCase();

    if (
      normalized === "approved" ||
      normalized === "active"
    ) {
      return "bg-emerald-50 text-emerald-700 border-emerald-100";
    }

    if (
      normalized === "rejected" ||
      normalized === "cancelled"
    ) {
      return "bg-red-50 text-red-700 border-red-100";
    }

    return "bg-amber-50 text-amber-700 border-amber-100";
  };

  const getPlanName = () => {
    if (!subscription) {
      return "Free";
    }

    return (
      subscription?.planName ||
      subscription?.plan?.name ||
      subscription?.subscriptionPlan ||
      subscription?.plan ||
      "Free"
    );
  };

  // --------------------------------------------------
  // Loading UI
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="mx-auto max-w-[1500px] space-y-7">

        {/* Hero skeleton */}
        <div className="h-64 animate-pulse rounded-[28px] bg-slate-200" />

        {/* Stats skeleton */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>

        {/* Content skeleton */}
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-7">

      {/* ------------------------------------------------
          Error
      ------------------------------------------------ */}

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            onClick={loadDashboard}
            className="rounded-lg bg-red-100 px-3 py-1.5 font-semibold hover:bg-red-200"
          >
            Retry
          </button>
        </div>
      )}

      {/* ------------------------------------------------
          Hero Section
      ------------------------------------------------ */}

      <section className="relative overflow-hidden rounded-[28px] bg-[#211b16] px-6 py-8 text-white shadow-xl shadow-slate-200/50 sm:px-8 lg:px-10 lg:py-10">

        {/* Background glow */}
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-orange-500/20 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-300/20 bg-orange-400/10 px-3 py-1.5 text-xs font-semibold text-orange-300">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
            Owner Overview
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
            Welcome back,
            <span className="block bg-gradient-to-r from-orange-300 to-amber-200 bg-clip-text text-transparent">
              {/* Restaurant Owner 👋 */}
              {user?.name || user?.username || "Owner"} 👋
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-6 text-white/50 sm:text-base">
            Manage your restaurants, track performance, and keep
            your business running smoothly from one powerful
            dashboard.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">

            <button
              onClick={() =>
                navigate("/owner/restaurants/add")
              }
              className="rounded-xl bg-gradient-to-r from-orange-400 to-amber-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-950/30 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              + Add Restaurant
            </button>

            <button
              onClick={() =>
                navigate("/owner/restaurants")
              }
              className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              View Restaurants →
            </button>

          </div>
        </div>

        {/* Decorative circle */}
        <div className="absolute bottom-[-55px] right-[-35px] hidden h-64 w-64 rounded-full border-[18px] border-white/[0.035] lg:block">
          <div className="absolute inset-8 rounded-full border border-orange-300/10" />

          <div className="absolute inset-[70px] rounded-full bg-orange-400/10 blur-xl" />
        </div>
      </section>

      {/* ------------------------------------------------
          Statistics
      ------------------------------------------------ */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Restaurants"
          value={totalRestaurants}
          subtitle="Restaurants under your account"
          icon="🏪"
          iconBg="bg-orange-50"
          iconText="text-orange-600"
        />

        <StatCard
          title="Approved"
          value={approvedRestaurants}
          subtitle="Currently approved"
          icon="✓"
          iconBg="bg-emerald-50"
          iconText="text-emerald-600"
        />

        <StatCard
          title="Pending"
          value={pendingRestaurants}
          subtitle="Awaiting approval"
          icon="◷"
          iconBg="bg-amber-50"
          iconText="text-amber-600"
        />

        <StatCard
          title="Current Plan"
          value={getPlanName()}
          subtitle="Your subscription"
          icon="✦"
          iconBg="bg-violet-50"
          iconText="text-violet-600"
        />

      </section>

      {/* ------------------------------------------------
          Restaurants + Subscription
      ------------------------------------------------ */}

      <section className="grid gap-6 xl:grid-cols-[1fr_350px]">

        {/* Restaurants */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">

          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">

            <div>
              <p className="text-lg font-black text-slate-900">
                Your Restaurants
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Manage all restaurants connected to your account
              </p>
            </div>

            <button
              onClick={() =>
                navigate("/owner/restaurants")
              }
              className="rounded-lg px-3 py-2 text-xs font-bold text-orange-600 hover:bg-orange-50"
            >
              View all →
            </button>

          </div>

          {/* Empty state */}
          {restaurants.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">

              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-50 text-4xl">
                🍽️
              </div>

              <h3 className="text-base font-bold text-slate-800">
                No restaurants yet
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-400">
                Add your first restaurant and start managing
                your business from FeastHub.
              </p>

              <button
                  onClick={() => {
                      if (restaurants.length >= 3) {
                          navigate("/owner/pricing");
                      } else {
                          navigate("/owner/restaurants/add");
                      }
                  }}
                  className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
              >
                  + Add Restaurant
              </button>

              {/* <button
                onClick={() =>
                  navigate("/owner/restaurants/add")
                }
                className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
              >
                + Add Restaurant
              </button> */}

            </div>
          ) : (

            <div className="divide-y divide-slate-100">

              {restaurants
                .slice(0, 5)
                .map((restaurant, index) => {

                  const status =
                    getRestaurantStatus(restaurant);

                  return (
                    <div
                      key={
                        restaurant?.id ||
                        restaurant?.restaurantId ||
                        index
                      }
                      className="group flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50 sm:px-6"
                    >

                      {/* Restaurant icon */}
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-100 to-amber-50 text-xl transition group-hover:scale-105">
                        🍴
                      </div>

                      {/* Details */}
                      <div className="min-w-0 flex-1">

                        <h3 className="truncate text-sm font-bold text-slate-800">
                          {getRestaurantName(restaurant)}
                        </h3>

                        <p className="mt-1 truncate text-xs text-slate-400">
                          📍 {getRestaurantLocation(restaurant)}
                        </p>

                      </div>

                      {/* Status */}
                      <span
                        className={`hidden rounded-full border px-2.5 py-1 text-[10px] font-bold capitalize sm:inline-flex ${getStatusStyles(
                          status
                        )}`}
                      >
                        {status}
                      </span>

                      {/* Arrow */}
                      {/* <button
                        onClick={() =>
                          navigate("/owner/restaurants")
                        }
                        className="rounded-lg p-2 text-slate-300 transition hover:bg-orange-50 hover:text-orange-500"
                      >
                        →
                      </button> */}
                      <Link
                    to={`/owner/restaurants/${restaurant.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-orange-600 transition hover:bg-orange-50"
                >
                  →
                  {/* <ArrowRight size={14} /> */}
                </Link>

                    </div>
                  );
                })}

            </div>
          )}

        </div>

        {/* Subscription Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 to-amber-500 p-6 text-white shadow-lg shadow-orange-200">

          <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-white/10 blur-2xl" />

          <div className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />

          <div className="relative">

            <div className="flex items-center justify-between">

              <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                Subscription
              </span>

              <span className="text-xl">
                ✦
              </span>

            </div>

            <p className="mt-7 text-xs font-medium text-white/60">
              Current plan
            </p>

            <h2 className="mt-1 text-3xl font-black">
              {getPlanName()}
            </h2>

            <p className="mt-3 text-sm leading-6 text-white/65">
              Manage your subscription and unlock more
              features for your restaurant business.
            </p>

            {/* Usage */}
            <div className="mt-6 rounded-2xl bg-black/10 px-5 py-4">
    <div className="flex justify-between items-center">
        <span className="font-semibold">
            Restaurant usage
        </span>

        <span className="font-bold">
            {restaurants.length}/{subscription?.restaurantLimit ?? 3}
        </span>
    </div>

    <p className="text-sm mt-2 opacity-80">
        {subscription?.planName?.toUpperCase() === "PREMIUM"
            ? "Premium plan allows up to 10 restaurants"
            : "Free plan allows up to 3 restaurants"}
    </p>
</div>

            <button
              onClick={() =>
                navigate("/owner/pricing")
              }
              className="mt-6 w-full rounded-xl bg-white py-3 text-sm font-bold text-orange-600 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              Manage Subscription →
            </button>

          </div>
        </div>

      </section>

      {/* ------------------------------------------------
          Quick Actions
      ------------------------------------------------ */}

      <section>

        <div className="mb-4">

          <h2 className="text-lg font-black text-slate-900">
            Quick Actions
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Frequently used owner tools
          </p>

        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <QuickAction
            icon="🏪"
            title="Add Restaurant"
            description="Register a new restaurant"
            onClick={() =>
              navigate("/owner/restaurants/add")
            }
          />

          <QuickAction
            icon="🍽️"
            title="Manage Menu"
            description="Update dishes and categories"
            onClick={() =>
              navigate("/owner/menu")
            }
          />

          <QuickAction
            icon="📦"
            title="View Orders"
            description="Track incoming orders"
            onClick={() =>
              navigate("/owner/orders")
            }
          />

          <QuickAction
            icon="📊"
            title="Analytics"
            description="See business performance"
            onClick={() =>
              navigate("/owner/analytics")
            }
          />

        </div>

      </section>

    </div>
  );
}


// ======================================================
// Stat Card
// ======================================================

function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconBg,
  iconText,
}) {
  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">

      <div className="flex items-start justify-between">

        <div>

          <p className="text-xs font-semibold text-slate-400">
            {title}
          </p>

          <p className="mt-2 max-w-[150px] truncate text-2xl font-black text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-[10px] text-slate-400">
            {subtitle}
          </p>

        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg font-bold transition group-hover:scale-110 ${iconBg} ${iconText}`}
        >
          {icon}
        </div>

      </div>

    </div>
  );
}


// ======================================================
// Quick Action
// ======================================================

function QuickAction({
  icon,
  title,
  description,
  onClick,
}) {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg"
    >

      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xl transition group-hover:scale-110 group-hover:bg-orange-100">
        {icon}
      </div>

      <div className="min-w-0">

        <h3 className="text-sm font-bold text-slate-800">
          {title}
        </h3>

        <p className="mt-1 truncate text-[11px] text-slate-400">
          {description}
        </p>

      </div>

      <span className="ml-auto text-slate-300 transition group-hover:translate-x-1 group-hover:text-orange-500">
        →
      </span>

    </button>
  );
}

export default OwnerDashboard;




// import {
//     Store,
//     CheckCircle,
//     Clock,
//     CreditCard,
//     Plus,
//     ArrowRight
// } from "lucide-react";

// import { Link, useNavigate } from "react-router-dom";
// import { useEffect, useState } from "react";

// import {
//     getOwnerRestaurants,
//     getOwnerSubscription
// } from "../../services/restaurantService";


// function OwnerDashboard() {

//     const navigate = useNavigate();

//     const [restaurants, setRestaurants] = useState([]);
//     const [subscription, setSubscription] = useState(null);

//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState("");


//     useEffect(() => {
//         loadDashboard();
//     }, []);


//     const loadDashboard = async () => {

//         try {

//             setLoading(true);
//             setError("");

//             const [
//                 restaurantsData,
//                 subscriptionData
//             ] = await Promise.all([
//                 getOwnerRestaurants(),
//                 getOwnerSubscription()
//             ]);

//             setRestaurants(restaurantsData);
//             setSubscription(subscriptionData);

//         } catch (error) {

//             console.error(
//                 "Failed to load dashboard:",
//                 error
//             );

//             setError(
//                 error.response?.data?.message ||
//                 "Unable to load dashboard data."
//             );

//         } finally {

//             setLoading(false);

//         }
//     };


//     const totalRestaurants = restaurants.length;

//     const approvedRestaurants =
//         restaurants.filter(
//             restaurant => restaurant.approved === true
//         ).length;

//     const pendingRestaurants =
//         restaurants.filter(
//             restaurant => restaurant.approved === false
//         ).length;


//     const restaurantLimitReached =
//         subscription &&
//         subscription.restaurantLimit !== -1 &&
//         subscription.restaurantCount >=
//             subscription.restaurantLimit;


//     const handleAddRestaurant = () => {

//         if (restaurantLimitReached) {

//             navigate("/owner/pricing");

//             return;
//         }

//         navigate("/owner/restaurants/add");
//     };


//     if (loading) {

//         return (
//             <div className="p-8">

//                 <h1 className="text-2xl font-bold text-gray-900">
//                     Dashboard
//                 </h1>

//                 <p className="mt-4 text-gray-500">
//                     Loading dashboard...
//                 </p>

//             </div>
//         );
//     }


//     return (

//         <div className="p-4 sm:p-6 lg:p-8">

//             {/* Header */}

//             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

//                 <div>

//                     <h1 className="text-2xl font-bold text-gray-900">
//                         Owner Dashboard
//                     </h1>

//                     <p className="text-gray-500 mt-1">
//                         Manage your restaurants and business.
//                     </p>

//                 </div>


//                 {/* Add Restaurant / Upgrade Button */}

//                 <button
//                     type="button"
//                     onClick={handleAddRestaurant}
//                     className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
//                 >

//                     <Plus size={18} />
//                     Add Restaurant

//                 </button>

//             </div>


//             {/* Error */}

//             {error && (

//                 <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
//                     {error}
//                 </div>

//             )}


//             {/* Statistics */}

//             <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

//                 <StatCard
//                     title="Total Restaurants"
//                     value={totalRestaurants}
//                     icon={<Store size={22} />}
//                 />

//                 <StatCard
//                     title="Approved"
//                     value={approvedRestaurants}
//                     icon={<CheckCircle size={22} />}
//                 />

//                 <StatCard
//                     title="Pending Approval"
//                     value={pendingRestaurants}
//                     icon={<Clock size={22} />}
//                 />

//                 <StatCard
//                     title="Current Plan"
//                     value={subscription?.planName || "-"}
//                     icon={<CreditCard size={22} />}
//                 />

//             </div>


//             {/* Subscription Usage */}

//             {subscription && (

//                 <div className="bg-white border border-gray-200 rounded-xl p-5 mb-8">

//                     <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

//                         <div>

//                             <div className="flex items-center gap-2">

//                                 <CreditCard
//                                     size={20}
//                                     className="text-blue-600"
//                                 />

//                                 <h2 className="font-semibold text-gray-900">
//                                     {subscription.planName} Plan
//                                 </h2>

//                             </div>


//                             <p className="text-sm text-gray-500 mt-1">

//                                 {subscription.restaurantLimit === -1
//                                     ? `${subscription.restaurantCount} restaurants`
//                                     : `${subscription.restaurantCount} of ${subscription.restaurantLimit} restaurants used`
//                                 }

//                             </p>

//                         </div>


//                         {subscription.restaurantLimit !== -1 && (

//                             <Link
//                                 to="/owner/pricing"
//                                 className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//                             >
//                                 Upgrade Plan
//                                 <ArrowRight size={16} />
//                             </Link>

//                         )}

//                     </div>


//                     {/* Progress bar */}

//                     {subscription.restaurantLimit !== -1 && (

//                         <div className="mt-4">

//                             <div className="flex justify-between text-xs text-gray-500 mb-2">

//                                 <span>
//                                     Restaurant Usage
//                                 </span>

//                                 <span>
//                                     {subscription.restaurantCount}/
//                                     {subscription.restaurantLimit}
//                                 </span>

//                             </div>


//                             <div className="w-full bg-gray-100 rounded-full h-2">

//                                 <div
//                                     className="bg-blue-600 h-2 rounded-full"
//                                     style={{
//                                         width: `${Math.min(
//                                             100,
//                                             (
//                                                 subscription.restaurantCount /
//                                                 subscription.restaurantLimit
//                                             ) * 100
//                                         )}%`
//                                     }}
//                                 />

//                             </div>

//                         </div>

//                     )}

//                 </div>

//             )}


//             {/* Restaurants */}

//             <div className="bg-white border border-gray-200 rounded-xl">

//                 <div className="flex items-center justify-between p-5 border-b border-gray-200">

//                     <div>

//                         <h2 className="font-semibold text-gray-900">
//                             Your Restaurants
//                         </h2>

//                         <p className="text-sm text-gray-500 mt-1">
//                             Recently added restaurants
//                         </p>

//                     </div>


//                     <Link
//                         to="/owner/restaurants"
//                         className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
//                     >
//                         View all
//                         <ArrowRight size={16} />
//                     </Link>

//                 </div>


//                 {restaurants.length === 0 ? (

//                     <div className="p-10 text-center">

//                         <Store
//                             size={40}
//                             className="mx-auto text-gray-400"
//                         />

//                         <h3 className="mt-4 font-semibold">
//                             No restaurants yet
//                         </h3>

//                         <p className="text-gray-500 mt-1">
//                             Create your first restaurant.
//                         </p>

//                     </div>

//                 ) : (

//                     <div className="divide-y divide-gray-100">

//                         {restaurants
//                             .slice(0, 5)
//                             .map(restaurant => (

//                                 <div
//                                     key={restaurant.id}
//                                     className="p-5 flex items-center justify-between"
//                                 >

//                                     <div>

//                                         <h3 className="font-medium text-gray-900">
//                                             {restaurant.restaurantName}
//                                         </h3>

//                                         <p className="text-sm text-gray-500 mt-1">
//                                             {restaurant.city},{" "}
//                                             {restaurant.state}
//                                         </p>

//                                     </div>


//                                     <span
//                                         className={`
//                                             px-3 py-1 rounded-full text-xs font-medium
//                                             ${
//                                                 restaurant.approved
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-yellow-100 text-yellow-700"
//                                             }
//                                         `}
//                                     >
//                                         {restaurant.approved
//                                             ? "Approved"
//                                             : "Pending"}
//                                     </span>

//                                 </div>

//                             ))}

//                     </div>

//                 )}

//             </div>

//         </div>
//     );
// }


// function StatCard({
//     title,
//     value,
//     icon
// }) {

//     return (

//         <div className="bg-white border border-gray-200 rounded-xl p-5">

//             <div className="flex items-center justify-between">

//                 <div>

//                     <p className="text-sm text-gray-500">
//                         {title}
//                     </p>

//                     <p className="text-2xl font-bold text-gray-900 mt-2">
//                         {value}
//                     </p>

//                 </div>


//                 <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
//                     {icon}
//                 </div>

//             </div>

//         </div>
//     );
// }


// export default OwnerDashboard;