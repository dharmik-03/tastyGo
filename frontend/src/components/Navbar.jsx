import { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  ShoppingBag,
  Bell,
  Heart,
  User,
  LogOut,
  Menu,
  X,
  UtensilsCrossed,
  LayoutDashboard,
  Store,
  ClipboardList,
} from "lucide-react";
import api from "../api/axios";
import { clearCredentials } from "../store/authSlice";
import { setCartDrawer } from "../store/cartSlice";
import { showToast } from "../store/toastSlice";

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.items);
  const totalCartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Search suggestions state
  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState({ foods: [], restaurants: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    setNotifOpen(false);
    setShowSuggestions(false);
  }, [location.pathname]);

  // Fetch notifications when logged in
  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    api
      .get("/notification/my")
      .then((res) => {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      })
      .catch(() => {});
  }, [isAuthenticated, location.pathname]);

  // Debounced live search suggestions
  useEffect(() => {
    if (!searchText.trim()) {
      setSuggestions({ foods: [], restaurants: [] });
      return;
    }
    const timer = setTimeout(() => {
      api
        .get(`/food/suggestions?q=${encodeURIComponent(searchText.trim())}`)
        .then((res) => {
          setSuggestions({
            foods: res.data.foods || [],
            restaurants: res.data.restaurants || [],
          });
          setShowSuggestions(true);
        })
        .catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [searchText]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchText.trim()) return;
    setShowSuggestions(false);
    navigate(`/foods?search=${encodeURIComponent(searchText.trim())}`);
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch("/notification/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/user/logout");
    } catch {
      // continue local logout even if token expired
    }
    dispatch(clearCredentials());
    dispatch(showToast("Logged out successfully"));
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-100 bg-white/90 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange text-white shadow-sm">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-zinc-900">
              Tasty<span className="text-brand-orange">Go</span>
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-6 text-sm font-semibold text-zinc-600 lg:flex">
          <Link
            to="/"
            className={`hover:text-brand-orange ${
              location.pathname === "/" ? "text-brand-orange" : ""
            }`}
          >
            Home
          </Link>
          <Link
            to="/restaurants"
            className={`hover:text-brand-orange ${
              location.pathname.startsWith("/restaurants")
                ? "text-brand-orange"
                : ""
            }`}
          >
            Restaurants
          </Link>
          <Link
            to="/foods"
            className={`hover:text-brand-orange ${
              location.pathname.startsWith("/foods") ? "text-brand-orange" : ""
            }`}
          >
            Menu
          </Link>
          {isAuthenticated && user?.Role === "admin" && (
            <Link
              to="/admin"
              className="flex items-center gap-1 text-brand-green hover:underline"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </Link>
          )}
          {isAuthenticated &&
            (user?.Role === "provider" || user?.Role === "admin") && (
              <Link
                to="/restaurant-dashboard"
                className="flex items-center gap-1 text-brand-orange hover:underline"
              >
                <Store className="h-4 w-4" />
                Partner Studio
              </Link>
            )}
        </nav>

        {/* Search input with live suggestions */}
        <div ref={searchRef} className="relative hidden flex-1 max-w-md md:block">
          <form onSubmit={handleSearchSubmit}>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onFocus={() => {
                if (suggestions.foods.length || suggestions.restaurants.length) {
                  setShowSuggestions(true);
                }
              }}
              placeholder="Search dishes, restaurants..."
              className="w-full rounded-xl border border-zinc-200 bg-slate-50 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-brand-orange focus:bg-white focus:ring-4 focus:ring-brand-orange/10"
            />
          </form>

          {showSuggestions &&
            (suggestions.foods.length > 0 ||
              suggestions.restaurants.length > 0) && (
              <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-xl">
                {suggestions.restaurants.length > 0 && (
                  <div className="p-2">
                    <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Restaurants
                    </p>
                    {suggestions.restaurants.map((r) => (
                      <Link
                        key={r._id}
                        to={`/restaurants/${r._id}`}
                        className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-brand-orangeLight/60"
                      >
                        <img
                          src={r.Image}
                          alt={r.RestaurantName}
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold text-zinc-900">
                            {r.RestaurantName}
                          </p>
                          <p className="text-xs text-zinc-500">{r.City}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {suggestions.foods.length > 0 && (
                  <div className="border-t border-zinc-100 p-2">
                    <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Dishes
                    </p>
                    {suggestions.foods.map((f) => (
                      <Link
                        key={f._id}
                        to={`/foods/${f._id}`}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-brand-orangeLight/60"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={f.image?.[0]}
                            alt={f.name}
                            className="h-8 w-8 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-semibold text-zinc-900">
                              {f.name}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {f.restaurantName?.RestaurantName}
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-brand-orange">
                          ₹{f.price}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated && (
            <>
              <Link
                to="/wishlist"
                title="Wishlist"
                className="hidden rounded-xl p-2 text-zinc-600 hover:bg-zinc-100 hover:text-rose-500 sm:inline-flex"
              >
                <Heart className="h-5 w-5" />
              </Link>

              {/* Notifications bell */}
              <div className="relative">
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="relative rounded-xl p-2 text-zinc-600 hover:bg-zinc-100"
                  title="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-orange text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
                      <span className="text-sm font-bold text-zinc-900">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-xs font-semibold text-brand-orange hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 divide-y divide-zinc-100 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-6 text-center text-xs text-zinc-500">
                          No notifications yet
                        </p>
                      ) : (
                        notifications.slice(0, 8).map((n) => (
                          <div
                            key={n._id}
                            className={`px-4 py-3 text-xs ${
                              n.isRead ? "bg-white" : "bg-brand-orangeLight/40"
                            }`}
                          >
                            <p className="font-bold text-zinc-900">{n.title}</p>
                            <p className="mt-0.5 text-zinc-600">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Cart button */}
          <button
            onClick={() => dispatch(setCartDrawer(true))}
            className="relative flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 transition hover:border-brand-orange hover:text-brand-orange"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalCartCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-orange px-1.5 text-[11px] font-bold text-white">
                {totalCartCount}
              </span>
            )}
          </button>

          {/* Auth / User dropdown */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
              >
                <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-brand-orange text-xs font-bold text-white">
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt={user.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    user?.name?.charAt(0).toUpperCase() || "U"
                  )}
                </div>
                <span className="hidden max-w-[90px] truncate sm:inline">
                  {user?.name?.split(" ")[0]}
                </span>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-zinc-100 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-zinc-100 px-3 py-2">
                    <p className="truncate text-sm font-bold text-zinc-900">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {user?.email}
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-brand-orangeLight px-2 py-0.5 text-[10px] font-bold uppercase text-brand-orange">
                      {user?.Role}
                    </span>
                  </div>

                  <Link
                    to="/profile"
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-slate-50"
                  >
                    <User className="h-4 w-4" />
                    My Profile
                  </Link>
                  <Link
                    to="/orders"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-slate-50"
                  >
                    <ClipboardList className="h-4 w-4" />
                    My Orders
                  </Link>
                  <Link
                    to="/wishlist"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-slate-50"
                  >
                    <Heart className="h-4 w-4" />
                    Wishlist
                  </Link>

                  {user?.Role === "user" && (
                    <Link
                      to="/become-partner"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-brand-green hover:bg-brand-greenLight"
                    >
                      <Store className="h-4 w-4" />
                      Partner With Us
                    </Link>
                  )}

                  {user?.Role === "provider" && (
                    <Link
                      to="/restaurant-dashboard"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-brand-orange hover:bg-brand-orangeLight"
                    >
                      <Store className="h-4 w-4" />
                      Restaurant Dashboard
                    </Link>
                  )}

                  {user?.Role === "admin" && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-brand-green hover:bg-brand-greenLight"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Admin Dashboard
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-secondary px-4 py-2 text-xs">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2 text-xs">
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl p-2 text-zinc-700 hover:bg-zinc-100 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-100 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search dishes, restaurants..."
                className="input-field pl-10"
              />
            </div>
          </form>
          <div className="flex flex-col gap-2 text-sm font-semibold">
            <Link to="/" className="rounded-xl px-3 py-2 hover:bg-slate-50">
              Home
            </Link>
            <Link
              to="/restaurants"
              className="rounded-xl px-3 py-2 hover:bg-slate-50"
            >
              Restaurants
            </Link>
            <Link to="/foods" className="rounded-xl px-3 py-2 hover:bg-slate-50">
              Browse Menu
            </Link>
            {!isAuthenticated && (
              <div className="mt-2 flex gap-2">
                <Link to="/login" className="btn-secondary flex-1">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary flex-1">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
