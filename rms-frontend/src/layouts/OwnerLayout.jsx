<<<<<<< HEAD
import {
  LayoutDashboard,
  Store,
  CreditCard,
  LogOut,
  Bell,
  Menu,
  X,
  ChevronDown,
  Settings,
} from "lucide-react";

import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

=======
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    Menu,
    X,
    LayoutDashboard,
    Store,
    CreditCard,
    User,
    LogOut
} from "lucide-react";
>>>>>>> 889cf6188ccfd15b5ff842e73a26876f920f869e
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function OwnerLayout() {
<<<<<<< HEAD
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/owner/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Restaurants",
      path: "/owner/restaurants",
      icon: Store,
    },
    {
      name: "Subscription",
      path: "/owner/pricing",
      icon: CreditCard,
    },
  ];

  const ownerName =
    user?.name ||
    user?.username ||
    user?.email?.split("@")[0] ||
    "Restaurant Owner";

  const getInitials = () => {
    return ownerName
      .split(/[\s._-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate("/login");
  };

  const getPageTitle = () => {
    const path = location.pathname;

    if (/^\/owner\/restaurants\/[^/]+\/edit\/?$/.test(path)) {
      return "Edit Restaurant";
    }

    if (/^\/owner\/restaurants\/[^/]+\/?$/.test(path)) {
      return "Restaurant Details";
    }

    if (path === "/owner/restaurants") {
      return "Restaurants";
    }

    if (path === "/owner/restaurants/add") {
      return "Add Restaurant";
    }

    if (path.startsWith("/owner/pricing")) {
      return "Subscription";
    }

    if (path.startsWith("/owner/dashboard")) {
      return "Dashboard";
    }

    if (path.startsWith("/owner/profile")) {
      return "Profile";
    }

    return "Owner Dashboard";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="flex h-[85px] shrink-0 items-center justify-between border-b border-slate-200 px-6">
          <button
            type="button"
            onClick={() => navigate("/owner/dashboard")}
            className="text-left"
          >
            <h1 className="text-xl font-bold tracking-tight text-slate-950">
              Feasthub
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Owner Panel
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-xs font-medium uppercase tracking-wide text-slate-400">
            Main
          </p>

          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-orange-50 text-orange-600"
                        : "text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                    }`
                  }
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Owner information at bottom */}
        <div className="shrink-0 border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 font-semibold text-orange-600">
              {getInitials()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {ownerName}
              </p>
              <p className="text-xs text-slate-400">
                Restaurant Owner
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="min-h-screen lg:ml-[268px]">

        {/* Top navbar */}
        <header className="sticky top-0 z-30 flex h-[85px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">

          {/* Page title */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <p className="hidden text-xs font-medium text-slate-400 sm:block">
                Restaurant Management System
              </p>
              <h2 className="truncate text-base font-semibold text-slate-950 sm:mt-1 sm:text-lg">
                {getPageTitle()}
              </h2>
            </div>
          </div>

          {/* Notifications and profile */}
          <div className="flex shrink-0 items-center gap-3">

            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500 ring-2 ring-white" />
            </button>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 shadow-sm transition hover:border-orange-200 sm:gap-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-xs font-bold text-white">
                  {getInitials()}
                </div>

                <div className="hidden max-w-[120px] text-left sm:block">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {ownerName}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Owner
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className="hidden text-slate-400 sm:block"
                />
              </button>

              {profileOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close profile menu"
                    onClick={() => setProfileOpen(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />

                  <div className="absolute right-0 top-14 z-50 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-3">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {ownerName}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {user?.email || "Owner account"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate("/owner/profile");
                      }}
                      className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50"
                    >
                      <Settings size={17} />
                      Profile / Settings
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Current page */}
        <main className="min-h-[calc(100vh-85px)] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
=======

    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const navItems = [
        {
            name: "Dashboard",
            path: "/owner/dashboard",
            icon: LayoutDashboard,
        },
        {
            name: "All Restaurants",
            path: "/owner/restaurants",
            icon: Store,
        },
        {
            name: "Pricing",
            path: "/owner/pricing",
            icon: CreditCard,
        },
        {
            name: "Profile",
            path: "/owner/profile",
            icon: User,
        },
    ];

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Mobile Header */}
            <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between">

                <button
                    onClick={() => setSidebarOpen(true)}
                    className="p-2 rounded-lg hover:bg-gray-100"
                >
                    <Menu size={22} />
                </button>

                <h1 className="font-bold text-lg">
                    Restaurant RMS
                </h1>

                <div className="w-8" />

            </div>


            {/* Sidebar */}
            <aside
                className={`
                    fixed
                    inset-y-0
                    left-0
                    z-50
                    w-64
                    bg-white
                    border-r
                    transform
                    transition-transform
                    duration-300
                    lg:translate-x-0
                    ${sidebarOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                    }
                `}
            >

                {/* Logo */}
                <div className="h-16 px-6 flex items-center justify-between border-b">

                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            Restaurant RMS
                        </h1>

                        <p className="text-xs text-gray-500">
                            Owner Portal
                        </p>
                    </div>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden p-1 rounded hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>

                </div>


                {/* Navigation */}
                <nav className="p-4 space-y-1">

                    {navItems.map((item) => {

                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) =>
                                    `
                                    flex
                                    items-center
                                    gap-3
                                    px-4
                                    py-3
                                    rounded-lg
                                    text-sm
                                    font-medium
                                    transition
                                    ${
                                        isActive
                                            ? "bg-blue-50 text-blue-600"
                                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                    }
                                    `
                                }
                            >
                                <Icon size={19} />

                                <span>
                                    {item.name}
                                </span>

                            </NavLink>
                        );
                    })}

                </nav>


                {/* Bottom Section */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t">

                    <div className="mb-3 px-3">

                        <p className="text-sm font-medium text-gray-900 truncate">
                            {user?.username || "Owner"}
                        </p>

                        <p className="text-xs text-gray-500 truncate">
                            {user?.email || ""}
                        </p>

                    </div>

                    <button
                        onClick={handleLogout}
                        className="
                            w-full
                            flex
                            items-center
                            gap-3
                            px-4
                            py-3
                            text-sm
                            text-red-600
                            rounded-lg
                            hover:bg-red-50
                        "
                    >
                        <LogOut size={19} />

                        Logout
                    </button>

                </div>

            </aside>


            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/30 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}


            {/* Main Content */}
            <main className="lg:ml-64 min-h-screen">

                <Outlet />

            </main>

        </div>
    );
>>>>>>> 889cf6188ccfd15b5ff842e73a26876f920f869e
}

export default OwnerLayout;