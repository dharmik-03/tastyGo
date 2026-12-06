import { Row, Col, Form } from "react-bootstrap";
import { Star } from "lucide-react";

export default function PartnerEarningsReviewsTab({
  mode,
  analytics,
  deliveredOrders,
  reviews,
  replyDrafts,
  setReplyDrafts,
  onReplySubmit,
}) {
  if (mode === "earnings") {
    if (!analytics) {
      return null;
    }

    return (
      <div className="d-flex flex-column gap-4">
        <Row className="g-3">
          <Col sm={6}>
            <div className="tasty-card p-4">
              <p className="text-muted-xs fw-semibold mb-0">
                Settled Earnings (Delivered)
              </p>
              <p className="fs-3 fw-bold text-brand-green mt-2 mb-0">
                ₹{analytics.totalEarnings}
              </p>
            </div>
          </Col>
          <Col sm={6}>
            <div className="tasty-card p-4">
              <p className="text-muted-xs fw-semibold mb-0">
                In-Progress Revenue
              </p>
              <p className="fs-3 fw-bold text-brand-orange mt-2 mb-0">
                ₹{analytics.pendingRevenue}
              </p>
            </div>
          </Col>
        </Row>

        <div className="tasty-card p-4">
          <h3 className="h6 fw-bold mb-3">
            Delivered Order Payouts ({deliveredOrders.length})
          </h3>
          <div className="d-flex flex-column gap-2 small">
            {deliveredOrders.map((o) => (
              <div
                key={o._id}
                className="d-flex align-items-center justify-content-between rounded-3 bg-light px-3 py-3"
              >
                <div>
                  <p className="fw-bold mb-0">
                    Order #{o._id.slice(-6).toUpperCase()}
                  </p>
                  <p className="text-muted-xs mb-0">
                    {new Date(o.createdAt).toLocaleDateString()} •{" "}
                    {o.paymentMethod.toUpperCase()}
                  </p>
                </div>
                <span className="fw-bold text-brand-green">
                  +₹{o.totalAmount}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-3">
      {reviews.length === 0 ? (
        <div className="tasty-card p-5 text-center text-muted-sm">
          No customer reviews yet.
        </div>
      ) : (
        reviews.map((rev) => (
          <div key={rev._id} className="tasty-card p-4">
            <div className="d-flex align-items-center justify-content-between">
              <p className="small fw-bold mb-0">
                {rev.user?.name} •{" "}
                <span className="fw-normal text-secondary">
                  {rev.restaurant?.RestaurantName}
                </span>
              </p>
              <span className="tasty-pill tasty-pill-amber">
                <Star size={14} fill="#fbbf24" color="#fbbf24" />
                {rev.rating}
              </span>
            </div>
            <p className="small text-secondary mt-2 mb-0">{rev.comment}</p>
            {rev.reply ? (
              <div className="mt-3 rounded-3 bg-light p-3 small">
                <span className="fw-bold text-brand-orange">Your Reply: </span>
                {rev.reply}
              </div>
            ) : (
              <div className="d-flex gap-2 mt-3">
                <Form.Control
                  type="text"
                  placeholder="Write a public reply to customer..."
                  value={replyDrafts[rev._id] || ""}
                  onChange={(e) =>
                    setReplyDrafts({
                      ...replyDrafts,
                      [rev._id]: e.target.value,
                    })
                  }
                  className="tasty-input tasty-input-sm"
                />
                <button
                  type="button"
                  onClick={() => onReplySubmit(rev._id)}
                  className="btn-tasty-primary flex-shrink-0"
                  style={{ fontSize: "0.75rem", padding: "0.45rem 1rem" }}
                >
                  Reply
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
