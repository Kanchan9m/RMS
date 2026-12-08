
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Utensils,
  RefreshCw,
} from "lucide-react";

import {
  getMenuItems,
  deleteMenuItem,
} from "../../services/menuService";

const API_BASE_URL = "http://localhost:8080";

export default function ManageMenu() {
  const { restaurantId } = useParams();
  const navigate = useNavigate();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
const [selectedMenuItem, setSelectedMenuItem] = useState(null);
const [deleting, setDeleting] = useState(false);

  // Fetch menu items for this restaurant
  const loadMenu = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMenuItems(restaurantId);

      setMenuItems(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Failed to load menu items:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load menu items. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (item) => {
  setSelectedMenuItem(item);
  setShowDeleteModal(true);
};

  useEffect(() => {
    if (restaurantId) {
      loadMenu();
    }
  }, [restaurantId]);

  // Delete a menu item
  const handleDelete = async () => {
  if (!selectedMenuItem) return;

  try {
    setDeleting(true);
    setError("");

    await deleteMenuItem(selectedMenuItem.id);

    setMenuItems((items) =>
      items.filter((item) => item.id !== selectedMenuItem.id)
    );

    setShowDeleteModal(false);
    setSelectedMenuItem(null);
  } catch (err) {
    console.error("Failed to delete menu item:", err);

    setError(
      err.response?.data?.message ||
        "Unable to delete the menu item. Please try again."
    );
  } finally {
    setDeleting(false);
  }
};

  // Resolve image URL
  const getImageUrl = (image) => {
    if (!image) return null;

    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    return `${API_BASE_URL}${
      image.startsWith("/") ? image : `/${image}`
    }`;
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Back navigation */}
        <Link
          to={`/owner/restaurants/${restaurantId}`}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-900"
        >
          <ArrowLeft size={18} />
          Back to Restaurant
        </Link>

        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Manage Menu
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage dishes, prices, images, and availability
              for your restaurant.
            </p>
          </div>

          <Link
  to={`/owner/restaurants/${restaurantId}/menu`}
  className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600"
>
  <Utensils size={18} />
  Add Menu Item
</Link>

          
        </div>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p>{error}</p>

            <button
              type="button"
              onClick={loadMenu}
              className="inline-flex items-center gap-2 font-semibold"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white py-20 text-center">
            <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

            <p className="text-sm text-gray-500">
              Loading menu items...
            </p>
          </div>
        ) : menuItems.length === 0 && !error ? (
          /* Empty state */
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-20 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50">
              <Utensils
                size={30}
                className="text-orange-500"
              />
            </div>

            <h2 className="text-xl font-semibold text-gray-900">
              No menu items yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              Add dishes to your restaurant menu to manage
              their prices, descriptions, and availability.
            </p>



            <Link
  to={`/owner/restaurants/${restaurantId}/menu`}
  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600"
>
  <Plus size={18} />
  Add Your First Menu Item
</Link>
          </div>
        ) : (
          /* Menu cards */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {menuItems.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                {/* Food image */}
                <div className="relative">
                  {item.image ? (
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.menuName || "Menu item"}
                      className="h-48 w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-gray-100">
                      <Utensils
                        size={36}
                        className="text-gray-400"
                      />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                      item.available
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {item.available
                      ? "Available"
                      : "Unavailable"}
                  </span>
                </div>

                {/* Item information */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base font-bold text-gray-900">
                      {item.menuName}
                    </h2>
                  </div>

                  <p className="mt-1 text-sm text-gray-500">
                    {item.category || "Uncategorized"}
                  </p>

                  <p className="mt-3 min-h-10 text-sm leading-5 text-gray-600">
                    {item.description ||
                      "No description available."}
                  </p>

                  <div className="mt-4 border-t border-gray-100 pt-4">
                    <p className="text-xl font-bold text-gray-900">
                      ₹{Number(item.price || 0).toFixed(2)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/owner/restaurants/${restaurantId}/edit-menu/${item.id}`
                        )
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
  type="button"
  onClick={() => confirmDelete(item)}
  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
>
  <Trash2 size={15} />
  Delete
</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

{showDeleteModal && selectedMenuItem && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    onClick={() => {
      if (!deleting) {
        setShowDeleteModal(false);
        setSelectedMenuItem(null);
      }
    }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      {/* Icon and heading */}
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-100">
          <Trash2 size={23} className="text-red-600" />
        </div>

        <div>
          <h2
            id="delete-modal-title"
            className="text-lg font-bold text-gray-900"
          >
            Delete menu item?
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-gray-800">
              {selectedMenuItem.menuName}
            </span>
            ? This action cannot be undone.
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={deleting}
          onClick={() => {
            setShowDeleteModal(false);
            setSelectedMenuItem(null);
          }}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={deleting}
          onClick={handleDelete}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Trash2 size={16} />
          {deleting ? "Deleting..." : "Yes, Delete"}
        </button>
      </div>
    </div>
  </div>
)}

      </div>
    </div>
  );
}
