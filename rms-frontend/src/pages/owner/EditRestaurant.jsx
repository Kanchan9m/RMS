
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Phone,
  Hash,
  Loader2,
  Clock,
  Users,
  Utensils,
  Image as ImageIcon,
  Save,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  getRestaurantById,
  updateRestaurant,
} from "../../services/restaurantService";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const API_BASE_URL = "http://localhost:8080";

function EditRestaurant() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    restaurantName: "",
    address: "",
    phone: "",
    state: "",
    city: "",
    pincode: "",
    openingTime: "",
    closingTime: "",
    openDays: [],
  });

  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

 useEffect(() => {
  const loadRestaurant = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getRestaurantById(id);

      console.log("getRestaurantById response:", response);

      // Support either an Axios response or a direct restaurant object.
      const restaurant = response?.data ?? response;

      // Handle missing or unexpected API responses.
      if (!restaurant || typeof restaurant !== "object") {
        throw new Error("Restaurant data was not returned by the API.");
      }

      let openDays = restaurant.openDays ?? [];

      // Support openDays returned as a JSON string.
      if (typeof openDays === "string") {
        try {
          openDays = JSON.parse(openDays);
        } catch {
          openDays = openDays
            .split(",")
            // .map((day) => day.trim())
            // .filter(Boolean);
        }
      }

      if (!Array.isArray(openDays)) {
        openDays = [];
      }

      openDays = openDays
  .map((day) => String(day).trim().toLowerCase())
  .map((day) => day.charAt(0).toUpperCase() + day.slice(1))
  .filter((day) => DAYS.includes(day));

      setFormData({
        restaurantName: restaurant.restaurantName ?? "",
        address: restaurant.address ?? "",
        phone: restaurant.phone ?? "",
        state: restaurant.state ?? "",
        city: restaurant.city ?? "",
        pincode: restaurant.pincode ?? "",
        openingTime: restaurant.openingTime?.slice(0, 5) ?? "",
        closingTime: restaurant.closingTime?.slice(0, 5) ?? "",
        openDays,
      });

      setCurrentImage(restaurant.image ?? "");
    } catch (err) {
      console.error("Failed to load restaurant:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load restaurant details."
      );
    } finally {
      setLoading(false);
    }
  };

  if (id) {
    loadRestaurant();
  } else {
    setError("Restaurant ID is missing.");
    setLoading(false);
  }
}, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleDayChange = (day) => {
    setFormData((previous) => {
      const selected = previous.openDays.includes(day);

      return {
        ...previous,
        openDays: selected
          ? previous.openDays.filter((item) => item !== day)
          : [...previous.openDays, day],
      };
    });
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    setError("");

    // Revoke a previous local preview to avoid leaking object URLs.
    if (currentImage.startsWith("blob:")) {
      URL.revokeObjectURL(currentImage);
    }

    setImage(file);
    setCurrentImage(URL.createObjectURL(file));
  };

  const getImageUrl = () => {
    if (!currentImage) return "";

    if (
      currentImage.startsWith("blob:") ||
      currentImage.startsWith("data:") ||
      currentImage.startsWith("http://") ||
      currentImage.startsWith("https://")
    ) {
      return currentImage;
    }

    return `${API_BASE_URL}${
      currentImage.startsWith("/") ? "" : "/"
    }${currentImage}`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.restaurantName.trim()) {
      setError("Restaurant name is required.");
      return;
    }

    if (formData.openDays.length === 0) {
      setError("Please select at least one opening day.");
      return;
    }

    if (
      formData.openingTime &&
      formData.closingTime &&
      formData.openingTime >= formData.closingTime
    ) {
      setError("Closing time must be later than opening time.");
      return;
    }

    try {
      setSaving(true);

      const restaurantPayload = {
  restaurantName: formData.restaurantName.trim(),
  address: formData.address.trim(),
  phone: formData.phone.trim(),
  state: formData.state.trim(),
  city: formData.city.trim(),
  pincode: formData.pincode.trim(),
  openingTime: formData.openingTime,
  closingTime: formData.closingTime,
  openDays: formData.openDays.map((day) => day.toUpperCase()),
};

console.log("Restaurant payload:", restaurantPayload);

await updateRestaurant(id, restaurantPayload, image);

      // const data = new FormData();

      // data.append("restaurantName", formData.restaurantName.trim());
      // data.append("address", formData.address.trim());
      // data.append("phone", formData.phone.trim());
      // data.append("state", formData.state.trim());
      // data.append("city", formData.city.trim());
      // data.append("pincode", formData.pincode.trim());
      // data.append("openingTime", formData.openingTime);
      // data.append("closingTime", formData.closingTime);

      // // Match the request format expected by your Spring Boot controller.
      // data.append("openDays", JSON.stringify(formData.openDays));

      // // Preserve the existing image if no replacement was selected.
      // if (image) {
      //   data.append("image", image);
      // }

      

      // await updateRestaurant(id, data);

      navigate(`/owner/restaurants/${id}`, {
        state: {
          successMessage: "Restaurant updated successfully!",
        },
      });
    } catch (err) {
      console.error("Restaurant update failed:", err);
      setError(
        err.response?.data?.message ||
          "Unable to update restaurant. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-orange-500" size={32} />
        <span className="ml-3 text-sm text-slate-500">
          Loading restaurant details...
        </span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl pb-10">
      <Link
        to={`/owner/restaurants/${id}`}
        className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-orange-600"
      >
        <ArrowLeft size={17} />
        Back to Restaurant
      </Link>

      <div className="mb-7 mt-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Edit Restaurant
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Update your restaurant details, location, image, and operating hours.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle size={19} />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-base font-semibold text-slate-900">
              Basic Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Keep your restaurant information up to date.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 -slate-50">
            <Input
              label="Restaurant Name"
              name="restaurantName"
              value={formData.restaurantName}
              onChange={handleChange}
              placeholder="Enter restaurant name"
              icon={<Building2 size={17} />}
              required
              disabled
              readOnly

      className="w-full rounded-xl border py-3 pl-10 pr-4 text-sm font-medium bg-[#64748B]"
            />

            <Input
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
              icon={<Phone size={17} />}
              required
            />
          </div>

          {/* Restaurant image */}
          <div className="mt-7">
            <label className="mb-3 block text-sm font-medium text-slate-700">
              Restaurant Image
            </label>

            <div className="flex flex-col items-start gap-5 sm:flex-row">
              <div className="flex h-36 w-full max-w-60 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-orange-50">
                {currentImage ? (
                  <img
                    src={getImageUrl()}
                    alt={formData.restaurantName || "Restaurant"}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-orange-500">
                    <ImageIcon size={30} />
                    <span className="text-xs">No image available</span>
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  <ImageIcon size={17} />
                  Choose New Image
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                </label>

                <p className="mt-3 text-xs leading-5 text-slate-500">
                  PNG, JPG, or WebP. Maximum file size: 5 MB.
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Your existing image stays unchanged unless you select a new one.
                </p>

                {image && (
                  <p className="mt-2 break-all text-xs text-green-700">
                    Selected: {image.name}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Location */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-base font-semibold text-slate-900">
              Restaurant Location
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Update the address where customers can find you.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label
                htmlFor="address"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Street Address
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={3}
                placeholder="Enter street address"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <Input
              label="City"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Enter city"
              icon={<MapPin size={17} />}
              required
            />

            <Input
              label="State"
              name="state"
              value={formData.state}
              onChange={handleChange}
              placeholder="Enter state"
              icon={<MapPin size={17} />}
              required
            />

            <Input
              label="Pincode"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              placeholder="Enter pincode"
              icon={<Hash size={17} />}
              required
            />
          </div>
        </section>

        {/* Restaurant hours */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-base font-semibold text-slate-900">
              Restaurant Hours
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Set your daily operating hours and opening days.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <TimeInput
              label="Opening Time"
              name="openingTime"
              value={formData.openingTime}
              onChange={handleChange}
              required
            />

            <TimeInput
              label="Closing Time"
              name="closingTime"
              value={formData.closingTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mt-7">
            <div className="mb-3 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">
                Open Days
              </label>
              <span className="text-xs text-slate-500">
                {formData.openDays.length} of 7 selected
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {DAYS.map((day) => {
                const checked = formData.openDays.includes(day);

                return (
                  <label
                    key={day}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition ${
                      checked
                        ? "border-orange-300 bg-orange-50 text-orange-800"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleDayChange(day)}
                      className="h-4 w-4 accent-orange-500"
                    />
                    {day}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Quick actions */}
          <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() =>
                navigate(`/owner/restaurants/${id}/employees/add`)
              }
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Users size={17} />
              Add Employee
            </button>

            <button
              type="button"
              onClick={() =>
                navigate(`/owner/restaurants/${id}/menu/add`)
              }
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Utensils size={17} />
              Add Menu
            </button>
          </div>
        </section>

        {/* Form actions */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            to={`/owner/restaurants/${id}`}
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save size={17} />
                Update Restaurant
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function Input({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  icon,
  disabled = false,
}) {
  const inputId = `restaurant-${name}`;

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
        {required && <span className="ml-1 text-orange-500">*</span>}
      </label>

      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </span>
        )}

        <input
          id={inputId}
          type="text"
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={`w-full rounded-xl  border border-slate-300 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100 ${
            icon ? "pl-10 pr-4" : "px-4"
          }`}
        />
      </div>
      {disabled && (
        <p className="mt-1 text-xs text-slate-400">
          
        </p>
      )}
    </div>
  );
}

function TimeInput({ label, name, value, onChange, required = false }) {
  return (
    <div>
      <label
        htmlFor={`restaurant-${name}`}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
        {required && <span className="ml-1 text-orange-500">*</span>}
      </label>

      <div className="relative">
        <Clock
          size={17}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          id={`restaurant-${name}`}
          type="time"
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
        />
      </div>
    </div>
  );
}

export default EditRestaurant;
