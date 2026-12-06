import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Star,
  Clock,
  MapPin,
  Phone,
  Search,
  MessageSquare,
} from "lucide-react";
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

  // Review form state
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
      dispatch(showToast({ message: "Please sign in to post a review", type: "info" }));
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
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold">Restaurant not found</h2>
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Restaurant Hero Banner */}
      <div className="overflow-hidden rounded-3xl border border-zinc-100 bg-white shadow-card">
        <div className="relative h-60 sm:h-72">
          <img
            src={restaurant.Image}
            alt={restaurant.RestaurantName}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-white">
            <div>
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                  restaurant.isOpen ? "bg-brand-green" : "bg-zinc-700"
                }`}
              >
                {restaurant.isOpen ? "Open Now" : "Closed"}
              </span>
              <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
                {restaurant.RestaurantName}
              </h1>
              <p className="mt-1 text-sm text-white/85">
                {restaurant.cuisines?.join(" • ") || "Multi-Cuisine Kitchen"}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-2.5 text-zinc-900 shadow-lg">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
              <div>
                <p className="text-base font-extrabold leading-none">
                  {restaurant.rating ? restaurant.rating.toFixed(1) : "New"}
                </p>
                <p className="text-[11px] text-zinc-500">
                  {restaurant.numReviews || 0} reviews
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-zinc-100 bg-slate-50/70 px-6 py-4 text-sm text-zinc-600 sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-orange shrink-0" />
            <span>
              {restaurant.Location}, {restaurant.City}, {restaurant.State}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-brand-green shrink-0" />
            <span>
              {restaurant.OpeningTime} – {restaurant.ClosingTime} •{" "}
              {restaurant.deliveryTime || "25-35 mins"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-brand-orange shrink-0" />
            <span>
              {restaurant.ContactNumber} • Min order ₹{restaurant.minOrder ?? 99}
            </span>
          </div>
        </div>
      </div>

      {/* Menu Section */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-extrabold text-zinc-900">
          Menu ({filteredFoods.length})
        </h2>

        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="relative flex-1 sm:w-64 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Search e.g. Margherita, Tiramisu..."
              className="input-field py-2 pl-10"
            />
          </div>
          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${
              vegOnly
                ? "border-brand-green bg-brand-greenLight text-brand-green"
                : "border-zinc-200 bg-white text-zinc-600"
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-brand-green" />
            Veg Only
          </button>
        </div>
      </div>

      {filteredFoods.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-zinc-100 bg-white p-12 text-center text-sm text-zinc-500">
          No matching dishes in this restaurant.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredFoods.map((item) => (
            <FoodCard
              key={item._id}
              food={{ ...item, restaurantName: restaurant }}
              isWishlisted={wishlistIds.includes(item._id)}
              onToggleWishlist={handleToggleWishlist}
            />
          ))}
        </div>
      )}

      {/* Reviews Section */}
      <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="card-surface p-6">
            <h3 className="flex items-center gap-2 text-lg font-bold text-zinc-900">
              <MessageSquare className="h-5 w-5 text-brand-orange" />
              Rate & Review
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              Share your experience with {restaurant.RestaurantName}
            </p>

            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-zinc-700">
                  Your Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="rounded-lg p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-zinc-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-zinc-700">
                  Your Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How was the food quality, packaging, and taste?"
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="btn-primary w-full"
              >
                {submittingReview ? "Posting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <h3 className="text-xl font-extrabold text-zinc-900">
            Customer Reviews ({reviews.length})
          </h3>

          {reviews.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-zinc-500">
              No reviews yet. Be the first to review!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="card-surface p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-orangeLight text-sm font-bold text-brand-orange">
                      {rev.user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-zinc-900">
                        {rev.user?.name || "Customer"}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {rev.rating}
                  </div>
                </div>
                <p className="mt-3 text-sm text-zinc-700">{rev.comment}</p>
                {rev.reply && (
                  <div className="mt-3 rounded-xl border border-zinc-100 bg-slate-50 p-3 text-xs">
                    <p className="font-bold text-brand-orange">
                      Restaurant Reply:
                    </p>
                    <p className="mt-0.5 text-zinc-600">{rev.reply}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
