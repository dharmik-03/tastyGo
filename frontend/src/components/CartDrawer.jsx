import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Offcanvas } from "react-bootstrap";
import { ShoppingBag, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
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

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleCheckout = () => {
    dispatch(setCartDrawer(false));
    navigate("/checkout");
  };

  return (
    <Offcanvas
      show={isDrawerOpen}
      onHide={() => dispatch(setCartDrawer(false))}
      placement="end"
      style={{ maxWidth: "28rem", width: "100%" }}
    >
      <Offcanvas.Header closeButton className="border-bottom px-4 py-3">
        <div className="d-flex align-items-center gap-2">
          <div
            className="d-flex align-items-center justify-content-center rounded-3"
            style={{
              width: "2.25rem",
              height: "2.25rem",
              backgroundColor: "var(--brand-orange-light)",
              color: "var(--brand-orange)",
            }}
          >
            <ShoppingBag size={20} />
          </div>
          <div>
            <Offcanvas.Title className="fs-6 fw-bold mb-0">
              Your Cart
            </Offcanvas.Title>
            {restaurant && (
              <p className="text-muted-xs mb-0">{restaurant.RestaurantName}</p>
            )}
          </div>
        </div>
      </Offcanvas.Header>

      <Offcanvas.Body className="d-flex flex-column p-0">
        <div className="flex-grow-1 overflow-auto p-4">
          {items.length === 0 ? (
            <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center py-5">
              <div
                className="d-flex align-items-center justify-content-center rounded-circle"
                style={{
                  width: "5rem",
                  height: "5rem",
                  backgroundColor: "var(--brand-orange-light)",
                  color: "var(--brand-orange)",
                }}
              >
                <ShoppingBag size={36} />
              </div>
              <h3 className="mt-4 fs-5 fw-bold">Your cart is empty</h3>
              <p className="text-muted-sm mt-1" style={{ maxWidth: "18rem" }}>
                Explore delicious dishes from nearby restaurants and add them to
                your cart.
              </p>
              <button
                type="button"
                onClick={() => {
                  dispatch(setCartDrawer(false));
                  navigate("/foods");
                }}
                className="btn-tasty-primary mt-4"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {items.map((item) => (
                <div key={item.foodId} className="cart-item-row">
                  <img
                    src={
                      item.image ||
                      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200"
                    }
                    alt={item.name}
                    className="cart-item-thumb"
                  />
                  <div className="flex-grow-1 min-w-0">
                    <p className="fw-bold small text-truncate mb-0">
                      {item.name}
                    </p>
                    <p className="small fw-semibold text-brand-orange mb-0 mt-1">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>

                  <div className="qty-stepper">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            foodId: item.foodId,
                            quantity: item.quantity - 1,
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
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            foodId: item.foodId,
                            quantity: item.quantity + 1,
                          })
                        )
                      }
                      className="qty-btn"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(removeFromCart(item.foodId))}
                    className="icon-action-btn danger"
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-top bg-white p-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="text-muted-sm">Items Subtotal</span>
              <span className="fs-5 fw-bold">₹{subtotal}</span>
            </div>
            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={() => dispatch(clearCart())}
                className="btn-tasty-secondary"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleCheckout}
                className="btn-tasty-primary flex-grow-1"
              >
                Proceed to Checkout
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
}
