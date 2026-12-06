import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col, Form } from "react-bootstrap";
import {
  Star,
  Clock,
  Store,
  Plus,
  Minus,
  ShoppingBag,
  Heart,
  ArrowLeft,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import { addToCart, setCartDrawer } from "../store/cartSlice";
import { showToast } from "../store/toastSlice";
import FoodCard from "../components/FoodCard";
import LoadingSpinner from "../components/LoadingSpinner";

export default function FoodDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [food, setFood] = useState(null);
  const [relatedFoods, setRelatedFoods] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function fetchFood() {
      setLoading(true);
      try {
        const res = await api.get(`/food/${id}`);
        setFood(res.data.food);
        setRelatedFoods(res.data.relatedFoods || []);
        setReviews(res.data.reviews || []);
        setSelectedImage(0);
        setQuantity(1);
      } catch (error) {
        dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
      } finally {
        setLoading(false);
      }
    }
    fetchFood();
  }, [id, dispatch]);

  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get("/user/wishlist")
      .then((res) => {
        const ids = (res.data.wishlist || []).map((f) => f._id);
        setIsWishlisted(ids.includes(id));
      })
      .catch(() => {});
  }, [isAuthenticated, id]);

  const handleAddToCart = () => {
    if (!food || !food.isAvailable) return;
    dispatch(addToCart({ food, quantity }));
    dispatch(showToast(`Added ${quantity} × ${food.name} to cart`));
    dispatch(setCartDrawer(true));
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    try {
      const res = await api.post(`/user/wishlist/toggle/${id}`);
      setIsWishlisted(res.data.added);
      dispatch(showToast(res.data.message));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post("/review/add", {
        restaurant: food.restaurantName?._id,
        food: food._id,
        rating,
        comment,
      });
      setReviews((prev) => [res.data.review, ...prev]);
      setComment("");
      dispatch(showToast("Review submitted!"));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading dish details..." />;
  if (!food) return <div className="p-5 text-center">Dish not found.</div>;

  const effectivePrice =
    food.discountPrice && food.discountPrice < food.price
      ? food.discountPrice
      : food.price;

  return (
    <div className="container-tasty py-4">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="btn btn-link text-decoration-none p-0 mb-4 d-inline-flex align-items-center gap-2 small fw-semibold text-secondary"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <Row className="g-5">
        <Col lg={6}>
          <div className="tasty-card overflow-hidden">
            <img
              src={
                food.image?.[selectedImage] ||
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800"
              }
              alt={food.name}
              className="food-detail-main-img"
            />
          </div>
          {food.image?.length > 1 && (
            <div className="d-flex gap-2 mt-3">
              {food.image.map((img, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`food-thumb-btn ${
                    selectedImage === idx ? "active" : ""
                  }`}
                >
                  <img
                    src={img}
                    alt={`${food.name} ${idx + 1}`}
                    style={{ width: "5rem", height: "4rem", objectFit: "cover" }}
                  />
                </button>
              ))}
            </div>
          )}
        </Col>

        <Col lg={6}>
          <div className="d-flex align-items-center gap-2">
            <span
              className={`tasty-pill ${
                food.isVeg !== false ? "tasty-pill-green" : "tasty-pill-red"
              }`}
            >
              <span
                className={`veg-dot ${food.isVeg !== false ? "veg" : "nonveg"}`}
              />
              {food.isVeg !== false ? "Pure Veg" : "Non-Veg"}
            </span>
            {food.category?.name && (
              <span className="tasty-pill tasty-pill-slate text-capitalize">
                {food.category.name}
              </span>
            )}
          </div>

          <h1 className="h2 fw-bold mt-3 mb-2">{food.name}</h1>

          {food.restaurantName && (
            <Link
              to={`/restaurants/${food.restaurantName._id}`}
              className="d-inline-flex align-items-center gap-2 small fw-semibold text-brand-orange"
            >
              <Store size={16} />
              {food.restaurantName.RestaurantName}
            </Link>
          )}

          <div className="d-flex align-items-center gap-4 mt-3 small text-secondary">
            <span className="d-flex align-items-center gap-1 fw-bold text-dark">
              <Star size={16} fill="#fbbf24" color="#fbbf24" />
              {food.rating ? food.rating.toFixed(1) : "4.5"} ({food.numReviews || 0}{" "}
              reviews)
            </span>
            <span className="d-flex align-items-center gap-1">
              <Clock size={16} />
              Prep time: {food.prepTime || "15-20 mins"}
            </span>
          </div>

          <p className="text-muted-sm lh-base mt-4">{food.description}</p>

          <div className="d-flex align-items-baseline gap-3 mt-4">
            <span className="fs-2 fw-bold">₹{effectivePrice}</span>
            {food.discountPrice && food.discountPrice < food.price && (
              <>
                <span className="fs-5 text-muted-sm text-decoration-line-through">
                  ₹{food.price}
                </span>
                <span className="tasty-pill tasty-pill-orange">
                  Save ₹{food.price - food.discountPrice}
                </span>
              </>
            )}
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3 mt-4 pt-2">
            <div className="qty-stepper px-3 py-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="qty-btn"
              >
                <Minus size={16} />
              </button>
              <span
                className="fw-bold text-center"
                style={{ minWidth: "24px" }}
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="qty-btn"
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!food.isAvailable}
              className="btn-tasty-primary flex-grow-1 py-3"
            >
              <ShoppingBag size={16} />
              {food.isAvailable
                ? `Add to Cart • ₹${effectivePrice * quantity}`
                : "Currently Unavailable"}
            </button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              className="btn-tasty-secondary p-3"
              style={{
                borderColor: isWishlisted ? "#fecdd3" : undefined,
                backgroundColor: isWishlisted ? "#fff1f2" : undefined,
                color: isWishlisted ? "#f43f5e" : undefined,
              }}
              title="Wishlist"
            >
              <Heart size={20} fill={isWishlisted ? "#f43f5e" : "none"} />
            </button>
          </div>
        </Col>
      </Row>

      <Row className="g-4 mt-5 pt-3">
        <Col lg={5}>
          <div className="tasty-card p-4">
            <h3 className="h6 fw-bold mb-3">Review this Dish</h3>
            <Form onSubmit={handleReviewSubmit} className="d-flex flex-column gap-3">
              <div className="d-flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => setRating(s)}
                    className="btn btn-link p-1"
                  >
                    <Star
                      size={24}
                      fill={s <= rating ? "#fbbf24" : "none"}
                      color={s <= rating ? "#fbbf24" : "#d4d4d8"}
                    />
                  </button>
                ))}
              </div>
              <Form.Control
                as="textarea"
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write your thoughts on taste and portion..."
                className="tasty-input"
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-tasty-primary w-100"
              >
                {submitting ? "Posting..." : "Post Review"}
              </button>
            </Form>
          </div>
        </Col>

        <Col lg={7}>
          <h3 className="h6 fw-bold mb-3">Dish Reviews ({reviews.length})</h3>
          {reviews.length === 0 ? (
            <div className="tasty-card p-4 text-muted-sm">
              No reviews for this dish yet.
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {reviews.map((rev) => (
                <div key={rev._id} className="tasty-card p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="small fw-bold">
                      {rev.user?.name || "Customer"}
                    </span>
                    <span className="tasty-pill tasty-pill-amber">
                      <Star size={12} fill="#fbbf24" color="#fbbf24" />
                      {rev.rating}
                    </span>
                  </div>
                  <p className="small text-secondary mt-2 mb-0">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </Col>
      </Row>

      {relatedFoods.length > 0 && (
        <div className="mt-5 pt-3">
          <h2 className="h4 fw-bold mb-4">You Might Also Like</h2>
          <Row className="g-4">
            {relatedFoods.map((item) => (
              <Col key={item._id} xs={12} sm={6} lg={3}>
                <FoodCard food={item} />
              </Col>
            ))}
          </Row>
        </div>
      )}
    </div>
  );
}
