import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col, Form } from "react-bootstrap";
import { Star, Clock, MapPin, Phone, Search, MessageSquare } from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import FoodCard from "../components/FoodCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { showToast } from "../store/toastSlice";

export default function RestaurantDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [restaurant, setRestaurant] = useState(null);
  const [foods, setFoods] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [menuSearch, setMenuSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function loadDetails() {
      setLoading(true);
      try {
        const res = await api.get(`/restaurant/${id}`);
        setRestaurant(res.data.restaurant);
        setFoods(res.data.foods || []);
        setReviews(res.data.reviews || []);
      } catch (error) {
        dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
      } finally {
        setLoading(false);
      }
    }
    loadDetails();
  }, [id, dispatch]);

  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get("/user/wishlist")
      .then((res) => setWishlistIds((res.data.wishlist || []).map((f) => f._id)))
      .catch(() => {});
  }, [isAuthenticated]);

  const handleToggleWishlist = async (foodId) => {
    if (!isAuthenticated) {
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

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      dispatch(
        showToast({ message: "Please sign in to post a review", type: "info" })
      );
      navigate("/login");
      return;
    }
    if (!comment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await api.post("/review/add", {
        restaurant: id,
        rating,
        comment,
      });
      setReviews((prev) => [res.data.review, ...prev]);
      setComment("");
      dispatch(showToast("Review submitted!"));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading restaurant menu..." />;

  if (!restaurant) {
    return (
      <div className="container-tasty py-5 text-center">
        <h2 className="h4 fw-bold">Restaurant not found</h2>
      </div>
    );
  }

  const filteredFoods = foods.filter((f) => {
    const matchesSearch = f.name
      .toLowerCase()
      .includes(menuSearch.trim().toLowerCase());
    const matchesVeg = !vegOnly || f.isVeg !== false;
    return matchesSearch && matchesVeg;
  });

  return (
    <div className="container-tasty py-4">
      <div className="tasty-card overflow-hidden">
        <div className="restaurant-hero-media">
          <img
            src={restaurant.Image}
            alt={restaurant.RestaurantName}
            className="w-100 h-100 object-fit-cover"
          />
          <div className="restaurant-hero-gradient" />

          <div
            className="position-absolute bottom-0 start-0 end-0 p-4 d-flex flex-wrap align-items-end justify-content-between gap-3 text-white"
          >
            <div>
              <span
                className="tasty-pill text-white"
                style={{
                  backgroundColor: restaurant.isOpen
                    ? "var(--brand-green)"
                    : "#3f3f46",
                }}
              >
                {restaurant.isOpen ? "Open Now" : "Closed"}
              </span>
              <h1 className="h2 fw-bold mt-2 mb-1 text-white">
                {restaurant.RestaurantName}
              </h1>
              <p className="small mb-0" style={{ color: "rgba(255,255,255,0.85)" }}>
                {restaurant.cuisines?.join(" • ") || "Multi-Cuisine Kitchen"}
              </p>
            </div>

            <div className="d-flex align-items-center gap-2 rounded-4 bg-white px-3 py-2 text-dark shadow">
              <Star size={20} fill="#fbbf24" color="#fbbf24" />
              <div>
                <p className="fw-bold mb-0 lh-1">
                  {restaurant.rating ? restaurant.rating.toFixed(1) : "New"}
                </p>
                <p className="text-muted-xs mb-0" style={{ fontSize: "0.6875rem" }}>
                  {restaurant.numReviews || 0} reviews
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-top bg-light px-4 py-3 small text-secondary">
          <Row className="g-2">
            <Col md={4} className="d-flex align-items-center gap-2">
              <MapPin size={16} className="text-brand-orange flex-shrink-0" />
              <span>
                {restaurant.Location}, {restaurant.City}, {restaurant.State}
              </span>
            </Col>
            <Col md={4} className="d-flex align-items-center gap-2">
              <Clock size={16} className="text-brand-green flex-shrink-0" />
              <span>
                {restaurant.OpeningTime} – {restaurant.ClosingTime} •{" "}
                {restaurant.deliveryTime || "25-35 mins"}
              </span>
            </Col>
            <Col md={4} className="d-flex align-items-center gap-2">
              <Phone size={16} className="text-brand-orange flex-shrink-0" />
              <span>
                {restaurant.ContactNumber} • Min order ₹{restaurant.minOrder ?? 99}
              </span>
            </Col>
          </Row>
        </div>
      </div>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-5">
        <h2 className="h4 fw-bold mb-0">Menu ({filteredFoods.length})</h2>

        <div className="d-flex flex-wrap align-items-center gap-2 w-100 w-sm-auto" style={{ maxWidth: "24rem" }}>
          <div className="input-icon-wrap flex-grow-1">
            <Search size={16} className="input-icon-left" />
            <Form.Control
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Search e.g. Margherita, Tiramisu..."
              className="tasty-input has-icon-left tasty-input-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setVegOnly(!vegOnly)}
            className="btn-tasty-secondary flex-shrink-0"
            style={{
              padding: "0.45rem 0.9rem",
              fontSize: "0.75rem",
              borderColor: vegOnly ? "var(--brand-green)" : undefined,
              backgroundColor: vegOnly ? "var(--brand-green-light)" : undefined,
              color: vegOnly ? "var(--brand-green)" : undefined,
            }}
          >
            <span className="veg-dot veg" />
            Veg Only
          </button>
        </div>
      </div>

      {filteredFoods.length === 0 ? (
        <div className="tasty-card mt-4 p-5 text-center text-muted-sm">
          No matching dishes in this restaurant.
        </div>
      ) : (
        <Row className="g-4 mt-1">
          {filteredFoods.map((item) => (
            <Col key={item._id} xs={12} sm={6} lg={3}>
              <FoodCard
                food={{ ...item, restaurantName: restaurant }}
                isWishlisted={wishlistIds.includes(item._id)}
                onToggleWishlist={handleToggleWishlist}
              />
            </Col>
          ))}
        </Row>
      )}

      <Row className="g-4 mt-5 pt-3">
        <Col lg={5}>
          <div className="tasty-card p-4">
            <h3 className="h6 fw-bold d-flex align-items-center gap-2 mb-1">
              <MessageSquare size={18} className="text-brand-orange" />
              Rate & Review
            </h3>
            <p className="text-muted-xs mb-4">
              Share your experience with {restaurant.RestaurantName}
            </p>

            <Form onSubmit={handleReviewSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label-xs">Your Rating</label>
                <div className="d-flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="btn btn-link p-1"
                    >
                      <Star
                        size={24}
                        fill={star <= rating ? "#fbbf24" : "none"}
                        color={star <= rating ? "#fbbf24" : "#d4d4d8"}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="form-label-xs">Your Review</label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How was the food quality, packaging, and taste?"
                  className="tasty-input"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="btn-tasty-primary w-100"
              >
                {submittingReview ? "Posting..." : "Submit Review"}
              </button>
            </Form>
          </div>
        </Col>

        <Col lg={7}>
          <h3 className="h5 fw-bold mb-3">
            Customer Reviews ({reviews.length})
          </h3>
          {reviews.length === 0 ? (
            <div className="tasty-card p-4 text-center text-muted-sm">
              No reviews yet. Be the first to review!
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {reviews.map((rev) => (
                <div key={rev._id} className="tasty-card p-4">
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center fw-bold small"
                        style={{
                          width: "2.25rem",
                          height: "2.25rem",
                          backgroundColor: "var(--brand-orange-light)",
                          color: "var(--brand-orange)",
                        }}
                      >
                        {rev.user?.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <div>
                        <p className="small fw-bold mb-0">
                          {rev.user?.name || "Customer"}
                        </p>
                        <p
                          className="text-muted-xs mb-0"
                          style={{ fontSize: "0.6875rem" }}
                        >
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="tasty-pill tasty-pill-amber">
                      <Star size={12} fill="#fbbf24" color="#fbbf24" />
                      {rev.rating}
                    </span>
                  </div>
                  <p className="small text-secondary mt-3 mb-0">{rev.comment}</p>
                  {rev.reply && (
                    <div className="mt-3 rounded-3 border bg-light p-3 small">
                      <p className="fw-bold text-brand-orange mb-1">
                        Restaurant Reply:
                      </p>
                      <p className="text-secondary mb-0">{rev.reply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Col>
      </Row>
    </div>
  );
}
