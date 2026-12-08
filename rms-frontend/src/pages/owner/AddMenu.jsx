
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Utensils,
  Tag,
  IndianRupee,
  Image as ImageIcon,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
  Save,
  X,
} from "lucide-react";

import { createMenuItem } from "../../services/menuService";

const CATEGORIES = [
  "Starters",
  "Main Course",
  "Breads",
  "Rice & Biryani",
  "Pizza",
  "Burgers",
  "Pasta",
  "Desserts",
  "Beverages",
  "Other",
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const AddMenu = () => {
  const { restaurantId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    menuName: "",
    description: "",
    category: "",
    price: "",
    available: true,
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Release the temporary preview URL when it changes or the page unmounts.
  useEffect(() => {
    if (!image) {
      setImagePreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(image);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [image]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    setImage(file);
  };

  const removeImage = () => {
    setImage(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!restaurantId) {
      setError("Restaurant ID is missing. Please open this page from a restaurant.");
      return;
    }

    const menuName = formData.menuName.trim();
    const price = Number(formData.price);

    if (!menuName) {
      setError("Item name is required.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Price must be greater than zero.");
      return;
    }

    try {
      setSaving(true);

      // The backend expects a JSON request part named "menu"
      // and an optional uploaded file named "image".
      const menuData = {
        menuName,
        description: formData.description.trim(),
        category: formData.category || null,
        price,
        available: formData.available,
      };

      const data = new FormData();

      data.append(
        "menu",
        new Blob([JSON.stringify(menuData)], {
          type: "application/json",
        })
      );

      if (image) {
        data.append("image", image);
      }

      await createMenuItem(restaurantId, data);

      navigate(`/owner/restaurants/${restaurantId}`, {
        state: {
          successMessage: "Item added successfully!",
        },
      });
    } catch (err) {
      console.error("Failed to add item:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to add item. Please check the form and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl pb-10">
      {/* Back navigation */}
      <Link
        to={`/owner/restaurants/${restaurantId}`}
        className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-orange-600"
      >
        <ArrowLeft size={17} />
        Back to Restaurant
      </Link>

      {/* Page header */}
      <div className="mb-7 mt-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <Utensils size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Add Item
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Add a dish or beverage to your restaurant menu.
            </p>
          </div>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Menu information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-base font-semibold text-slate-900">
            Item Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter the name and details customers will see.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Menu name */}
            <div>
              <label
                htmlFor="menuName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Item Name <Required />
              </label>

              <div className="relative">
                <Utensils
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="menuName"
                  name="menuName"
                  type="text"
                  value={formData.menuName}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  placeholder="e.g. Paneer Tikka"
                  className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <p className="mt-1 text-xs text-slate-400">
                {formData.menuName.length}/100 characters
              </p>
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Category
              </label>

              <div className="relative">
                <Tag
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Price */}
            <div>
              <label
                htmlFor="price"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Price (₹) <Required />
              </label>

              <div className="relative">
                <IndianRupee
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  placeholder="e.g. 249.00"
                  className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <p className="mt-1 text-xs text-slate-400">
                Enter a price greater than zero.
              </p>
            </div>

            {/* Availability */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Availability
              </label>

              <label className="flex min-h-[46px] cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
                <span className="flex items-center gap-2 text-sm text-slate-700">
                  <CheckCircle
                    size={17}
                    className={
                      formData.available
                        ? "text-green-600"
                        : "text-slate-400"
                    }
                  />
                  Available to order
                </span>

                <input
                  type="checkbox"
                  name="available"
                  checked={formData.available}
                  onChange={handleChange}
                  className="h-4 w-4 accent-orange-500"
                />
              </label>

              <p className="mt-1 text-xs text-slate-400">
                You can change availability later.
              </p>
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Description
              </label>

              <div className="relative">
                <FileText
                  size={17}
                  className="absolute left-3 top-3 text-slate-400"
                />
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe the ingredients, taste, or portion size..."
                  className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Menu image */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-base font-semibold text-slate-900">
            Item Image
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Upload a photo to make your dish stand out.
          </p>

          <div className="mt-5 flex flex-col items-start gap-5 sm:flex-row">
            {/* Image preview */}
            <div className="flex h-40 w-full max-w-60 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-orange-50">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Menu item preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-orange-500">
                  <ImageIcon size={32} />
                  <span className="text-xs">Image preview</span>
                </div>
              )}
            </div>

            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                <ImageIcon size={17} />
                {image ? "Choose Another Image" : "Choose Image"}

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </label>

              <p className="mt-3 text-xs leading-5 text-slate-500">
                PNG, JPG, or WebP. Maximum size: 5 MB.
              </p>

              {image && (
                <div className="mt-3 flex items-center gap-2 text-xs text-green-700">
                  <CheckCircle size={15} />
                  <span className="max-w-56 break-all">{image.name}</span>

                  <button
                    type="button"
                    aria-label="Remove selected image"
                    onClick={removeImage}
                    className="ml-1 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-500"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Form actions */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            to={`/owner/restaurants/${restaurantId}`}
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
                Adding Item...
              </>
            ) : (
              <>
                <Save size={17} />
                Add Item
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

function Required() {
  return <span className="ml-1 text-orange-500">*</span>;
}

export default AddMenu;
