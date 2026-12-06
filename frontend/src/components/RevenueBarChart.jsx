export default function RevenueBarChart({ title, data = [], barVariant = "orange" }) {
  const maxRevenue = Math.max(1, ...data.map((item) => item.revenue || 0));
  const fillClass =
    barVariant === "green" ? "chart-bar-fill-green" : "chart-bar-fill-orange";

  return (
    <div className="tasty-card p-4">
      <h3 className="h6 fw-bold mb-0">{title}</h3>
      <div className="chart-bars-wrap">
        {data.map((day) => {
          const heightPct = Math.max(
            8,
            Math.round(((day.revenue || 0) / maxRevenue) * 100)
          );

          return (
            <div
              key={day.date}
              className="flex-grow-1 d-flex flex-column align-items-center gap-2"
            >
              <span
                className="fw-bold text-secondary"
                style={{ fontSize: "0.6875rem" }}
              >
                ₹{day.revenue}
              </span>
              <div className="chart-bar-track">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={fillClass}
                  title={day.orders !== undefined ? `${day.orders} orders` : ""}
                />
              </div>
              <span style={{ fontSize: "0.625rem", color: "var(--text-subtle)" }}>
                {day.date.slice(5)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
