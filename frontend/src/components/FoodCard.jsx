import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Card } from "react-bootstrap";
import { Heart, Plus, Minus, Star, Clock } from "lucide-react";
import { addToCart, updateQuantity, setCartDrawer } from "../store/cartSlice";
import { showToast } from "../store/toastSlice";

const FALLBACK_FOOD =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80";

export default function FoodCard({ food, isWishlisted = false, onToggleWishlist }) {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  const cartRestaurant = useSelector((state) => state.cart.restaurant);

  const inCart = cartItems.find((i) => i.foodId === food._id);
  const effectivePrice =
    food.discountPrice && food.discountPrice < food.price
      ? food.discountPrice
      : food.price;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!food.isAvailable) return;

    const restId =
      typeof food.restaurantName === "object"
        ? food.restaurantName?._id
        : food.restaurantName;

    if (
      cartRestaurant &&
      cartRestaurant._id !== restId &&
      cartItems.length > 0
    ) {
      dispatch(
        showToast({
          message: `Switched cart to ${food.restaurantName?.RestaurantName || "new restaurant"}`,
          type: "info",
        })
      );
    } else {
      dispatch(showToast(`${food.name} added to cart`));
    }

    dispatch(addToCart({ food, quantity: 1 }));
    dispatch(setCartDrawer(true));
  };

  return (
    <Card className="food-card border-0">
      <Link to={`/foods/${food._id}`} className="food-card-media">
        <img
          src={food.image?.[0] || FALLBACK_FOOD}
          alt={food.name}
          className="card-zoom-img"
          loading="lazy"
        />

        <div
          title={food.isVeg !== false ? "Vegetarian" : "Non-Vegetarian"}
          className="veg-indicator-box"
        >
          <span
            className={`veg-dot ${food.isVeg !== false ? "veg" : "nonveg"}`}
          />
        </div>

        {food.discountPrice && food.discountPrice < food.price && (
          <span className="discount-badge-overlay">
            {Math.round(((food.price - food.discountPrice) / food.price) * 100)}% OFF
          </span>
        )}

        {!food.isAvailable && (
          <div className="unavailable-overlay">
            <span className="tasty-pill bg-white text-dark">
              Currently Unavailable
            </span>
          </div>
        )}
      </Link>

      <Card.Body className="p-3 d-flex flex-column flex-grow-1">
        <div className="d-flex align-items-start justify-content-between gap-2">
          <Link to={`/foods/${food._id}`} className="flex-grow-1 min-w-0">
            <h3 className="card-title-link mb-0">{food.name}</h3>
          </Link>

          {onToggleWishlist && (
            <button
              type="button"
              onClick={() => onToggleWishlist(food._id)}
              title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className="wishlist-icon-btn"
            >
              <Heart
                size={16}
                fill={isWishlisted ? "#f43f5e" : "none"}
                color={isWishlisted ? "#f43f5e" : "currentColor"}
              />
            </button>
          )}
        </div>

        <p className="text-muted-xs fw-medium mt-1 mb-0">
          {food.restaurantName?.RestaurantName || "TastyGo Partner"}
        </p>

        <p className="text-muted-xs line-clamp-2-text mt-2 mb-0">
          {food.description}
        </p>

        <div className="d-flex align-items-center gap-3 mt-3 text-muted-xs">
          <span className="d-flex align-items-center gap-1 fw-semibold text-dark">
            <Star size={14} fill="#fbbf24" color="#fbbf24" />
            {food.rating ? food.rating.toFixed(1) : "4.5"}
          </span>
          <span className="d-flex align-items-center gap-1">
            <Clock size={14} />
            {food.prepTime || "15-20 mins"}
          </span>
        </div>

        <div className="mt-auto pt-3 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-baseline gap-2">
            <span className="fs-5 fw-bold text-dark">₹{effectivePrice}</span>
            {food.discountPrice && food.discountPrice < food.price && (
              <span className="text-muted-xs text-decoration-line-through">
                ₹{food.price}
              </span>
            )}
          </div>

          {inCart ? (
            <div className="qty-stepper orange">
              <button
                type="button"
                onClick={() =>
                  dispatch(
                    updateQuantity({
                      foodId: food._id,
                      quantity: inCart.quantity - 1,
                    })
                  )
                }
                className="qty-btn"
              >
                <Minus size={14} />
              </button>
              <span
                className="fw-bold small text-center"
                style={{ minWidth: "18px" }}
              >
                {inCart.quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  dispatch(
                    updateQuantity({
                      foodId: food._id,
                      quantity: inCart.quantity + 1,
                    })
                  )
                }
                className="qty-btn"
              >
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              disabled={!food.isAvailable}
              className="btn-tasty-primary"
              style={{ padding: "0.45rem 0.9rem", fontSize: "0.75rem" }}
            >
              <Plus size={14} />
              Add
            </button>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}
