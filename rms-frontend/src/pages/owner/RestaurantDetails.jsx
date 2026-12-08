import {
    ArrowLeft,
    Edit3,
    MapPin,
    Phone,
    Hash,
    CheckCircle2,
    Clock3,
    Store,
    CalendarDays,
    Users,Utensils,
    Building2,User,
    Book
} from "lucide-react";

import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import {
    getRestaurantById
} from "../../services/restaurantService";

import {
    getMenuItems
} from "../../services/menuService";


function RestaurantDetails() {

    const { restaurantId } = useParams();
    const navigate = useNavigate();

    const [restaurant, setRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [menuItems, setMenuItems] = useState([]);
const [menuLoading, setMenuLoading] = useState(true);
const [menuError, setMenuError] = useState("");


    useEffect(() => {
        loadRestaurant();
    }, [restaurantId]);

    useEffect(() => {
    const fetchMenuItems = async () => {
        try {
            setMenuLoading(true);
            setMenuError("");

            const response = await getMenuItems(restaurantId);
            setMenuItems(response.data);
        } catch (error) {
            console.error("Unable to load menu items:", error);
            setMenuError(
                error.response?.data?.message ||
                "Unable to load menu items."
            );
        } finally {
            setMenuLoading(false);
        }
    };

    if (restaurantId) {
        fetchMenuItems();
    }
}, [restaurantId]);

    const loadRestaurant = async () => {

        try {

            setLoading(true);
            setError("");

            const data = await getRestaurantById(restaurantId);

            console.log("Restaurant details:", data);

            setRestaurant(data);

        } catch (error) {

            console.error(
                "Unable to load restaurant:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Unable to load restaurant details."
            );

        } finally {

            setLoading(false);

        }
    };


    if (loading) {

        return (
            <div className="min-h-full bg-[#f8f8f6] p-6 lg:p-8">

                <div className="mx-auto max-w-6xl">

                    <div className="animate-pulse space-y-6">

                        <div className="h-6 w-40 rounded bg-slate-200" />

                        <div className="h-80 rounded-3xl bg-slate-200" />

                        <div className="grid gap-5 lg:grid-cols-3">

                            <div className="h-32 rounded-2xl bg-slate-200" />
                            <div className="h-32 rounded-2xl bg-slate-200" />
                            <div className="h-32 rounded-2xl bg-slate-200" />

                        </div>

                    </div>

                </div>

            </div>
        );
    }


    if (error) {

        return (

            <div className="min-h-full bg-[#f8f8f6] p-6 lg:p-8">

                <div className="mx-auto max-w-6xl">

                    <Link
                        to="/owner/restaurants"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-orange-500"
                    >
                        <ArrowLeft size={17} />
                        Back to Restaurants
                    </Link>


                    <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6">

                        <p className="font-semibold text-red-700">
                            {error}
                        </p>

                    </div>

                </div>

            </div>
        );
    }


    if (!restaurant) {
        return null;
    }


    const approved = restaurant.approved;


    /*
     * Backend stores image like:
     *
     * /uploads/restaurants/68dee839-....jpg
     *
     * So frontend converts it to:
     *
     * http://localhost:8080/uploads/restaurants/....
     */

    const imageUrl = restaurant.image
        ? restaurant.image.startsWith("http")
            ? restaurant.image
            : `http://localhost:8080${restaurant.image}`
        : null;


    /*
     * Open days
     *
     * Expected example:
     *
     * ["Monday", "Tuesday", "Wednesday"]
     *
     * This also handles a string just in case backend returns:
     *
     * "Monday,Tuesday,Wednesday"
     */

    const openDays = Array.isArray(restaurant.openDays)
        ? restaurant.openDays
        : restaurant.openDays
            ? restaurant.openDays.split(",").map(day => day.trim())
            : [];


    return (

        <div className="min-h-full bg-[#f8f8f6] p-4 sm:p-6 lg:p-8">

            <div className="mx-auto max-w-6xl">


                {/* Back */}

                <div className="mb-6">

                    <Link
                        to="/owner/restaurants"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-500"
                    >
                        <ArrowLeft size={17} />
                        Back to Restaurants
                    </Link>

                </div>


                {/* =====================================================
                    RESTAURANT HERO
                ====================================================== */}

                <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">

                    <div className="relative h-72 sm:h-96">


                        {/* Restaurant Image */}

                        {imageUrl ? (

                            <img
                                src={imageUrl}
                                alt={restaurant.restaurantName}
                                className="absolute inset-0 h-full w-full object-cover"
                                onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                }}
                            />

                        ) : (

                            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-orange-100 via-amber-50 to-slate-100">

                                <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white shadow-sm">

                                    <Store
                                        size={45}
                                        className="text-orange-500"
                                    />

                                </div>

                            </div>

                        )}


                        {/* Dark overlay */}

                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />


                        {/* Status */}

                        <div className="absolute right-5 top-5">

                            <span
                                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${
                                    approved
                                        ? "bg-emerald-500 text-white"
                                        : "bg-amber-500 text-white"
                                }`}
                            >

                                <span className="h-2 w-2 rounded-full bg-white" />

                                {approved
                                    ? "Approved"
                                    : "Pending Approval"}

                            </span>

                        </div>


                        {/* Restaurant title */}

                        <div className="absolute bottom-6 left-6 right-6 sm:left-8 sm:right-8">

                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-orange-200">
                                Restaurant
                            </p>


                            <h1 className="text-3xl font-black text-white sm:text-4xl">
                                {restaurant.restaurantName}
                            </h1>


                            <div className="mt-2 flex items-center gap-2 text-sm text-white/90">

                                <MapPin size={16} />

                                <span>
                                    {restaurant.city}, {restaurant.state}
                                </span>

                            </div>

                        </div>

                    </div>


                    {/* Hero footer */}

                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

                        <div>

                            <p className="text-sm font-semibold text-slate-900">
                                Restaurant Overview
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Manage your restaurant information
                            </p>

                        </div>


                        <button
                            onClick={() =>
                                navigate(
                                    `/owner/restaurants/${restaurant.id}/edit`
                                )
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                        >

                            <Edit3 size={17} />

                            Edit Restaurant

                        </button>

                    </div>

                </section>


                {/* =====================================================
                    BASIC INFORMATION
                ====================================================== */}

                 {/* Restaurant Information Header */}
<section className="mt-8">
  <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">

    {/* Left: Heading */}
    <div>
      <h2 className="text-xl font-black text-slate-900">
        Restaurant Information
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Basic information about your restaurant.
      </p>
    </div>

    {/* Right: Action Buttons */}
    <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
      <button
        type="button"
        onClick={() =>
          navigate(`/owner/restaurants/${restaurant.id}/employees/add`)
        }
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <Users size={17} />
        Add Employee
      </button>

      <Link
  to={`/owner/restaurants/${restaurantId}/menu`}
  className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600"
>
  <Utensils size={18} />
  Add Menu
</Link>
    </div>

  </div>

  {/* Restaurant information cards */}
  <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {/* Keep your existing InfoCard components here */}
  </div>

                    


                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">


                        <InfoCard
                            icon={<Store size={19} />}
                            label="Restaurant Name"
                            value={restaurant.restaurantName}
                        />


                        <InfoCard
                            icon={<Phone size={19} />}
                            label="Phone Number"
                            value={restaurant.phone}
                        />


                        <InfoCard
                            icon={<MapPin size={19} />}
                            label="City"
                            value={restaurant.city}
                        />


                        <InfoCard
                            icon={<Building2 size={19} />}
                            label="State"
                            value={restaurant.state}
                        />


                        <InfoCard
                            icon={<Hash size={19} />}
                            label="Pincode"
                            value={restaurant.pincode}
                        />


                        <InfoCard
                            icon={
                                approved
                                    ? <CheckCircle2 size={19} />
                                    : <Clock3 size={19} />
                            }
                            label="Approval Status"
                            value={
                                approved
                                    ? "Approved"
                                    : "Pending Approval"
                            }
                        />


                        {/* <InfoCard
                            icon={<Globe size={19} />}
                            label="Country"
                            value={restaurant.country}
                        /> */}

                    </div>

                </section>

                {/* <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
  <div className="mb-6 flex items-center justify-between">
    <div>
      <h2 className="text-xl font-semibold text-gray-900">
        Menu Items
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        Manage the dishes offered by your restaurant.
      </p>
    </div>

    <Link
      to={`/owner/restaurants/${restaurantId}/add-menu`}
      className="rounded-lg bg-orange-500 px-4 py-2
                 text-sm font-medium text-white hover:bg-orange-600"
    >
      + Add Menu Item
    </Link>
  </div>

  {menuLoading ? (
    <p className="text-gray-500">Loading menu items...</p>
  ) : menuError ? (
    <p className="text-red-600">{menuError}</p>
  ) : menuItems.length === 0 ? (
    <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
      <h3 className="font-medium text-gray-800">
        No menu items yet
      </h3>
      <p className="mt-2 text-sm text-gray-500">
        Add your first dish to get started.
      </p>
    </div>
  ) : (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {menuItems.map((item) => (
        <div
          key={item.id}
          className="rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold text-gray-900">
              {item.menuName}
            </h3>

            <span
              className={`shrink-0 rounded-full px-2 py-1 text-xs ${
                item.foodType === "NON_VEG"
                  ? "bg-red-50 text-red-700"
                  : "bg-green-50 text-green-700"
              }`}
            >
              {item.foodType || item.category || "Menu item"}
            </span>
          </div>

          {item.description && (
            <p className="mt-2 text-sm text-gray-500">
              {item.description}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between">
            <span className="font-semibold text-gray-900">
              ₹{Number(item.price).toFixed(2)}
            </span>

            <span
              className={`text-xs ${
                item.available
                  ? "text-green-600"
                  : "text-gray-500"
              }`}
            >
              {item.available ? "Available" : "Unavailable"}
            </span>
          </div>
        </div>
      ))}
    </div>
  )}
</section> */}



                <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

                    <div className="flex items-start gap-4">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">

                            <MapPin size={20} />

                        </div>


                        <div className="min-w-0">

                            <h3 className="font-bold text-slate-900">
                                Restaurant Address
                            </h3>


                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                {restaurant.address || "Address not available"}
                            </p>


                            <p className="mt-1 text-sm text-slate-500">

                                {restaurant.city},{" "}
                                {restaurant.state}{" "}

                                {restaurant.pincode &&
                                    `- ${restaurant.pincode}`}

                            </p>


                            {restaurant.country && (

                                <p className="mt-1 text-sm text-slate-500">
                                    {restaurant.country}
                                </p>

                            )}

                        </div>

                    </div>

                </section>

                
{/* MENU ITEMS */}
<section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h2 className="text-xl font-black text-slate-900">
                Menu Items
            </h2>
            <p className="mt-1 text-sm text-slate-500">
                Manage dishes offered by your restaurant.
            </p>
        </div>

        {/* <Link
            to={`/owner/restaurants/${restaurantId}/add-menu`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
        >
            <Utensils size={18} />
            Add Menu
        </Link>
    </div>

    {menuLoading ? (
        <p className="py-8 text-center text-sm text-slate-500">
            Loading menu items...
        </p>
    ) : menuError ? (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {menuError}
        </p>
    ) : menuItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
            <Utensils
                size={32}
                className="mx-auto text-slate-400"
            />
            <h3 className="mt-3 font-semibold text-slate-800">
                No menu items yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
                Add your first dish to display it here.
            </p>
        </div>
    ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {menuItems.map((item) => {
                const imageUrl = item.image
                    ? item.image.startsWith("http")
                        ? item.image
                        : `http://localhost:8080${item.image}`
                    : null;

                const isNonVeg = item.foodType === "NON_VEG";
                const isEgg = item.foodType === "EGG";

                return (
                    <article
                        key={item.id}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-md"
                    >
                        {imageUrl ? (
                            <img
                                src={imageUrl}
                                alt={item.menuName}
                                className="h-44 w-full object-cover"
                                onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                }}
                            />
                        ) : (
                            <div className="flex h-44 items-center justify-center bg-orange-50">
                                <Utensils
                                    size={38}
                                    className="text-orange-400"
                                />
                            </div>
                        )}

                        <div className="p-4">
                            <div className="flex items-start justify-between gap-3">
                                <h3 className="font-bold text-slate-900">
                                    {item.menuName}
                                </h3>

                                <span
                                    className={`shrink-0 rounded-md border-2 p-1 ${
                                        isNonVeg
                                            ? "border-red-600"
                                            : isEgg
                                                ? "border-amber-500"
                                                : "border-green-600"
                                    }`}
                                    title={item.foodType || "Food type"}
                                >
                                    <span
                                        className={`block h-2.5 w-2.5 rounded-full ${
                                            isNonVeg
                                                ? "bg-red-600"
                                                : isEgg
                                                    ? "bg-amber-500"
                                                    : "bg-green-600"
                                        }`}
                                    />
                                </span>
                            </div>

                            <p className="mt-2 text-sm text-slate-500">
                                {item.category || "Uncategorized"}
                            </p>

                            {item.description && (
                                <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                                    {item.description}
                                </p>
                            )}

                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                                <span className="text-lg font-bold text-slate-900">
                                    ₹{Number(item.price).toFixed(2)}
                                </span>

                                <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                        item.available
                                            ? "bg-green-50 text-green-700"
                                            : "bg-slate-100 text-slate-500"
                                    }`}
                                >
                                    {item.available
                                        ? "Available"
                                        : "Unavailable"}
                                </span>
                            </div>
                        </div>
                    </article>
                );
            })} */}
            <Link
      to={`/owner/restaurants/${restaurantId}/manage-menu`}
      className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
    >
      <Utensils size={16} />
      Manage Menu
    </Link>
  </div>

  {/* Existing menu item cards */}
  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {menuItems.map((item) => (
      <div
        key={item.id}
        className="overflow-hidden rounded-xl border border-gray-200 bg-white"
      >
        {item.image ? (
          <img
            src={
              item.image.startsWith("http")
                ? item.image
                : `http://localhost:8080${item.image}`
            }
            alt={item.menuName}
            className="h-40 w-full object-cover"
          />
        ) : (
          <div className="flex h-40 items-center justify-center bg-gray-100">
            <Utensils size={32} className="text-gray-400" />
          </div>
        )}

        <div className="p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-gray-900">
              {item.menuName}
            </h3>

            {/* <span
              className={`h-5 w-5 rounded-md border-2 ${
                item.available
                  ? "border-green-500"
                  : "border-gray-400"
              }`}
              title={item.available ? "Available" : "Unavailable"}
            /> */}
          </div>

          <p className="mt-2 text-sm text-gray-500">
            {item.category || "Uncategorized"}
          </p>

          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
            <span className="font-bold text-gray-900">
              ₹{Number(item.price || 0).toFixed(2)}
            </span>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                item.available
                  ? "bg-green-50 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {item.available ? "Available" : "Unavailable"}
            </span>
          </div>
        </div>
      </div>
    ))}
        </div>
    {/* )} */}
