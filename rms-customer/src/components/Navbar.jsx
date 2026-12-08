
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  ShoppingCart,
  UserRound,
  ChevronDown,
  Utensils,
  Menu,
  X,
  LogOut,
  User,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useLocationContext } from "../context/LocationContext";
import LocationModal from "./LocationModal";

function Navbar({ search = "", setSearch }) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);

  const { cartCount } = useCart();
  const { auth, isAuthenticated, logout } = useAuth();
  const { location } = useLocationContext();
const [showLocationModal, setShowLocationModal] = useState(false);

  const navigate = useNavigate();

  const customerName = auth?.username || auth?.name || "Customer";

  const handleLogin = () => {
    navigate("/login");
    setMobileMenu(false);
  };

  const handleLogout = () => {
    logout();
    setUserDropdown(false);
    setMobileMenu(false);
    navigate("/", { replace: true });
  };

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">

        <div className="flex h-20 items-center justify-between gap-5">

          {/* Logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500">
              <Utensils className="text-white" size={25} />
            </div>

            <span className="text-2xl font-extrabold text-slate-900">
              Feast<span className="text-orange-500">hub</span>
            </span>
          </Link>

          {/* Location */}
          {/* <button className="hidden items-center gap-2 text-left md:flex">
            <MapPin className="text-orange-500" size={22} />

            <div>
              <p className="text-sm font-bold text-slate-800">
                Deliver to
              </p>

              <p className="flex items-center gap-1 text-xs text-slate-500">
                Select your location
                <ChevronDown size={14} />
              </p>
            </div>
          </button> */}
          <button
  onClick={() => setShowLocationModal(true)}
  className="flex items-center gap-2"
>
  <MapPin className="text-orange-500" size={20} />

  <div className="text-left">
    <p className="text-sm font-semibold">
      Deliver to
    </p>

    <p className="max-w-40 truncate text-xs text-gray-500">
      {location?.area || location?.city || "Select your location"}
    </p>
  </div>
</button>

          {/* Desktop Search */}
          <div className="relative hidden max-w-xl flex-1 lg:flex">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch?.(e.target.value)}
              placeholder="Search for restaurants..."
              className="w-full rounded-xl bg-slate-100 py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-5 md:flex">

            {/* Customer Authentication */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdown(!userDropdown)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-slate-700 transition hover:bg-orange-50"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100">
                    <UserRound className="text-orange-600" size={20} />
                  </div>

                  <span className="max-w-32 truncate font-medium">
                    {customerName}
                  </span>

                  <ChevronDown size={16} />
                </button>

                {/* Dropdown */}
                {userDropdown && (
                  <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">

                    <div className="border-b px-4 py-3">
                      <p className="text-sm font-semibold text-slate-800">
                        {customerName}
                      </p>

                      <p className="truncate text-xs text-slate-500">
                        {auth?.email}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setUserDropdown(false);
                        navigate("/profile");
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-orange-50"
                    >
                      <User size={18} />
                      My Profile
                    </button>

                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center gap-2 text-slate-700 transition hover:text-orange-500"
              >
                <UserRound size={21} />
                <span className="font-medium">Login</span>
              </button>
            )}

            <Link
  to="/my-orders"
  className="hover:text-orange-500 transition"
>
  My Orders
</Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative flex items-center gap-2 rounded-xl px-4 py-2 text-slate-700 transition hover:bg-orange-50 hover:text-orange-600"
            >
              <ShoppingCart size={22} />

              <span className="font-semibold">Cart</span>

              {cartCount > 0 && (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-orange-500 px-1 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="text-slate-800 md:hidden"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenu && (
          <div className="flex flex-col gap-4 border-t pb-5 pt-4 md:hidden">

            {/* Mobile Search */}
            <div className="relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={20}
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch?.(e.target.value)}
                placeholder="Search restaurants..."
                className="w-full rounded-lg bg-slate-100 p-3 pl-12 outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>

            {/* Mobile Authentication */}
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-orange-50 p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                    <UserRound className="text-orange-600" size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800">
                      {customerName}
                    </p>

                    <p className="truncate text-xs text-slate-500">
                      {auth?.email}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    navigate("/profile");
                    setMobileMenu(false);
                  }}
                  className="flex items-center gap-2 text-left text-slate-700"
                >
                  <User size={20} />
                  My Profile
                </button>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-left text-red-600"
                >
                  <LogOut size={20} />
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center gap-2 text-left text-slate-700"
              >
                <UserRound size={20} />
                Login / Register
              </button>
            )}

            {/* Mobile Cart */}
            <button
              onClick={() => {
                navigate("/cart");
                setMobileMenu(false);
              }}
              className="flex items-center gap-2 text-left text-slate-700"
            >
              <ShoppingCart size={20} />
              My Cart ({cartCount})
            </button>
          </div>
        )}
      </div>
      {showLocationModal && (
  <LocationModal
    onClose={() => setShowLocationModal(false)}
  />
)}
    </nav>
  );
}

export default Navbar;
