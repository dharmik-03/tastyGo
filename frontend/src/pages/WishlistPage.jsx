import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Heart } from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import FoodCard from "../components/FoodCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { showToast } from "../store/toastSlice";

export default function WishlistPage() {
  const dispatch = useDispatch();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    try {
      const res = await api.get("/user/wishlist");
      setWishlist(res.data.wishlist || []);
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleToggle = async (foodId) => {
    try {
      const res = await api.post(`/user/wishlist/toggle/${foodId}`);
      dispatch(showToast(res.data.message));
      setWishlist((prev) => prev.filter((item) => item._id !== foodId));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  if (loading) return <LoadingSpinner text="Loading your saved dishes..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-zinc-900">Your Wishlist</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Dishes you've saved for quick reordering
      </p>

      {wishlist.length === 0 ? (
        <div className="card-surface mt-8 p-14 text-center">
          <Heart className="mx-auto h-12 w-12 text-zinc-300" />
          <h3 className="mt-4 text-lg font-bold text-zinc-900">
            Nothing saved yet
          </h3>
          <p className="mt-1 text-sm text-zinc-500">
            Tap the heart icon on any dish to keep it in your favorites.
          </p>
          <Link to="/foods" className="btn-primary mt-6">
            Explore Dishes
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.map((food) => (
            <FoodCard
              key={food._id}
              food={food}
              isWishlisted={true}
              onToggleWishlist={handleToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}
