import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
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
  if (!food) return <div className="p-16 text-center">Dish not found.</div>;

  const effectivePrice =
    food.discountPrice && food.discountPrice < food.price
      ? food.discountPrice
      : food.price;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-brand-orange"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Image gallery */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-zinc-100 bg-white shadow-card">
            <img
              src={
                food.image?.[selectedImage] ||
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800"
              }
              alt={food.name}
              className="h-80 w-full object-cover sm:h-[420px]"
            />
          </div>
          {food.image?.length > 1 && (
            <div className="mt-3 flex gap-3">
              {food.image.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`overflow-hidden rounded-xl border-2 ${
                    selectedImage === idx
                      ? "border-brand-orange"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${food.name} ${idx + 1}`}
                    className="h-16 w-20 object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-6">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                food.isVeg !== false
                  ? "bg-brand-greenLight text-brand-green"
                  : "bg-red-50 text-red-600"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  food.isVeg !== false ? "bg-brand-green" : "bg-red-600"
                }`}
              />
              {food.isVeg !== false ? "Pure Veg" : "Non-Veg"}
            </span>
            {food.category?.name && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-zinc-700">
                {food.category.name}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-zinc-900">
            {food.name}
          </h1>

          {food.restaurantName && (
            <Link
              to={`/restaurants/${food.restaurantName._id}`}
              className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-brand-orange hover:underline"
            >
              <Store className="h-4 w-4" />
              {food.restaurantName.RestaurantName}
            </Link>
          )}

          <div className="mt-4 flex items-center gap-5 text-sm text-zinc-600">
            <span className="flex items-center gap-1 font-bold text-zinc-900">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {food.rating ? food.rating.toFixed(1) : "4.5"} ({food.numReviews || 0}{" "}
              reviews)
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-zinc-400" />
              Prep time: {food.prepTime || "15-20 mins"}
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-zinc-600">
            {food.description}
          </p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-zinc-900">
              ₹{effectivePrice}
            </span>
            {food.discountPrice && food.discountPrice < food.price && (
              <>
                <span className="text-lg text-zinc-400 line-through">
                  ₹{food.price}
                </span>
                <span className="rounded-full bg-brand-orangeLight px-3 py-1 text-xs font-bold text-brand-orange">
                  Save ₹{food.price - food.discountPrice}
                </span>
              </>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="rounded-lg p-1 hover:bg-zinc-100"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[24px] text-center font-bold">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="rounded-lg p-1 hover:bg-zinc-100"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!food.isAvailable}
              className="btn-primary flex-1 py-3"
            >
              <ShoppingBag className="h-4 w-4" />
              {food.isAvailable
                ? `Add to Cart • ₹${effectivePrice * quantity}`
                : "Currently Unavailable"}
            </button>

            <button
              onClick={handleToggleWishlist}
              className={`rounded-xl border p-3 transition ${
                isWishlisted
                  ? "border-rose-200 bg-rose-50 text-rose-500"
                  : "border-zinc-200 bg-white text-zinc-500 hover:text-rose-500"
              }`}
              title="Wishlist"
            >
              <Heart className={`h-5 w-5 ${isWishlisted ? "fill-rose-500" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="card-surface p-6 lg:col-span-5">
          <h3 className="text-lg font-bold text-zinc-900">Review this Dish</h3>
          <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <button type="button" key={s} onClick={() => setRating(s)}>
                  <Star
                    className={`h-6 w-6 ${
                      s <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-zinc-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your thoughts on taste and portion..."
              className="input-field"
            />
            <button disabled={submitting} className="btn-primary w-full">
              {submitting ? "Posting..." : "Post Review"}
            </button>
          </form>
        </div>

        <div className="space-y-3 lg:col-span-7">
          <h3 className="text-lg font-bold text-zinc-900">
            Dish Reviews ({reviews.length})
          </h3>
          {reviews.length === 0 ? (
            <div className="card-surface p-6 text-sm text-zinc-500">
              No reviews for this dish yet.
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="card-surface p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-zinc-900">
                    {rev.user?.name || "Customer"}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {rev.rating}
                  </span>
                </div>
                <p className="mt-2 text-sm text-zinc-600">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Related Foods */}
      {relatedFoods.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-extrabold text-zinc-900">
            You Might Also Like
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedFoods.map((item) => (
              <FoodCard key={item._id} food={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
