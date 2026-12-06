import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Row, Col } from "react-bootstrap";
import { ShoppingBag, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import { updateQuantity, removeFromCart, clearCart } from "../store/cartSlice";

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, restaurant } = useSelector((state) => state.cart);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="container-tasty py-5 my-4 text-center" style={{ maxWidth: "48rem" }}>
        <div
          className="mx-auto d-flex align-items-center justify-content-center rounded-circle"
          style={{
            width: "5rem",
            height: "5rem",
            backgroundColor: "var(--brand-orange-light)",
            color: "var(--brand-orange)",
          }}
        >
          <ShoppingBag size={40} />
        </div>
        <h1 className="h3 fw-bold mt-4">Your Cart is Empty</h1>
        <p className="text-muted-sm mt-2">
          Looks like you haven't added any dishes yet.
        </p>
        <Link to="/foods" className="btn-tasty-primary mt-4">
          Explore Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="container-tasty py-5" style={{ maxWidth: "64rem" }}>
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <h1 className="h2 fw-bold mb-1">Your Cart</h1>
          {restaurant && (
            <p className="text-muted-sm mb-0">
              Ordering from{" "}
              <span className="fw-bold text-dark">{restaurant.RestaurantName}</span>
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => dispatch(clearCart())}
          className="btn-tasty-secondary text-danger"
          style={{ fontSize: "0.75rem", padding: "0.45rem 1rem" }}
        >
          Clear Cart
        </button>
      </div>

      <Row className="g-4 mt-3">
        <Col lg={8}>
          <div className="d-flex flex-column gap-3">
            {items.map((item) => (
              <div
                key={item.foodId}
                className="tasty-card p-3 d-flex flex-wrap align-items-center gap-3"
              >
                <img
                  src={
                    item.image ||
                    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200"
                  }
                  alt={item.name}
                  className="rounded-3 object-fit-cover flex-shrink-0"
                  style={{ width: "5rem", height: "5rem" }}
                />
                <div className="flex-grow-1 min-w-0">
                  <h3 className="h6 fw-bold text-truncate mb-1">{item.name}</h3>
                  <p className="small fw-semibold text-brand-orange mb-0">
                    ₹{item.price} each
                  </p>
                </div>

                <div className="qty-stepper px-2 py-1">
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
                    <Minus size={16} />
                  </button>
                  <span
                    className="fw-bold small text-center"
                    style={{ minWidth: "20px" }}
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
                    <Plus size={16} />
                  </button>
                </div>

                <div className="text-end ms-auto">
                  <p className="fw-bold mb-1">₹{item.price * item.quantity}</p>
                  <button
                    type="button"
                    onClick={() => dispatch(removeFromCart(item.foodId))}
                    className="btn btn-link text-danger text-decoration-none p-0 d-inline-flex align-items-center gap-1"
                    style={{ fontSize: "0.75rem" }}
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Col>

        <Col lg={4}>
          <div className="tasty-card p-4">
            <h2 className="h5 fw-bold mb-3">Order Summary</h2>
            <div className="d-flex flex-column gap-2 border-bottom pb-3 small text-secondary">
              <div className="d-flex justify-content-between">
                <span>Items Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span>Delivery & Taxes</span>
                <span style={{ color: "var(--text-subtle)" }}>
                  Calculated at checkout
                </span>
              </div>
            </div>
            <div className="d-flex justify-content-between fw-bold mt-3">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate("/checkout")}
              className="btn-tasty-primary w-100 mt-4 py-3"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
          </div>
        </Col>
      </Row>
    </div>
  );
}
