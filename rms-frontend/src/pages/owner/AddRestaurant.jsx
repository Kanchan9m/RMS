
// import {
//     ArrowLeft,
//     Building2,
//     MapPin,
//     Phone,
//     Hash,
//     ImagePlus,
//     Clock,
//     Loader2,
// } from "lucide-react";

// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { createRestaurant } from "../../services/restaurantService";
// import api from "../../services/api";
// import LocationPicker from "../../components/LocationPicker";

// function AddRestaurant() {
//     const navigate = useNavigate();

//     const [formData, setFormData] = useState({
//         restaurantName: "",
//         phone: "",
//         address: "",
//         city: "",
//         state: "",
//         pincode: "",
//         openingTime: "09:00",
//         closingTime: "22:00",
//         openDays: [],
//     });

//     const [image, setImage] = useState(null);
//     const [preview, setPreview] = useState(null);
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");

//     const days = [
//         "Monday",
//         "Tuesday",
//         "Wednesday",
//         "Thursday",
//         "Friday",
//         "Saturday",
//         "Sunday",
//     ];

//     const [showMap, setShowMap] = useState(false);
//     const [locationLoading, setLocationLoading] = useState(false);
//     const [locationError, setLocationError] = useState("");

//     const [coordinates, setCoordinates] = useState({
//     latitude: null,
//     longitude: null,
//     });

//     const handleChange = (e) => {
//         const { name, value } = e.target;

//         setFormData((prev) => ({
//             ...prev,
//             [name]: value,
//         }));
//     };

//     const handleImageChange = (e) => {
//         const file = e.target.files?.[0];

//         if (!file) return;

//         if (!file.type.startsWith("image/")) {
//             setError("Please select a valid image.");
//             return;
//         }

//         if (file.size > 5 * 1024 * 1024) {
//             setError("Image size must not exceed 5MB.");
//             return;
//         }

//         setError("");
//         setImage(file);
//         setPreview(URL.createObjectURL(file));
//     };

//     const handleDayChange = (day) => {
//         setFormData((prev) => ({
//             ...prev,
//             openDays: prev.openDays.includes(day)
//                 ? prev.openDays.filter((d) => d !== day)
//                 : [...prev.openDays, day],
//         }));
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();

//         try {
//             setLoading(true);
//             setError("");

//             if (formData.openDays.length === 0) {
//                 setError("Please select at least one open day.");
//                 return;
//             }

//             // Convert JavaScript form values into the format
//             // expected by the Spring Boot backend.
//             const restaurantPayload = {
//                 ...formData,
//                 openDays: formData.openDays.map((day) =>
//                     day.toUpperCase()
//                 ),
//             };

//             // Create multipart/form-data request.
//             const data = new FormData();

//             // Backend expects @RequestPart("restaurant").
//             data.append(
//                 "restaurant",
//                 new Blob(
//                     [JSON.stringify(restaurantPayload)],
//                     { type: "application/json" }
//                 )
//             );

//             // Backend expects @RequestPart("image").
//             if (image) {
//                 data.append("image", image);
//             }

//             await createRestaurant(data);

//             navigate("/owner/restaurants");
//         } catch (error) {
//             console.error(
//                 "Restaurant creation failed:",
//                 error.response?.data || error
//             );

//             const message =
//                 error.response?.data?.message ||
//                 "Unable to create restaurant.";

//             if (message.includes("Restaurant limit reached")) {
//                 navigate("/owner/pricing");
//                 return;
//             }

//             setError(message);
//         } finally {
//             setLoading(false);
//         }
//     };

    
// const handleConfirmLocation = async ([latitude, longitude]) => {
//   setLocationLoading(true);
//   setLocationError("");

//   try {
//     // Change this path if your backend uses a different
//     // reverse-geocoding endpoint.
//     const response = await api.get("/rms/owner/location/reverse", {
//       params: { latitude, longitude },
//     });

//     const location = response.data;

