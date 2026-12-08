import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Utensils,
  ImagePlus,
  Save,
} from "lucide-react";
import api from "../../services/api";

const API_BASE_URL = "http://localhost:8080";

export default function EditMenu() {
  const { restaurantId, menuItemId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    menuName: "",
    description: "",
    category: "",
    price: "",
    available: true,
  });

  const [currentImage, setCurrentImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMenuItem = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/rms/owner/restaurant/menu/${menuItemId}`
        );

        const item = response.data;

        setForm({
          menuName: item.menuName ?? "",
          description: item.description ?? "",
          category: item.category ?? "",
          price: item.price ?? "",
          available: item.available ?? true,
        });

        setCurrentImage(item.image ?? "");
      } catch (err) {
        console.error("Failed to fetch item:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load this item."
        );
      } finally {
        setLoading(false);
      }
    };

    if (menuItemId) fetchMenuItem();
  }, [menuItemId]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.menuName.trim()) {
      setError("Please enter a item name.");
      return;
    }

    if (form.price === "" || Number(form.price) < 0) {
      setError("Please enter a valid price.");
      return;
    }

    try {
      setSaving(true);

      // Send fields and optional image as multipart form data.
      const data = new FormData();

      const request = {
        menuName: form.menuName.trim(),
        description: form.description,
        category: form.category,
        price: Number(form.price),
        available: form.available,
      };

      data.append(
        "menu",
        new Blob([JSON.stringify(request)], {
          type: "application/json",
        })
      );

      if (imageFile) {
        data.append("image", imageFile);
      }

      await api.put(
        `/rms/owner/restaurant/menu/${menuItemId}`,
        data
      );

      navigate(`/owner/restaurants/${restaurantId}/manage-menu`);
    } catch (err) {
      console.error("Failed to update menu item:", err);
      setError(
        err.response?.data?.message ||
          "Unable to update the item. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const getImageUrl = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-gray-500">
        Loading item...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          to={`/owner/restaurants/${restaurantId}/manage-menu`}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={18} />
          Back to Manage Menu
        </Link>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3">
              <Utensils className="text-orange-600" size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Edit Item
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Update your dish details below.
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="menuName"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Item Name *
              </label>

              <input
                id="menuName"
                name="menuName"
                value={form.menuName}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                placeholder="e.g. Paneer Tikka"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Category
                </label>

                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-orange-500"
                >
                  <option value="">Select category</option>
                  <option value="Starters">Starters</option>
                  <option value="Main Course">Main Course</option>
                  <option value="Snacks">Snacks</option>
                  <option value="Desserts">Desserts</option>
                  <option value="Beverages">Beverages</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Price (₹) *
                </label>

                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
                  placeholder="Enter price"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Description
              </label>

              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
                placeholder="Describe the dish..."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Item Image
              </label>

              {imageFile ? (
                <img
                  src={URL.createObjectURL(imageFile)}
                  alt="New menu item preview"
                  className="mb-3 h-48 w-full rounded-xl object-cover"
                />
              ) : currentImage ? (
                <img
                  src={getImageUrl(currentImage)}
                  alt={form.menuName}
                  className="mb-3 h-48 w-full rounded-xl object-cover"
                />
              ) : null}

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-5 text-sm font-medium text-gray-600 transition hover:border-orange-400 hover:bg-orange-50">
                <ImagePlus size={20} />
                {imageFile ? "Choose another image" : "Change image"}

                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    setImageFile(event.target.files?.[0] ?? null);
                  }}
                />
              </label>

              <p className="mt-2 text-xs text-gray-500">
                Leave unchanged to keep the current image.
              </p>
            </div>

            <label className="flex items-center gap-3 rounded-lg border border-gray-200 p-4">
              <input
                type="checkbox"
                name="available"
                checked={form.available}
                onChange={handleChange}
                className="h-4 w-4 accent-orange-500"
              />

              <span>
                <span className="block text-sm font-semibold text-gray-900">
                  Available for ordering
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  Customers can order this item when enabled.
                </span>
              </span>
            </label>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
              <Link
                to={`/owner/restaurants/${restaurantId}/manage-menu`}
                className="rounded-lg border border-gray-300 px-5 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
