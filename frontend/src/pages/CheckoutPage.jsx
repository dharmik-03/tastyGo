import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col, Form } from "react-bootstrap";
import {
  MapPin,
  Tag,
  CreditCard,
  Banknote,
  Smartphone,
  ShieldCheck,
  Check,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import { clearCart } from "../store/cartSlice";
import { showToast } from "../store/toastSlice";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { items, restaurant } = useSelector((state) => state.cart);

  const [addresses, setAddresses] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || "");
  const [phone, setPhone] = useState(user?.MobileNumber || "");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");

  const [activeCoupons, setActiveCoupons] = useState([]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [settings, setSettings] = useState({
    deliveryFee: 30,
    freeDeliveryAbove: 499,
    taxPercentage: 5,
  });

  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      navigate("/cart");
      return;
    }

    Promise.all([
      api.get("/user/addresses"),
      api.get("/admin/settings"),
      api.get("/coupon/active"),
    ])
      .then(([addrRes, setRes, coupRes]) => {
        const list = addrRes.data.addresses || [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setDeliveryAddress(
            [def.street, def.city, def.state, def.pincode]
              .filter(Boolean)
              .join(", ")
          );
          if (def.phone) setPhone(def.phone);
        }
        if (setRes.data.settings) setSettings(setRes.data.settings);
        setActiveCoupons(coupRes.data.coupons || []);
      })
      .catch(() => {});
  }, [items.length, navigate]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const baseDeliveryFee =
    restaurant?.deliveryFee !== undefined
      ? restaurant.deliveryFee
      : settings.deliveryFee;
  const deliveryFee =
    subtotal >= (settings.freeDeliveryAbove ?? 499) ? 0 : baseDeliveryFee;
  const taxAmount = Math.round(
    (subtotal * (settings.taxPercentage ?? 5)) / 100
  );
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const grandTotal = Math.max(
    0,
    subtotal + deliveryFee + taxAmount - discountAmount
  );

  const handleApplyCoupon = async (codeOverride) => {
    const codeToUse = (codeOverride || couponInput).trim().toUpperCase();
    if (!codeToUse) return;
    setApplyingCoupon(true);
    try {
      const res = await api.post("/coupon/validate", {
        code: codeToUse,
        subtotal,
      });
      setAppliedCoupon(res.data.coupon);
      setCouponInput(res.data.coupon.code);
      dispatch(showToast(`Coupon ${res.data.coupon.code} applied!`));
    } catch (error) {
      setAppliedCoupon(null);
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!deliveryAddress.trim() || deliveryAddress.trim().length < 5) {
      dispatch(
        showToast({
          message: "Please enter a valid delivery address",
          type: "error",
        })
      );
      return;
    }
    if (!/^(\+91)?[6-9]\d{9}$/.test(phone.trim())) {
      dispatch(
        showToast({
          message: "Please enter a valid 10-digit Indian mobile number",
          type: "error",
        })
      );
      return;
    }

    setPlacingOrder(true);
    try {
      await api.post("/order/add", {
        restaurant: restaurant._id,
        items: items.map((i) => ({ food: i.foodId, quantity: i.quantity })),
        deliveryAddress: deliveryAddress.trim(),
        phone: phone.trim(),
        paymentMethod,
        couponCode: appliedCoupon?.code || undefined,
        notes: notes.trim(),
      });

      dispatch(clearCart());
      dispatch(showToast("Order placed successfully!"));
      navigate("/orders");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="container-tasty py-5" style={{ maxWidth: "72rem" }}>
      <h1 className="h2 fw-bold mb-1">Checkout</h1>
      <p className="text-muted-sm mb-4">
        Complete your delivery details and choose how you'd like to pay
      </p>

      <Form onSubmit={handlePlaceOrder}>
        <Row className="g-4">
          <Col lg={7} className="d-flex flex-column gap-4">
            <div className="tasty-card p-4">
              <h2 className="h5 fw-bold d-flex align-items-center gap-2 mb-3">
                <MapPin size={20} className="text-brand-orange" />
                Delivery Address
              </h2>

              {addresses.length > 0 && (
                <Row className="g-3 mb-3">
                  {addresses.map((addr) => {
                    const formatted = [
                      addr.street,
                      addr.city,
                      addr.state,
                      addr.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ");
                    const isSelected = deliveryAddress === formatted;
                    return (
                      <Col sm={6} key={addr._id}>
                        <button
                          type="button"
                          onClick={() => {
                            setDeliveryAddress(formatted);
                            if (addr.phone) setPhone(addr.phone);
                          }}
                          className={`select-option-card ${
                            isSelected ? "active" : ""
                          }`}
                        >
                          <div className="d-flex align-items-center justify-content-between small fw-bold">
                            <span>{addr.label}</span>
                            {isSelected && (
                              <Check size={16} className="text-brand-orange" />
                            )}
                          </div>
                          <p className="text-muted-xs line-clamp-2-text mt-1 mb-0">
                            {formatted}
                          </p>
                        </button>
                      </Col>
                    );
                  })}
                </Row>
              )}

              <div className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label-xs">
                    Full Delivery Address *
                  </label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="24 Baker Street, Apt 4B, London"
                    className="tasty-input"
                  />
                </div>

                <Row className="g-3">
                  <Col sm={6}>
                    <label className="form-label-xs">
                      Contact Mobile Number *
                    </label>
                    <Form.Control
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="tasty-input"
                    />
                  </Col>
                  <Col sm={6}>
                    <label className="form-label-xs">
                      Delivery Instructions (Optional)
                    </label>
                    <Form.Control
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Ring bell, leave at front porch"
                      className="tasty-input"
                    />
                  </Col>
                </Row>
              </div>
            </div>

            <div className="tasty-card p-4">
              <h2 className="h5 fw-bold d-flex align-items-center gap-2 mb-3">
                <CreditCard size={20} className="text-brand-green" />
                Payment Method
              </h2>

              <Row className="g-3">
                {[
                  {
                    id: "upi",
                    label: "UPI / QR",
                    desc: "GPay, PhonePe, Paytm",
                    icon: Smartphone,
                  },
                  {
                    id: "card",
                    label: "Card / NetBanking",
                    desc: "Instant Online Pay",
                    icon: CreditCard,
                  },
                  {
                    id: "cod",
                    label: "Cash on Delivery",
                    desc: "Pay at doorstep",
                    icon: Banknote,
                  },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <Col sm={4} key={m.id}>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`select-option-card h-100 ${
                          active ? "active" : ""
                        }`}
                      >
                        <Icon
                          size={20}
                          className={
                            active ? "text-brand-orange" : "text-secondary"
                          }
                        />
                        <p className="small fw-bold mt-2 mb-0">{m.label}</p>
                        <p
                          className="text-muted-xs mb-0"
                          style={{ fontSize: "0.6875rem" }}
                        >
                          {m.desc}
                        </p>
                      </button>
                    </Col>
                  );
                })}
              </Row>
            </div>
          </Col>

          <Col lg={5} className="d-flex flex-column gap-4">
            <div className="tasty-card p-4">
              <h2 className="h6 fw-bold d-flex align-items-center gap-2 mb-3">
                <Tag size={16} className="text-brand-orange" />
                Apply Promo Coupon
              </h2>
              <div className="d-flex gap-2">
                <Form.Control
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code (e.g. TASTY50)"
                  className="tasty-input text-uppercase"
                />
                <button
                  type="button"
                  disabled={applyingCoupon}
                  onClick={() => handleApplyCoupon()}
                  className="btn-tasty-secondary flex-shrink-0"
                >
                  {applyingCoupon ? "..." : "Apply"}
                </button>
              </div>

              {activeCoupons.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mt-3">
                  {activeCoupons.map((c) => (
                    <button
                      type="button"
                      key={c._id}
                      onClick={() => handleApplyCoupon(c.code)}
                      className="btn btn-sm fw-bold text-brand-green"
                      style={{
                        border: "1px dashed var(--brand-green)",
                        backgroundColor: "var(--brand-green-light)",
                        fontSize: "0.75rem",
                      }}
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="tasty-card p-4">
              <h2 className="h5 fw-bold mb-0">
                Bill Summary ({items.length} items)
              </h2>
              <p className="text-muted-xs mb-3">
                From {restaurant?.RestaurantName}
              </p>

              <div
                className="d-flex flex-column gap-2 overflow-auto border-bottom pb-3 small"
                style={{ maxHeight: "12rem" }}
              >
                {items.map((item) => (
                  <div
                    key={item.foodId}
                    className="d-flex justify-content-between"
                  >
                    <span className="text-secondary">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="fw-semibold">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              <div className="d-flex flex-column gap-2 border-bottom py-3 small text-secondary">
                <div className="d-flex justify-content-between">
                  <span>Item Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Delivery Fee</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="fw-bold text-brand-green">FREE</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>GST & Taxes ({settings.taxPercentage ?? 5}%)</span>
                  <span>₹{taxAmount}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="d-flex justify-content-between fw-semibold text-brand-green">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
              </div>

              <div className="d-flex align-items-center justify-content-between fs-5 fw-bold mt-3">
                <span>Grand Total</span>
                <span className="text-brand-orange">₹{grandTotal}</span>
              </div>

              <button
                type="submit"
                disabled={placingOrder}
                className="btn-tasty-primary w-100 mt-4 py-3 fs-6"
              >
                <ShieldCheck size={20} />
                {placingOrder
                  ? "Placing Order..."
                  : `Place Order • ₹${grandTotal}`}
              </button>
            </div>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
