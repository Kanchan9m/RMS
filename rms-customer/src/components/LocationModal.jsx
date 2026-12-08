
import { useState } from "react";
import { MapPin, LocateFixed, X } from "lucide-react";
import { getAddressFromCoordinates } from "../services/locationService";
import { useLocationContext } from "../context/LocationContext";

const LocationModal = ({ onClose }) => {
  const { saveLocation } = useLocationContext();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCurrentLocation = () => {
    setError("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const location = await getAddressFromCoordinates(
            latitude,
            longitude
          );

          saveLocation(location);
          onClose();
        } catch (err) {
          console.error(err);
          setError("Unable to fetch your address. Please try again.");
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setLoading(false);

        if (err.code === 1) {
          setError("Location permission denied. Please allow location access.");
        } else if (err.code === 2) {
          setError("Your location is currently unavailable.");
        } else {
          setError("Location request timed out. Please try again.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">

      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            Select your location
          </h2>

          <button
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Current Location */}
        <button
          onClick={handleCurrentLocation}
          disabled={loading}
          className="flex w-full items-center gap-4 rounded-xl border border-orange-200 p-4 text-left transition hover:bg-orange-50 disabled:opacity-60"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
            <LocateFixed size={22} />
          </div>

          <div className="flex-1">
            <p className="font-semibold text-orange-600">
              {loading
                ? "Detecting your location..."
                : "Use my current location"}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Automatically detect your delivery address
            </p>
          </div>
        </button>

        {/* Error */}
        {error && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Manual Placeholder */}
        <div className="mt-6">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-sm text-gray-400">OR</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3">
            <MapPin size={20} className="text-gray-400" />

            <p className="text-sm text-gray-500">
              Manual location search can be added next
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LocationModal;
