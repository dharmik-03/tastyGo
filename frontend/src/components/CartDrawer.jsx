import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import {
  setCartDrawer,
  updateQuantity,
  removeFromCart,
  clearCart,
} from "../store/cartSlice";

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, restaurant, isDrawerOpen } = useSelector((state) => state.cart);

  if (!isDrawerOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleCheckout = () => {
    dispatch(setCartDrawer(false));
    navigate("/checkout");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-orangeLight text-brand-orange">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900">Your Cart</h2>
              {restaurant && (
                <p className="text-xs text-zinc-500">{restaurant.RestaurantName}</p>
              )}
            </div>
          </div>
          <button
            onClick={() => dispatch(setCartDrawer(false))}
            className="rounded-xl p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-orangeLight text-brand-orange">
                <ShoppingBag className="h-9 w-9" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-zinc-900">
                Your cart is empty
              </h3>
              <p className="mt-1 max-w-xs text-sm text-zinc-500">
                Explore delicious dishes from nearby restaurants and add them to your cart.
              </p>
              <button
                onClick={() => {
                  dispatch(setCartDrawer(false));
                  navigate("/foods");
                }}
                className="btn-primary mt-6"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.foodId}
                  className="flex items-center gap-3 rounded-2xl border border-zinc-100 bg-slate-50/70 p-3"
                >
                  <img
                    src={
                      item.image ||
                      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200"
                    }
                    alt={item.name}
                    className="h-16 w-16 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-zinc-900">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-brand-orange">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-1.5 py-1">
                    <button
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            foodId: item.foodId,
                            quantity: item.quantity - 1,
                          })
                        )
                      }
                      className="rounded-lg p-1 text-zinc-600 hover:bg-zinc-100"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[18px] text-center text-xs font-bold">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            foodId: item.foodId,
                            quantity: item.quantity + 1,
                          })
                        )
                      }
                      className="rounded-lg p-1 text-zinc-600 hover:bg-zinc-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => dispatch(removeFromCart(item.foodId))}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-zinc-100 bg-white p-6">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="text-zinc-500">Items Subtotal</span>
              <span className="text-lg font-extrabold text-zinc-900">
                ₹{subtotal}
              </span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => dispatch(clearCart())}
                className="btn-secondary px-4"
              >
                Clear
              </button>
              <button onClick={handleCheckout} className="btn-primary flex-1">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
