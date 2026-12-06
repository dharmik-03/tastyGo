import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import { updateQuantity, removeFromCart, clearCart } from "../store/cartSlice";

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, restaurant } = useSelector((state) => state.cart);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-orangeLight text-brand-orange">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-zinc-900">
          Your Cart is Empty
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Looks like you haven't added any dishes yet.
        </p>
        <Link to="/foods" className="btn-primary mt-6">
          Explore Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900">Your Cart</h1>
          {restaurant && (
            <p className="mt-1 text-sm text-zinc-500">
              Ordering from <span className="font-bold text-zinc-800">{restaurant.RestaurantName}</span>
            </p>
          )}
        </div>
        <button
          onClick={() => dispatch(clearCart())}
          className="btn-secondary text-xs text-red-600"
        >
          Clear Cart
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.foodId}
              className="card-surface flex items-center gap-4 p-4"
            >
              <img
                src={
                  item.image ||
                  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200"
                }
                alt={item.name}
                className="h-20 w-20 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold text-zinc-900">{item.name}</h3>
                <p className="mt-1 text-sm font-semibold text-brand-orange">
                  ₹{item.price} each
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-2 py-1">
                <button
                  onClick={() =>
                    dispatch(
                      updateQuantity({
                        foodId: item.foodId,
                        quantity: item.quantity - 1,
                      })
                    )
                  }
                  className="p-1 hover:bg-zinc-100 rounded"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[20px] text-center text-sm font-bold">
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
                  className="p-1 hover:bg-zinc-100 rounded"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <div className="text-right">
                <p className="font-bold text-zinc-900">
                  ₹{item.price * item.quantity}
                </p>
                <button
                  onClick={() => dispatch(removeFromCart(item.foodId))}
                  className="mt-1 text-xs text-red-500 hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="card-surface p-6">
            <h2 className="text-lg font-bold text-zinc-900">Order Summary</h2>
            <div className="mt-4 space-y-2.5 border-b border-zinc-100 pb-4 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Items Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Delivery & Taxes</span>
                <span className="text-zinc-400">Calculated at checkout</span>
              </div>
            </div>
            <div className="mt-4 flex justify-between text-base font-extrabold">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <button
              onClick={() => navigate("/checkout")}
              className="btn-primary mt-6 w-full py-3"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