//     setFormData((prev) => ({
//       ...prev,
//       address: location.address || prev.address,
//       city: location.city || prev.city,
//       state: location.state || prev.state,
//       pincode: location.pincode || prev.pincode,
//     }));

//     setCoordinates({
//       latitude,
//       longitude,
//     });

//     setShowMap(false);
//   } catch (error) {
//     setLocationError(
//       error.response?.data?.message ||
//         "Could not retrieve the address. Please try another point."
//     );
//   } finally {
//     setLocationLoading(false);
//   }
// };


//     return (
//         <div className="mx-auto max-w-6xl pb-10">
//             {/* Back link */}
//             <Link
//                 to="/owner/restaurants"
//                 className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-orange-500"
//             >
//                 <ArrowLeft size={17} />
//                 Back to Restaurants
//             </Link>

//             {/* Header */}
//             <div className="mb-7 mt-6">
//                 <h1 className="text-3xl font-bold text-slate-900">
//                     Add Restaurant
//                 </h1>

//                 <p className="mt-1 text-slate-500">
//                     Fill in the details below to add your restaurant.
//                 </p>
//             </div>

//             {/* Error message */}
//             {error && (
//                 <div
//                     role="alert"
//                     className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
//                 >
//                     {error}
//                 </div>
//             )}

//             <form onSubmit={handleSubmit}>
//                 {/* Basic information */}
//                 <Section title="Basic Information">
//                     <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
//                         <Input
//                             label="Restaurant Name"
//                             name="restaurantName"
//                             placeholder="Enter restaurant name"
//                             value={formData.restaurantName}
//                             onChange={handleChange}
//                             required
//                             icon={<Building2 size={17} />}
//                         />

//                         {/* Restaurant image */}
//                         <div>
//                             <label className="mb-2 block text-sm font-medium text-slate-700">
//                                 Restaurant Image
//                             </label>

//                             <label className="flex h-[116px] cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 hover:border-orange-400">
//                                 {preview ? (
//                                     <img
//                                         src={preview}
//                                         alt="Restaurant preview"
//                                         className="h-full w-full object-cover"
//                                     />
//                                 ) : (
//                                     <div className="text-center">
//                                         <ImagePlus
//                                             size={28}
//                                             className="mx-auto text-slate-400"
//                                         />

//                                         <p className="mt-2 text-sm text-slate-600">
//                                             Click to upload image
//                                         </p>

//                                         <p className="text-xs text-slate-400">
//                                             JPG, PNG up to 5MB
//                                         </p>
//                                     </div>
//                                 )}

//                                 <input
//                                     type="file"
//                                     accept="image/png,image/jpeg"
//                                     onChange={handleImageChange}
//                                     className="hidden"
//                                 />
//                             </label>
//                         </div>

//                         <Input
//                             label="Phone Number"
//                             name="phone"
//                             placeholder="Enter phone number"
//                             value={formData.phone}
//                             onChange={handleChange}
//                             required
//                             icon={<Phone size={17} />}
//                         />
//                     </div>
//                 </Section>

//                 {/* Location */}
//                 <Section title="Location">
//                     <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
//                         <div className="md:col-span-3">
//                             <label className="mb-2 block text-sm font-medium text-slate-700">
//                                 Street / Address *
//                             </label>

//                             <textarea
//                                 name="address"
//                                 value={formData.address}
//                                 onChange={handleChange}
//                                 placeholder="Enter street address"
//                                 rows={3}
//                                 required
//                                 className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
//                             />
//                         </div>

//                         <Input
//                             label="City"
//                             name="city"
//                             placeholder="Enter city"
//                             value={formData.city}
//                             onChange={handleChange}
//                             required
//                             icon={<MapPin size={17} />}
//                         />

//                         <Input
//                             label="State"
//                             name="state"
//                             placeholder="Enter state"
//                             value={formData.state}
//                             onChange={handleChange}
//                             required
//                             icon={<MapPin size={17} />}
//                         />

