import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Row, Col } from "react-bootstrap";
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
    <div className="container-tasty py-5">
      <h1 className="h2 fw-bold mb-1">Your Wishlist</h1>
      <p className="text-muted-sm mb-4">
        Dishes you've saved for quick reordering
      </p>

      {wishlist.length === 0 ? (
        <div className="tasty-card p-5 text-center">
          <Heart size={48} className="text-secondary opacity-50 mx-auto" />
          <h3 className="h5 fw-bold mt-3">Nothing saved yet</h3>
          <p className="text-muted-sm mt-1">
            Tap the heart icon on any dish to keep it in your favorites.
          </p>
          <Link to="/foods" className="btn-tasty-primary mt-3">
            Explore Dishes
          </Link>
        </div>
      ) : (
        <Row className="g-4">
          {wishlist.map((food) => (
            <Col key={food._id} xs={12} sm={6} lg={3}>
              <FoodCard
                food={food}
                isWishlisted={true}
                onToggleWishlist={handleToggle}
              />
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
