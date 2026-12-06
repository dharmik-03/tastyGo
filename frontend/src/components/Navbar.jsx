import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Navbar as BsNavbar, Nav, Dropdown, Form } from "react-bootstrap";
import {
  Search,
  ShoppingBag,
  Bell,
  Heart,
  User,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Store,
  ClipboardList,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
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
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState({ foods: [], restaurants: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowSuggestions(false);
  }, [location.pathname]);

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
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/user/logout");
    } catch {
    }
    dispatch(clearCredentials());
    dispatch(showToast("Logged out successfully"));
    navigate("/");
  };

  return (
    <BsNavbar as="header" className="tasty-navbar" expand="lg">
      <div className="container-tasty w-100 d-flex align-items-center justify-content-between gap-3">
        <Link to="/" className="d-flex align-items-center flex-shrink-0">
          <span className="tasty-brand-text">
            Tasty<span className="text-brand-orange">Go</span>
          </span>
        </Link>

        <Nav className="d-none d-lg-flex align-items-center gap-3">
          <Link
            to="/"
            className={`tasty-nav-link ${location.pathname === "/" ? "active" : ""}`}
          >
            Home
          </Link>
          <Link
            to="/restaurants"
            className={`tasty-nav-link ${
              location.pathname.startsWith("/restaurants") ? "active" : ""
            }`}
          >
            Restaurants
          </Link>
          <Link
            to="/foods"
            className={`tasty-nav-link ${
              location.pathname.startsWith("/foods") ? "active" : ""
            }`}
          >
            Menu
          </Link>
          {isAuthenticated && user?.Role === "admin" && (
            <Link to="/admin" className="tasty-nav-link admin-link">
              <LayoutDashboard size={16} />
              Admin
            </Link>
          )}
          {isAuthenticated &&
            (user?.Role === "provider" || user?.Role === "admin") && (
              <Link
                to="/restaurant-dashboard"
                className="tasty-nav-link partner-link"
              >
                <Store size={16} />
                Partner Studio
              </Link>
            )}
        </Nav>

        <div className="navbar-search-wrap d-none d-md-block">
          <Form onSubmit={handleSearchSubmit}>
            <Search size={16} className="input-icon-left" />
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
              className="navbar-search-input"
            />
          </Form>

          {showSuggestions &&
            (suggestions.foods.length > 0 ||
              suggestions.restaurants.length > 0) && (
              <div className="search-suggestions-box">
                {suggestions.restaurants.length > 0 && (
                  <div className="p-2">
                    <p className="suggestion-section-title mb-1">Restaurants</p>
                    {suggestions.restaurants.map((r) => (
                      <Link
                        key={r._id}
                        to={`/restaurants/${r._id}`}
                        className="suggestion-item justify-content-start"
                      >
                        <img
                          src={r.Image}
                          alt={r.RestaurantName}
                          className="suggestion-thumb"
                        />
                        <div>
                          <p className="fw-semibold mb-0">{r.RestaurantName}</p>
                          <p className="text-muted-xs mb-0">{r.City}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {suggestions.foods.length > 0 && (
                  <div className="border-top p-2">
                    <p className="suggestion-section-title mb-1">Dishes</p>
                    {suggestions.foods.map((f) => (
                      <Link
                        key={f._id}
                        to={`/foods/${f._id}`}
                        className="suggestion-item"
                      >
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={f.image?.[0]}
                            alt={f.name}
                            className="suggestion-thumb"
                          />
                          <div>
                            <p className="fw-semibold mb-0">{f.name}</p>
                            <p className="text-muted-xs mb-0">
                              {f.restaurantName?.RestaurantName}
                            </p>
                          </div>
                        </div>
                        <span className="fw-bold text-brand-orange">
                          ₹{f.price}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
        </div>

        <div className="d-flex align-items-center gap-2">
          {isAuthenticated && (
            <>
              <Link
                to="/wishlist"
                title="Wishlist"
                className="nav-icon-btn d-none d-sm-inline-flex"
              >
                <Heart size={20} />
              </Link>

              <Dropdown align="end">
                <Dropdown.Toggle
                  as="button"
                  bsPrefix="nav-icon-btn"
                  className="nav-icon-btn"
                  title="Notifications"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="nav-badge-count">{unreadCount}</span>
                  )}
                </Dropdown.Toggle>

                <Dropdown.Menu className="notif-dropdown-menu">
                  <div className="d-flex align-items-center justify-content-between border-bottom px-3 py-2">
                    <span className="small fw-bold">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="btn btn-link p-0 text-decoration-none text-brand-orange"
                        style={{ fontSize: "0.75rem", fontWeight: 600 }}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="notif-list">
                    {notifications.length === 0 ? (
                      <p className="text-center text-muted-xs p-4 mb-0">
                        No notifications yet
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div
                          key={n._id}
                          className={`notif-item ${n.isRead ? "" : "unread"}`}
                        >
                          <p className="fw-bold mb-0">{n.title}</p>
                          <p className="text-secondary mb-0 mt-1">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </Dropdown.Menu>
              </Dropdown>
            </>
          )}

          <button
            type="button"
            onClick={() => dispatch(setCartDrawer(true))}
            className="cart-trigger-btn"
          >
            <ShoppingBag size={16} />
            <span className="d-none d-sm-inline">Cart</span>
            {totalCartCount > 0 && (
              <span className="cart-count-pill">{totalCartCount}</span>
            )}
          </button>

          {isAuthenticated ? (
            <Dropdown align="end">
              <Dropdown.Toggle
                as="button"
                bsPrefix="user-menu-btn"
                className="user-menu-btn"
              >
                <div className="user-avatar-circle">
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt={user.name}
                      className="w-100 h-100 object-fit-cover"
                    />
                  ) : (
                    user?.name?.charAt(0).toUpperCase() || "U"
                  )}
                </div>
                <span
                  className="d-none d-sm-inline text-truncate"
                  style={{ maxWidth: "90px" }}
                >
                  {user?.name?.split(" ")[0]}
                </span>
              </Dropdown.Toggle>

              <Dropdown.Menu className="tasty-dropdown-menu">
                <div className="border-bottom px-3 py-2 mb-1">
                  <p className="small fw-bold text-truncate mb-0">
                    {user?.name}
                  </p>
                  <p className="text-muted-xs text-truncate mb-1">
                    {user?.email}
                  </p>
                  <span
                    className="tasty-pill tasty-pill-orange text-uppercase"
                    style={{ fontSize: "0.625rem", padding: "0.15rem 0.5rem" }}
                  >
                    {user?.Role}
                  </span>
                </div>

                <Dropdown.Item as={Link} to="/profile" className="tasty-dropdown-item">
                  <User size={16} />
                  My Profile
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/orders" className="tasty-dropdown-item">
                  <ClipboardList size={16} />
                  My Orders
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/wishlist" className="tasty-dropdown-item">
                  <Heart size={16} />
                  Wishlist
                </Dropdown.Item>

                {user?.Role === "user" && (
                  <Dropdown.Item
                    as={Link}
                    to="/become-partner"
                    className="tasty-dropdown-item text-brand-green fw-medium"
                  >
                    <Store size={16} />
                    Partner With Us
                  </Dropdown.Item>
                )}

                {user?.Role === "provider" && (
                  <Dropdown.Item
                    as={Link}
                    to="/restaurant-dashboard"
                    className="tasty-dropdown-item text-brand-orange fw-medium"
                  >
                    <Store size={16} />
                    Restaurant Dashboard
                  </Dropdown.Item>
                )}

                {user?.Role === "admin" && (
                  <Dropdown.Item
                    as={Link}
                    to="/admin"
                    className="tasty-dropdown-item text-brand-green fw-medium"
                  >
                    <LayoutDashboard size={16} />
                    Admin Dashboard
                  </Dropdown.Item>
                )}

                <Dropdown.Item
                  onClick={handleLogout}
                  className="tasty-dropdown-item text-danger fw-medium mt-1"
                >
                  <LogOut size={16} />
                  Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          ) : (
            <div className="d-none d-sm-flex align-items-center gap-2">
              <Link
                to="/login"
                className="btn-tasty-secondary"
                style={{ padding: "0.45rem 1rem", fontSize: "0.75rem" }}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn-tasty-primary"
                style={{ padding: "0.45rem 1rem", fontSize: "0.75rem" }}
              >
                Sign Up
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="nav-icon-btn d-lg-none"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="w-100 border-top bg-white px-3 py-3 d-lg-none">
          <Form onSubmit={handleSearchSubmit} className="mb-3">
            <div className="input-icon-wrap">
              <Search size={16} className="input-icon-left" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search dishes, restaurants..."
                className="tasty-input has-icon-left"
              />
            </div>
          </Form>
          <div className="d-flex flex-column gap-1 small fw-semibold">
            <Link to="/" className="tasty-nav-link rounded-3">
              Home
            </Link>
            <Link to="/restaurants" className="tasty-nav-link rounded-3">
              Restaurants
            </Link>
            <Link to="/foods" className="tasty-nav-link rounded-3">
              Browse Menu
            </Link>
            {isAuthenticated && user?.Role === "admin" && (
              <Link to="/admin" className="tasty-nav-link admin-link rounded-3">
                Admin Dashboard
              </Link>
            )}
            {isAuthenticated &&
              (user?.Role === "provider" || user?.Role === "admin") && (
                <Link
                  to="/restaurant-dashboard"
                  className="tasty-nav-link partner-link rounded-3"
                >
                  Partner Studio
                </Link>
              )}
            {!isAuthenticated && (
              <div className="d-flex gap-2 mt-2">
                <Link to="/login" className="btn-tasty-secondary flex-grow-1">
                  Sign In
                </Link>
                <Link to="/register" className="btn-tasty-primary flex-grow-1">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </BsNavbar>
  );
}