//                         <Input
//                             label="Pincode"
//                             name="pincode"
//                             placeholder="Enter pincode"
//                             value={formData.pincode}
//                             onChange={handleChange}
//                             required
//                             icon={<Hash size={17} />}
//                         />
//                     </div>
//                 </Section>

//                 {/* Restaurant hours */}
//                 <Section title="Restaurant Hours">
//                     <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
//                         {/* Opening time */}
//                         <div>
//                             <label className="mb-2 block text-sm font-medium text-slate-700">
//                                 Opening Time *
//                             </label>

//                             <div className="relative">
//                                 <Clock
//                                     size={18}
//                                     className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
//                                 />

//                                 <input
//                                     type="time"
//                                     name="openingTime"
//                                     value={formData.openingTime}
//                                     onChange={handleChange}
//                                     required
//                                     className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
//                                 />
//                             </div>
//                         </div>

//                         {/* Closing time */}
//                         <div>
//                             <label className="mb-2 block text-sm font-medium text-slate-700">
//                                 Closing Time *
//                             </label>

//                             <div className="relative">
//                                 <Clock
//                                     size={18}
//                                     className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
//                                 />

//                                 <input
//                                     type="time"
//                                     name="closingTime"
//                                     value={formData.closingTime}
//                                     onChange={handleChange}
//                                     required
//                                     className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
//                                 />
//                             </div>
//                         </div>

//                         {/* Open days */}
//                         <div>
//                             <label className="mb-3 block text-sm font-medium text-slate-700">
//                                 Open Days *
//                             </label>

//                             <div className="grid grid-cols-2 gap-2">
//                                 {days.map((day) => (
//                                     <label
//                                         key={day}
//                                         className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
//                                     >
//                                         <input
//                                             type="checkbox"
//                                             checked={formData.openDays.includes(day)}
//                                             onChange={() =>
//                                                 handleDayChange(day)
//                                             }
//                                             className="h-4 w-4 accent-orange-500"
//                                         />

//                                         {day}
//                                     </label>
//                                 ))}
//                             </div>
//                         </div>
//                     </div>
//                 </Section>

//                 {/* Buttons */}
//                 <div className="flex justify-end gap-3">
//                     <Link
//                         to="/owner/restaurants"
//                         className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
//                     >
//                         Cancel
//                     </Link>

//                     <button
//                         type="submit"
//                         disabled={loading}
//                         className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
//                     >
//                         {loading && (
//                             <Loader2
//                                 size={16}
//                                 className="animate-spin"
//                             />
//                         )}

//                         {loading ? "Creating..." : "Create Restaurant"}
//                     </button>
//                 </div>
//             </form>
//         </div>
//     );
// }

// /* Reusable section */
// function Section({ title, children }) {
//     return (
//         <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6">
//             <h2 className="text-xl font-bold text-slate-900">
//                 {title}
//             </h2>

//             <div className="mt-5">{children}</div>
//         </div>
//     );
// }

// /* Reusable input */
// function Input({
//     label,
//     name,
//     value,
//     onChange,
//     placeholder,
//     required,
//     icon,
// }) {
//     return (
//         <div>
//             <label className="mb-2 block text-sm font-medium text-slate-700">
//                 {label}

//                 {required && (
//                     <span className="ml-1 text-orange-500">*</span>
//                 )}
//             </label>

//             <div className="relative">
//                 {icon && (
//                     <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
//                         {icon}
//                     </div>
//                 )}

//                 <input
//                     type="text"
//                     name={name}
//                     value={value}
//                     onChange={onChange}
//                     placeholder={placeholder}
//                     required={required}
//                     className={`w-full rounded-lg border border-slate-300 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 ${
//                         icon ? "pl-10 pr-4" : "px-4"
//                     }`}
//                 />
//             </div>
//         </div>
//     );
// }

// export default AddRestaurant;


import {
  ArrowLeft,
  Building2,
  MapPin,
  Phone,
  Hash,
  ImagePlus,
  Clock,
  Loader2,
} from "lucide-react";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createRestaurant } from "../../services/restaurantService";
import api from "../../services/api";
import LocationPicker from "../../components/LocationPicker";
import Toast from "../../components/Toast";

