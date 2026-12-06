import { Row, Col, Form } from "react-bootstrap";
import { Plus, Trash2 } from "lucide-react";

export default function AdminOrdersPaymentsTab({
  mode,
  orders,
  coupons,
  couponForm,
  setCouponForm,
  payments,
  paymentSummary,
  onUpdateOrderStatus,
  onAddCoupon,
  onToggleCoupon,
  onDeleteCoupon,
  onUpdatePayment,
}) {
  if (mode === "orders") {
    return (
      <div className="tasty-card p-4">
        <h2 className="h5 fw-bold mb-3">
          All Platform Orders ({orders.length})
        </h2>
        <div className="d-flex flex-column gap-3">
          {orders.map((o) => (
            <div
              key={o._id}
              className="d-flex flex-wrap align-items-center justify-content-between gap-3 rounded-3 border p-3 small"
            >
              <div>
                <p className="fw-bold mb-1">
                  #{o._id.slice(-6).toUpperCase()} —{" "}
                  {o.restaurant?.RestaurantName}
                </p>
                <p className="text-muted-xs mb-0">
                  Customer: {o.customerName?.name} • ₹{o.totalAmount} •{" "}
                  {new Date(o.createdAt).toLocaleString()}
                </p>
              </div>
              <Form.Select
                value={o.orderStatus}
                onChange={(e) => onUpdateOrderStatus(o._id, e.target.value)}
                className="tasty-input tasty-input-sm fw-bold"
                style={{ width: "auto" }}
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="preparing">Preparing</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </Form.Select>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "coupons") {
    return (
      <div className="d-flex flex-column gap-4">
        <Form onSubmit={onAddCoupon} className="tasty-card p-4">
          <h2 className="h5 fw-bold mb-3">Create Promo Coupon</h2>
          <Row className="g-3">
            <Col sm={4}>
              <Form.Control
                type="text"
                required
                placeholder="Code (e.g. SAVE25)"
                value={couponForm.code}
                onChange={(e) =>
                  setCouponForm({
                    ...couponForm,
                    code: e.target.value.toUpperCase(),
                  })
                }
                className="tasty-input text-uppercase"
              />
            </Col>
            <Col sm={4}>
              <Form.Select
                value={couponForm.discountType}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discountType: e.target.value })
                }
                className="tasty-input"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </Form.Select>
            </Col>
            <Col sm={4}>
              <Form.Control
                type="number"
                required
                min={1}
                placeholder="Discount Value"
                value={couponForm.discountValue}
                onChange={(e) =>
                  setCouponForm({
                    ...couponForm,
                    discountValue: Number(e.target.value),
                  })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={4}>
              <Form.Control
                type="number"
                placeholder="Min Order (₹)"
                value={couponForm.minOrderAmount}
                onChange={(e) =>
                  setCouponForm({
                    ...couponForm,
                    minOrderAmount: Number(e.target.value),
                  })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={4}>
              <Form.Control
                type="date"
                required
                value={couponForm.expiresAt}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, expiresAt: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={4}>
              <Form.Control
                type="text"
                placeholder="e.g. 20% off weekend special"
                value={couponForm.description}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, description: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
          </Row>
          <button
            type="submit"
            className="btn-tasty-primary mt-3"
            style={{ fontSize: "0.75rem", padding: "0.5rem 1rem" }}
          >
            <Plus size={16} /> Create Coupon
          </button>
        </Form>

        <Row className="g-3">
          {coupons.map((c) => (
            <Col sm={6} key={c._id}>
              <div className="tasty-card p-3 d-flex align-items-center justify-content-between small">
                <div>
                  <p className="fs-6 fw-bold text-brand-orange mb-0">
                    {c.code}
                  </p>
                  <p className="text-secondary mb-1">{c.description}</p>
                  <p className="text-muted-xs mb-0">
                    Used {c.usedCount}/{c.usageLimit} • Min ₹{c.minOrderAmount}
                  </p>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleCoupon(c)}
                    className={`tasty-pill border-0 ${
                      c.isActive ? "tasty-pill-green" : "tasty-pill-slate"
                    }`}
                    style={{ cursor: "pointer" }}
                  >
                    {c.isActive ? "Active" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCoupon(c._id)}
                    className="icon-action-btn danger"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      <Row className="g-3">
        <Col xs={6}>
          <div className="tasty-card p-4">
            <p className="text-muted-xs fw-semibold mb-0">Total Collected</p>
            <p className="fs-4 fw-bold text-brand-green mt-1 mb-0">
              ₹{paymentSummary.totalPaid}
            </p>
          </div>
        </Col>
        <Col xs={6}>
          <div className="tasty-card p-4">
            <p className="text-muted-xs fw-semibold mb-0">Pending Collection</p>
            <p className="fs-4 fw-bold text-warning mt-1 mb-0">
              ₹{paymentSummary.totalPending}
            </p>
          </div>
        </Col>
      </Row>

      <div className="tasty-card p-4">
        <h2 className="h5 fw-bold mb-3">Payment Transactions</h2>
        <div className="d-flex flex-column gap-3">
          {payments.map((p) => (
            <div
              key={p._id}
              className="d-flex flex-wrap align-items-center justify-content-between gap-3 rounded-3 border p-3 small"
            >
              <div>
                <p className="fw-bold mb-1">
                  {p.transactionId} • ₹{p.amount} ({p.method.toUpperCase()})
                </p>
                <p className="text-muted-xs mb-0">
                  {p.user?.name} → {p.restaurant?.RestaurantName}
                </p>
              </div>
              <Form.Select
                value={p.status}
                onChange={(e) => onUpdatePayment(p._id, e.target.value)}
                className="tasty-input tasty-input-sm fw-bold"
                style={{ width: "auto" }}
              >
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </Form.Select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
