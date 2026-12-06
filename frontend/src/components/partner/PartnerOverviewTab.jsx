import { Row, Col } from "react-bootstrap";
import RevenueBarChart from "../RevenueBarChart";

export default function PartnerOverviewTab({ analytics }) {
  if (!analytics) {
    return null;
  }

  return (
    <div className="d-flex flex-column gap-4">
      <Row className="g-3">
        <Col xs={6} sm={3}>
          <div className="tasty-card p-4 h-100">
            <p className="text-muted-xs fw-semibold mb-0">Total Earnings</p>
            <p className="fs-4 fw-bold text-brand-green mt-2 mb-0">
              ₹{analytics.totalEarnings}
            </p>
          </div>
        </Col>
        <Col xs={6} sm={3}>
          <div className="tasty-card p-4 h-100">
            <p className="text-muted-xs fw-semibold mb-0">Total Orders</p>
            <p className="fs-4 fw-bold mt-2 mb-0">{analytics.totalOrders}</p>
          </div>
        </Col>
        <Col xs={6} sm={3}>
          <div className="tasty-card p-4 h-100">
            <p className="text-muted-xs fw-semibold mb-0">Menu Dishes</p>
            <p className="fs-4 fw-bold text-brand-orange mt-2 mb-0">
              {analytics.availableFoods}/{analytics.totalFoods}
            </p>
          </div>
        </Col>
        <Col xs={6} sm={3}>
          <div className="tasty-card p-4 h-100">
            <p className="text-muted-xs fw-semibold mb-0">Avg Rating</p>
            <p className="fs-4 fw-bold mt-2 mb-0">
              {analytics.avgRating || "New"} ★
            </p>
          </div>
        </Col>
      </Row>

      <RevenueBarChart
        title="7-Day Kitchen Revenue"
        data={analytics.dailyStats || []}
        barVariant="green"
      />

      <div className="tasty-card p-4">
        <h3 className="h6 fw-bold mb-3">Top Selling Dishes</h3>
        <div className="d-flex flex-column gap-2">
          {analytics.topFoods?.length === 0 ? (
            <p className="text-muted-xs mb-0">No orders yet.</p>
          ) : (
            analytics.topFoods.map((tf, i) => (
              <div
                key={i}
                className="d-flex align-items-center justify-content-between rounded-3 bg-light px-3 py-2 small"
              >
                <span className="fw-bold">{tf.name}</span>
                <span className="text-muted-xs fw-semibold">
                  {tf.quantity} sold •{" "}
                  <span className="text-brand-green">₹{tf.revenue}</span>
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