function AddRestaurant() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    restaurantName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    openingTime: "09:00",
    closingTime: "22:00",
    openDays: [],
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showMap, setShowMap] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [coordinates, setCoordinates] = useState({
    latitude: null,
    longitude: null,
  });

  const [mapPosition, setMapPosition] = useState([28.5355, 77.391]);

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5MB.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleDayChange = (day) => {
    setFormData((prev) => ({
      ...prev,
      openDays: prev.openDays.includes(day)
        ? prev.openDays.filter((d) => d !== day)
        : [...prev.openDays, day],
    }));
  };

  // Receives coordinates from the map.
  const setCoordinatesFromMap = ([latitude, longitude]) => {
    setCoordinates({ latitude, longitude });
    setLocationError("");
  };

  // Fetch address details from the Spring Boot backend.
  const handleConfirmLocation = async () => {
    const { latitude, longitude } = coordinates;

    if (latitude == null || longitude == null) {
      setLocationError("Please select a location on the map first.");
      return;
    }

    setLocationLoading(true);
    setLocationError("");

    try {
      const response = await api.get(
        "/rms/owner/location/reverse",
        {
          params: { latitude, longitude },
        }
      );

      const location = response.data;

      setFormData((prev) => ({
        ...prev,
        address: location.address || prev.address,
        city: location.city || prev.city,
        state: location.state || prev.state,
        country: location.country || prev.country,
        pincode: location.pincode || prev.pincode,
      }));

      setShowMap(false);
    } catch (err) {
      setLocationError(
        err.response?.data?.message ||
          "Unable to fetch this location. Please try again."
      );
    } finally {
      setLocationLoading(false);
    }
  };

  
const handleCityBlur = async () => {
  const city = formData.city.trim();

  if (!city) return;

  try {
    const response = await api.get(
      "/rms/owner/location/lookup",
      { params: { city } }
    );

    const location = response.data;

    setFormData((prev) => ({
      ...prev,
      state: location.state || "",
      country: location.country || "",
      pincode: location.pincode || prev.pincode,
    }));

    setLocationError("");
  } catch (error) {
    console.error("City lookup failed:", error);

    setLocationError(
      error.response?.data?.message ||
      "Could not find the state for this city."
    );
  }
};



const handleAddressLocationSearch = async () => {
  const street = formData.address.trim().replace(/\s+/g, " ");
  const city = formData.city.trim();
  const state = formData.state.trim();
  const country = formData.country.trim();

  if (!street || !city) return;

  const address = [street, city, state, country]
    .filter(Boolean)
    .join(", ");

  try {
    const response = await api.get("/rms/owner/location/search", {
      params: { address },
    });

    const latitude = Number(response.data.latitude);
    const longitude = Number(response.data.longitude);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      console.error("Invalid coordinates:", response.data);
      return;
    }

    const position = [latitude, longitude];

    setMapPosition(position);
    setCoordinates({ latitude, longitude });
    setLocationError("");
  } catch (error) {
    console.error(
      "Address search failed:",
      error.response?.status,
      error.response?.data || error.message
    );
  }
};


const fillTestDetails = () => {
  const restaurantNames = [
    "Spice Garden",
    "Urban Tandoor",
    "The Hungry Fork",
    "Olive and Thyme",
    "Saffron House",
    "Copper Kitchen",
    "Royal Platter",
    "The Food Junction",
    "Basil and Brick",
    "Flame Bistro",
  ];

  const uniqueName =
    restaurantNames[
      Math.floor(Math.random() * restaurantNames.length)
    ] + " " + Date.now().toString().slice(-1);

  setFormData((prev) => ({
    ...prev,
    restaurantName: uniqueName,
    phone: "9876543210",

    // Keep all location fields empty.
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",

    openingTime: "09:00",
    closingTime: "22:00",
    openDays: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
    ],
  }));

  // Reset previously selected coordinates.
  setCoordinates({
    latitude: null,
    longitude: null,
  });

  setMapPosition([28.5355, 77.391]);

  setError("");
  setLocationError("");
};



