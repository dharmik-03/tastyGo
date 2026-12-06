import { Row, Col } from "react-bootstrap";
import RevenueBarChart from "../RevenueBarChart";

export default function AdminOverviewTab({ stats }) {
  if (!stats) {
    return null;
  }

  const kpiCards = [
    { label: "Total Revenue", val: `₹${stats.totalRevenue}`, cls: "text-brand-orange" },
    { label: "Total Orders", val: stats.totalOrders, cls: "text-dark" },
    { label: "Restaurants", val: stats.totalRestaurants, cls: "text-brand-green" },
    { label: "Customers", val: stats.totalUsers, cls: "text-dark" },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      <Row className="g-3">
        {kpiCards.map((kpi) => (
          <Col xs={6} sm={3} key={kpi.label}>
            <div className="tasty-card p-4 h-100">
              <p className="text-muted-xs fw-semibold mb-0">{kpi.label}</p>
              <p className={`fs-4 fw-bold mt-2 mb-0 ${kpi.cls}`}>{kpi.val}</p>
            </div>
          </Col>
        ))}
      </Row>

      <RevenueBarChart
        title="7-Day Revenue & Order Volume"
        data={stats.timeline || []}
        barVariant="orange"
      />

      <Row className="g-4">
        <Col md={6}>
          <div className="tasty-card p-4 h-100">
            <h3 className="h6 fw-bold mb-3">Top Restaurants</h3>
            <div className="d-flex flex-column gap-2">
              {stats.topRestaurants?.length === 0 ? (
                <p className="text-muted-xs mb-0">No sales data yet.</p>
              ) : (
                stats.topRestaurants.map((r) => (
                  <div
                    key={r._id}
                    className="d-flex align-items-center justify-content-between rounded-3 bg-light px-3 py-2 small"
                  >
                    <div>
                      <p className="fw-bold mb-0">{r.name}</p>
                      <p className="text-muted-xs mb-0">{r.orders} orders</p>
                    </div>
                    <span className="fw-bold text-brand-green">₹{r.revenue}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </Col>

        <Col md={6}>
          <div className="tasty-card p-4 h-100">
            <h3 className="h6 fw-bold mb-3">Orders by Status</h3>
            <div className="d-flex flex-column gap-2 small">
              {Object.entries(stats.statusBreakdown || {}).map(([statusName, count]) => (
                <div
                  key={statusName}
                  className="d-flex align-items-center justify-content-between"
                >
                  <span className="text-capitalize text-secondary">
                    {statusName.replace(/_/g, " ")}
                  </span>
                  <span className="tasty-pill tasty-pill-slate">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
}
