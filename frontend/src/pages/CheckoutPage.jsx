import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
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

  // Coupons & settings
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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-zinc-900">Checkout</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Complete your delivery details and choose how you'd like to pay
      </p>

      <form
        onSubmit={handlePlaceOrder}
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left column */}
        <div className="space-y-6 lg:col-span-7">
          {/* Delivery Address */}
          <div className="card-surface p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900">
              <MapPin className="h-5 w-5 text-brand-orange" />
              Delivery Address
            </h2>

            {addresses.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    <button
                      type="button"
                      key={addr._id}
                      onClick={() => {
                        setDeliveryAddress(formatted);
                        if (addr.phone) setPhone(addr.phone);
                      }}
                      className={`rounded-xl border p-3 text-left text-xs transition ${
                        isSelected
                          ? "border-brand-orange bg-brand-orangeLight/40"
                          : "border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-zinc-900">
                        <span>{addr.label}</span>
                        {isSelected && (
                          <Check className="h-4 w-4 text-brand-orange" />
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-zinc-600">
                        {formatted}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-zinc-700">
                  Full Delivery Address *
                </label>
                <textarea
                  rows={2}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="24 Baker Street, Apt 4B, London"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-zinc-700">
                    Contact Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-zinc-700">
                    Delivery Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Ring bell, leave at front porch"
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="card-surface p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900">
              <CreditCard className="h-5 w-5 text-brand-green" />
              Payment Method
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-brand-orange bg-brand-orangeLight/40"
                        : "border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${
                        active ? "text-brand-orange" : "text-zinc-500"
                      }`}
                    />
                    <p className="mt-2 text-sm font-bold text-zinc-900">
                      {m.label}
                    </p>
                    <p className="text-[11px] text-zinc-500">{m.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: Coupon & Summary */}
        <div className="space-y-6 lg:col-span-5">
          {/* Coupons */}
          <div className="card-surface p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900">
              <Tag className="h-4 w-4 text-brand-orange" />
              Apply Promo Coupon
            </h2>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter coupon code (e.g. TASTY50)"
                className="input-field uppercase"
              />
              <button
                type="button"
                disabled={applyingCoupon}
                onClick={() => handleApplyCoupon()}
                className="btn-secondary shrink-0"
              >
                {applyingCoupon ? "..." : "Apply"}
              </button>
            </div>

            {activeCoupons.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {activeCoupons.map((c) => (
                  <button
                    type="button"
                    key={c._id}
                    onClick={() => handleApplyCoupon(c.code)}
                    className="rounded-lg border border-dashed border-brand-green bg-brand-greenLight/60 px-2.5 py-1 text-xs font-bold text-brand-green hover:bg-brand-greenLight"
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bill Summary */}
          <div className="card-surface p-6">
            <h2 className="text-lg font-bold text-zinc-900">
              Bill Summary ({items.length} items)
            </h2>
            <p className="text-xs text-zinc-500">
              From {restaurant?.RestaurantName}
            </p>

            <div className="mt-4 max-h-48 space-y-2 overflow-y-auto border-b border-zinc-100 pb-4 text-sm">
              {items.map((item) => (
                <div key={item.foodId} className="flex justify-between">
                  <span className="text-zinc-600">
                    {item.quantity} × {item.name}
                  </span>
                  <span className="font-semibold text-zinc-900">
                    ₹{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-b border-zinc-100 pb-4 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Item Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Delivery Fee</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="font-bold text-brand-green">FREE</span>
                  ) : (
                    `₹${deliveryFee}`
                  )}
                </span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>GST & Taxes ({settings.taxPercentage ?? 5}%)</span>
                <span>₹{taxAmount}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between font-semibold text-brand-green">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between text-lg font-extrabold">
              <span>Grand Total</span>
              <span className="text-brand-orange">₹{grandTotal}</span>
            </div>

            <button
              type="submit"
              disabled={placingOrder}
              className="btn-primary mt-6 w-full py-3.5 text-base"
            >
              <ShieldCheck className="h-5 w-5" />
              {placingOrder
                ? "Placing Order..."
                : `Place Order • ₹${grandTotal}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