// const handleAddressLocationSearch = async () => {
//   const address = [
//     formData.address,
//     formData.city,
//     formData.state,
//     formData.country,
//   ]
//     .filter(Boolean)
//     .join(", ");

//   if (!formData.address.trim() || !formData.city.trim()) {
//     return;
//   }

//   try {
//     const response = await api.get("/rms/owner/location/lookup", {
//       params: { city: address },
//     });

//     const location = response.data;

//     if (
//       location.latitude != null &&
//       location.longitude != null
//     ) {
//       const position = [
//         Number(location.latitude),
//         Number(location.longitude),
//       ];

//       setMapPosition(position);
//       setCoordinates({
//         latitude: position[0],
//         longitude: position[1],
//       });
//     }
//   } catch (error) {
//     console.error("Address lookup failed:", error);
//   }
// };


  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLocationError("");

    if (formData.openDays.length === 0) {
      setError("Please select at least one open day.");
      return;
    }

    // Require a selected map location.
    if (
      coordinates.latitude == null ||
      coordinates.longitude == null
    ) {
      setLocationError(
        "Please select your restaurant location on the map."
      );
      return;
    }

    try {
      setLoading(true);

      const restaurantPayload = {
        ...formData,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        openDays: formData.openDays.map((day) =>
          day.toUpperCase()
        ),
      };

      const data = new FormData();

      data.append(
        "restaurant",
        new Blob([JSON.stringify(restaurantPayload)], {
          type: "application/json",
        })
      );

      if (image) {
        data.append("image", image);
      }

      await createRestaurant(data);

    //   navigate("/owner/restaurants");

    navigate("/owner/restaurants", {
        state: {
            successMessage: "Restaurant created successfully!",
        },
        });
    } catch (err) {
      console.error(
        "Restaurant creation failed:",
        err.response?.data || err
      );

      const message =
        err.response?.data?.message ||
        "Unable to create restaurant.";

      if (message.includes("Restaurant limit reached")) {
        navigate("/owner/pricing");
        return;
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl pb-10">
      <Link
        to="/owner/restaurants"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-orange-500"
      >
        <ArrowLeft size={17} />
        Back to Restaurants
      </Link>

      <div className="mb-7 mt-6 flex items-start justify-between gap-4">
        <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Add Restaurant
        </h1>
        <p className="mt-1 text-slate-500">
          Fill in the details below to add your restaurant.
        </p>
      </div>

      <button
    type="button"
    onClick={fillTestDetails}
    className="shrink-0 rounded-lg border border-orange-500 bg-white px-4 py-2.5 text-sm font-semibold text-orange-600 hover:bg-orange-50"
  >
    Add Test Details
  </button>
  </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} autoComplete="off">
        {/* Basic Information */}
        
{/* Basic Information */}
<Section title="Basic Information">
  <div className="grid grid-cols-1 gap-20 md:grid-cols-3">
    {/* Restaurant Name */}
    <div>
      <Input
        label="Restaurant Name"
        name="restaurantName"
        placeholder="Enter restaurant name"
        value={formData.restaurantName}
        onChange={handleChange}
        required
        icon={<Building2 size={17} />}
      />

      {/* Restaurant Image below Restaurant Name */}
      <div className="mt-6">
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Restaurant Image
        </label>

        <label className="flex h-[250px] w-[800px] cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 hover:border-orange-400">
          {preview ? (
            <img
              src={preview}
              alt="Restaurant preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="text-center">
              <ImagePlus
                size={28}
                className="mx-auto text-slate-400"
              />
              <p className="mt-2 text-sm text-slate-600">
                Click to upload image
              </p>
              <p className="text-xs text-slate-400">
                JPG, PNG up to 5MB
              </p>
            </div>
          )}

          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImageChange}
            className="hidden"
          />
        </label>
      </div>
    </div>

    {/* Phone Number */}
    <div>
      <Input
        label="Phone Number"
        name="phone"
        placeholder="Enter 10-digit phone number"
        value={formData.phone}
        onChange={handleChange}
        required
        icon={<Phone size={17} />}
      />
    </div>
  </div>
