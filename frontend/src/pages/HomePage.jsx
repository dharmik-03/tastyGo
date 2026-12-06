import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col, Form } from "react-bootstrap";
import {
  Search,
  Sparkles,
  Clock,
  ShieldCheck,
  Tag,
  ArrowRight,
  Store,
  Flame,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import RestaurantCard from "../components/RestaurantCard";
import FoodCard from "../components/FoodCard";
import { CardSkeletonGrid } from "../components/LoadingSpinner";
import { showToast } from "../store/toastSlice";

export default function HomePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [categories, setCategories] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroSearch, setHeroSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true);
      try {
        const [catRes, restRes, foodRes, couponRes] = await Promise.all([
          api.get("/category/all"),
          api.get("/restaurant/getAllrestaurant?limit=8&sort=rating&order=desc"),
          api.get("/food/allFood?limit=8&sort=rating&order=desc"),
          api.get("/coupon/active"),
        ]);

        setCategories(catRes.data.categories || []);
        setRestaurants(restRes.data.restaurant || []);
        setFoods(foodRes.data.foods || []);
        setCoupons(couponRes.data.coupons || []);
      } catch (error) {
        dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
      } finally {
        setLoading(false);
      }
    }

    loadHomeData();
  }, [dispatch]);

  useEffect(() => {
    if (!isAuthenticated) {
      setWishlistIds([]);
      return;
    }
    api
      .get("/user/wishlist")
      .then((res) => {
        setWishlistIds((res.data.wishlist || []).map((item) => item._id));
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (!heroSearch.trim()) {
      navigate("/foods");
      return;
    }
    navigate(`/foods?search=${encodeURIComponent(heroSearch.trim())}`);
  };

  const handleToggleWishlist = async (foodId) => {
    if (!isAuthenticated) {
      dispatch(
        showToast({ message: "Please sign in to save favorites", type: "info" })
      );
      navigate("/login");
      return;
    }
    try {
      const res = await api.post(`/user/wishlist/toggle/${foodId}`);
      setWishlistIds(res.data.wishlist || []);
      dispatch(showToast(res.data.message));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const displayedFoods = vegOnly
    ? foods.filter((f) => f.isVeg !== false)
    : foods;

  return (
    <div>
      <section className="hero-section">
        <div className="container-tasty">
          <Row className="align-items-center g-5">
            <Col lg={7}>
              <div className="hero-badge">
                <Sparkles size={14} />
                Hot, Fresh & Delivered Under 30 Mins
              </div>

              <h1 className="hero-title">
                Craving Something{" "}
                <span className="text-brand-orange">Delicious</span> Today?
              </h1>

              <p
                className="mt-3 text-secondary lh-base fs-6"
                style={{ maxWidth: "36rem" }}
              >
                Explore authentic local restaurants, freshly cooked thalis,
                wood-fired pizzas, and street-food favorites — delivered right
                to your doorstep.
              </p>

              <Form onSubmit={handleHeroSearch} className="hero-search-box">
                <div className="input-icon-wrap flex-grow-1">
                  <Search size={18} className="input-icon-left" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search burgers, pasta, pizza, grill..."
                    className="hero-search-input"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-tasty-primary py-2 px-4"
                  style={{ height: "2.75rem" }}
                >
                  Find Food
                </button>
              </Form>

              <div className="d-flex flex-wrap align-items-center gap-4 mt-4 text-muted-xs fw-semibold">
                <span className="d-flex align-items-center gap-2">
                  <Clock size={16} className="text-brand-orange" />
                  25-Min Avg Delivery
                </span>
                <span className="d-flex align-items-center gap-2">
                  <ShieldCheck size={16} className="text-brand-green" />
                  100% Hygienic Kitchens
                </span>
                <span className="d-flex align-items-center gap-2">
                  <Tag size={16} className="text-brand-orange" />
                  Exclusive Daily Coupons
                </span>
              </div>
            </Col>

            <Col lg={5}>
              <div className="position-relative">
                <Row className="g-3">
                  <Col xs={6}>
                    <img
                      src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80"
                      alt="Fresh pizza"
                      className="hero-collage-img"
                    />
                  </Col>
                  <Col xs={6}>
                    <img
                      src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80"
                      alt="Authentic Indian thali"
                      className="hero-collage-img mt-4"
                    />
                  </Col>
                </Row>

                <div className="hero-rating-float">
                  <p className="text-muted-xs fw-medium mb-0">
                    Customer Rating
                  </p>
                  <p className="fs-5 fw-bold mb-0">
                    4.8 ★{" "}
                    <span className="small fw-semibold text-brand-green">
                      Verified
                    </span>
                  </p>
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </section>

      {coupons.length > 0 && (
        <section className="container-tasty mt-4">
          <div className="coupons-strip">
            <span
              className="tasty-pill text-white"
              style={{ backgroundColor: "var(--brand-green)" }}
            >
              <Tag size={14} />
              Live Offers
            </span>
            <div className="d-flex flex-wrap gap-2">
              {coupons.map((c) => (
                <button
                  type="button"
                  key={c._id}
                  onClick={() => {
                    navigator.clipboard?.writeText(c.code);
                    dispatch(showToast(`Coupon ${c.code} copied!`));
                  }}
                  className="coupon-chip-btn"
                >
                  Use{" "}
                  <span className="fw-bold text-brand-green">{c.code}</span> —{" "}
                  {c.description ||
                    `${c.discountValue}${c.discountType === "percentage" ? "%" : "₹"} off`}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container-tasty mt-5 pt-2">
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <h2 className="h4 fw-bold mb-1">Explore by Category</h2>
            <p className="text-muted-sm mb-0">
              Pick a cuisine to jump straight to your favorite flavors
            </p>
          </div>
          <Link
            to="/foods"
            className="d-flex align-items-center gap-1 small fw-bold text-brand-orange"
          >
            All Dishes <ArrowRight size={16} />
          </Link>
        </div>

        <div className="categories-grid mt-4">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/foods?category=${cat._id}`}
              className="category-card"
            >
              <div className="category-avatar">
                <img
                  src={
                    cat.image ||
                    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300"
                  }
                  alt={cat.name}
                  className="w-100 h-100 object-fit-cover"
                />
              </div>
              <span className="mt-3 text-muted-xs fw-bold text-capitalize text-dark">
                {cat.name}
              </span>
              <span style={{ fontSize: "0.6875rem", color: "var(--text-subtle)" }}>
                {cat.foodCount || 0} items
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-tasty mt-5 pt-3">
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <h2 className="h4 fw-bold mb-1">Top Rated Restaurants</h2>
            <p className="text-muted-sm mb-0">
              Handpicked kitchens loved by foodies near you
            </p>
          </div>
          <Link
            to="/restaurants"
            className="d-flex align-items-center gap-1 small fw-bold text-brand-orange"
          >
            View All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="mt-4">
          {loading ? (
            <CardSkeletonGrid count={4} />
          ) : restaurants.length === 0 ? (
            <div className="tasty-card p-5 text-center text-muted-sm">
              No restaurants available yet.
            </div>
          ) : (
            <Row className="g-4">
              {restaurants.slice(0, 4).map((rest) => (
                <Col key={rest._id} xs={12} sm={6} lg={3}>
                  <RestaurantCard restaurant={rest} />
                </Col>
              ))}
            </Row>
          )}
        </div>
      </section>

      <section className="container-tasty mt-5 pt-3">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <div className="d-flex align-items-center gap-2">
              <Flame size={24} className="text-brand-orange" />
              <h2 className="h4 fw-bold mb-0">Popular Dishes Right Now</h2>
            </div>
            <p className="text-muted-sm mb-0 mt-1">
              Order bestsellers freshly prepared by top chefs
            </p>
          </div>

          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              onClick={() => setVegOnly(!vegOnly)}
              className="btn-tasty-secondary"
              style={{
                padding: "0.45rem 0.9rem",
                fontSize: "0.75rem",
                borderColor: vegOnly ? "var(--brand-green)" : undefined,
                backgroundColor: vegOnly ? "var(--brand-green-light)" : undefined,
                color: vegOnly ? "var(--brand-green)" : undefined,
              }}
            >
              <span className="veg-dot veg" />
              Pure Veg Only
            </button>
            <Link
              to="/foods"
              className="d-flex align-items-center gap-1 small fw-bold text-brand-orange"
            >
              Full Menu <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div className="mt-4">
          {loading ? (
            <CardSkeletonGrid count={8} />
          ) : (
            <Row className="g-4">
              {displayedFoods.map((item) => (
                <Col key={item._id} xs={12} sm={6} lg={3}>
                  <FoodCard
                    food={item}
                    isWishlisted={wishlistIds.includes(item._id)}
                    onToggleWishlist={handleToggleWishlist}
                  />
                </Col>
              ))}
            </Row>
          )}
        </div>
      </section>

      <section className="container-tasty mt-5 pt-4">
        <div className="partner-cta-banner">
          <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-4">
            <div style={{ maxWidth: "36rem" }}>
              <span
                className="tasty-pill text-brand-orange"
                style={{ backgroundColor: "rgba(255, 90, 31, 0.2)" }}
              >
                <Store size={14} />
                For Restaurant Owners
              </span>
              <h2 className="h3 fw-bold mt-3 mb-2 text-white">
                Grow Your Kitchen With TastyGo
              </h2>
              <p className="small mb-0" style={{ color: "#d4d4d8" }}>
                List your restaurant, manage your digital menu, accept orders in
                real time, and track earnings from one powerful Partner Studio.
              </p>
            </div>
            <Link to="/become-partner" className="btn-tasty-primary px-4 py-3">
              Register Your Restaurant
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
