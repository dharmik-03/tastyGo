import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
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
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-cardHover">
      <Link to={`/foods/${food._id}`} className="relative block h-44 overflow-hidden bg-zinc-100">
        <img
          src={food.image?.[0] || FALLBACK_FOOD}
          alt={food.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Veg / Non-Veg indicator */}
        <div
          title={food.isVeg !== false ? "Vegetarian" : "Non-Vegetarian"}
          className="absolute left-3 top-3 flex h-6 w-6 items-center justify-center rounded-md bg-white/95 shadow-sm"
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              food.isVeg !== false ? "bg-brand-green" : "bg-red-600"
            }`}
          />
        </div>

        {/* Discount badge */}
        {food.discountPrice && food.discountPrice < food.price && (
          <span className="absolute bottom-3 left-3 rounded-full bg-brand-orange px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
            {Math.round(((food.price - food.discountPrice) / food.price) * 100)}% OFF
          </span>
        )}

        {!food.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-zinc-900">
              Currently Unavailable
            </span>
          </div>
        )}
      </Link>

      {/* Wishlist heart */}
      {onToggleWishlist && (
        <button
          onClick={() => onToggleWishlist(food._id)}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 hidden"
        />
      )}

      <div className="relative flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/foods/${food._id}`} className="flex-1">
            <h3 className="line-clamp-1 text-base font-bold text-zinc-900 group-hover:text-brand-orange">
              {food.name}
            </h3>
          </Link>

          {onToggleWishlist && (
            <button
              onClick={() => onToggleWishlist(food._id)}
              title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className="rounded-full p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-500"
            >
              <Heart
                className={`h-4 w-4 ${
                  isWishlisted ? "fill-rose-500 text-rose-500" : ""
                }`}
              />
            </button>
          )}
        </div>

        <p className="mt-0.5 text-xs font-medium text-zinc-500">
          {food.restaurantName?.RestaurantName || "TastyGo Partner"}
        </p>

        <p className="mt-2 line-clamp-2 text-xs text-zinc-500">
          {food.description}
        </p>

        <div className="mt-3 flex items-center gap-3 text-xs text-zinc-500">
          <span className="flex items-center gap-1 font-semibold text-zinc-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {food.rating ? food.rating.toFixed(1) : "4.5"}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-zinc-400" />
            {food.prepTime || "15-20 mins"}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-zinc-900">
              ₹{effectivePrice}
            </span>
            {food.discountPrice && food.discountPrice < food.price && (
              <span className="text-xs text-zinc-400 line-through">
                ₹{food.price}
              </span>
            )}
          </div>

          {inCart ? (
            <div className="flex items-center gap-2 rounded-xl border border-brand-orange bg-brand-orangeLight px-2 py-1">
              <button
                onClick={() =>
                  dispatch(
                    updateQuantity({
                      foodId: food._id,
                      quantity: inCart.quantity - 1,
                    })
                  )
                }
                className="rounded-lg p-1 text-brand-orange hover:bg-white"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[18px] text-center text-sm font-bold text-brand-orange">
                {inCart.quantity}
              </span>
              <button
                onClick={() =>
                  dispatch(
                    updateQuantity({
                      foodId: food._id,
                      quantity: inCart.quantity + 1,
                    })
                  )
                }
                className="rounded-lg p-1 text-brand-orange hover:bg-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              disabled={!food.isAvailable}
              className="btn-primary px-3.5 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