</Section>


        {/* Location */}
        <Section title="Location">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="md:col-span-3">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Street / Address *
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                onBlur={handleAddressLocationSearch}
                placeholder="Select a map location or enter the street address"
                rows={3}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <Input
              label="City"
              name="city"
              placeholder="Enter city"
              value={formData.city}
              onChange={handleChange}
              onBlur={handleCityBlur}
              required
              icon={<MapPin size={17} />}
            />

            <Input
              label="State"
              name="state"
              placeholder="Enter state"
              value={formData.state}
              onChange={handleChange}
              required
              icon={<MapPin size={17} />}
            />

            <Input
              label="Pincode"
              name="pincode"
              placeholder="Enter pincode"
              value={formData.pincode}
              onChange={handleChange}
              required
              icon={<Hash size={17} />}
            />

            <Input
              label="Country"
              name="country"
              placeholder="Enter country"
              value={formData.country}
              onChange={handleChange}
              icon={<MapPin size={17} />}
            />
          </div>

          {/* Map Picker */}
          <div className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <h3 className="font-semibold text-slate-800">
                Restaurant location on map
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Select the restaurant's location to retrieve its address.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setLocationError("");
                setShowMap((prev) => !prev);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-orange-500 bg-white px-4 py-3 text-sm font-medium text-orange-600 hover:bg-orange-50"
            >
              <MapPin size={17} />
              {showMap ? "Hide Map" : "Select Location on Map"}
            </button>

            {showMap && (
              <div className="space-y-3">
                
                <LocationPicker
                key="restaurant-location-map"
                initialPosition={mapPosition}
                onLocationSelect={(position) => {
                    setMapPosition(position);
                    setCoordinatesFromMap(position);
                }}
                onConfirm={handleConfirmLocation}
                onClose={() => setShowMap(false)}
                />


              </div>
            )}

            {locationLoading && (
              <p className="text-sm text-slate-500">
                Retrieving address details...
              </p>
            )}

            {locationError && (
              <p role="alert" className="text-sm text-red-600">
                {locationError}
              </p>
            )}

            {coordinates.latitude != null &&
              coordinates.longitude != null && (
                <p className="text-sm text-green-700">
                  Location selected:{" "}
                  {coordinates.latitude.toFixed(6)},{" "}
                  {coordinates.longitude.toFixed(6)}
                </p>
              )}
          </div>
        </Section>

        {/* Restaurant Hours */}
        <Section title="Restaurant Hours">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Opening Time *
              </label>
              <div className="relative">
                <Clock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="time"
                  name="openingTime"
                  value={formData.openingTime}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Closing Time *
              </label>
              <div className="relative">
                <Clock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="time"
                  name="closingTime"
                  value={formData.closingTime}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-3 block text-sm font-medium text-slate-700">
                Open Days *
              </label>
              <div className="grid grid-cols-2 gap-2">
                {days.map((day) => (
                  <label
                    key={day}
                    className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={formData.openDays.includes(day)}
                      onChange={() => handleDayChange(day)}
                      className="h-4 w-4 accent-orange-500"
                    />
                    {day}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Link
            to="/owner/restaurants"
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading || locationLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            {loading && (
              <Loader2 size={16} className="animate-spin" />
            )}
            {loading ? "Creating..." : "Create Restaurant"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function Input({
  label,
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  required,
  icon,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
        {required && (
          <span className="ml-1 text-orange-500">*</span>
        )}
      </label>

      <div className="relative">
        {icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}

        <input
          type="text"
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          className={`w-full rounded-lg border border-slate-300 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 ${
            icon ? "pl-10 pr-4" : "px-4"
          }`}
        />
      </div>
    </div>
  );
}

export default AddRestaurant;