</section>

<section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h2 className="text-xl font-black text-slate-900">
                Employees 
            </h2>
            <p className="mt-1 text-sm text-slate-500">
                Manage employees working at your restaurant.
            </p>
        </div>

            <Link
      to={`/owner/restaurants/${restaurantId}/employees`}
      className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
    >
      <User size={16} />
      Manage Employees
    </Link>
  </div>


</section>




                {/* =====================================================
                    RESTAURANT HOURS
                ====================================================== */}

                <section className="mt-8">

                    <div className="mb-4">

                        <h2 className="text-xl font-black text-slate-900">
                            Restaurant Hours
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Opening hours and days of operation.
                        </p>

                    </div>


                    <div className="grid gap-4 lg:grid-cols-3">


                        {/* Opening Time */}

                        <InfoCard
                            icon={<Clock3 size={19} />}
                            label="Opening Time"
                            value={restaurant.openingTime}
                        />


                        {/* Closing Time */}

                        <InfoCard
                            icon={<Clock3 size={19} />}
                            label="Closing Time"
                            value={restaurant.closingTime}
                        />


                        {/* Open Days */}

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                            <div className="flex items-start gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">

                                    <CalendarDays size={19} />

                                </div>


                                <div className="min-w-0">

                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        Open Days
                                    </p>


                                    {openDays.length > 0 ? (

                                        <div className="mt-2 flex flex-wrap gap-2">

                                            {openDays.map((day) => (

                                                <span
                                                    key={day}
                                                    className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600"
                                                >
                                                    {day}
                                                </span>

                                            ))}

                                        </div>

                                    ) : (

                                        <p className="mt-2 text-sm font-bold text-slate-900">
                                            Not available
                                        </p>

                                    )}

                                </div>

                            </div>

                        </div>

                    </div>

                </section>




            </div>

        </div>
    );
}


/* =====================================================
   INFORMATION CARD
===================================================== */

function InfoCard({
    icon,
    label,
    value
}) {

    return (

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">

                    {icon}

                </div>


                <div className="min-w-0">

                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {label}
                    </p>


                    <p className="mt-1 truncate text-sm font-bold text-slate-900">
                        {value || "Not available"}
                    </p>

                </div>

            </div>

        </div>

    );
}


export default RestaurantDetails;