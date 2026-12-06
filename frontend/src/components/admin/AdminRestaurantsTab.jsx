import { CheckCircle2, XCircle, Trash2 } from "lucide-react";

export default function AdminRestaurantsTab({
  providers,
  restaurants,
  onVerifyProvider,
  onDeleteProvider,
  onVerifyRestaurant,
  onDeleteRestaurant,
}) {
  return (
    <div className="d-flex flex-column gap-4">
      <div className="tasty-card p-4">
        <h2 className="h5 fw-bold mb-3">
          Partner Applications ({providers.length})
        </h2>
        <div className="d-flex flex-column gap-3">
          {providers.length === 0 ? (
            <p className="text-muted-xs mb-0">No partner applications yet.</p>
          ) : (
            providers.map((p) => {
              const appStatus =
                p.status || (p.isVerified ? "approved" : "pending");
              return (
                <div
                  key={p._id}
                  className="d-flex flex-wrap align-items-center justify-content-between gap-3 rounded-3 border bg-light p-3 small"
                >
                  <div>
                    <p className="fw-bold mb-1">
                      {p.Providername
                        ? `${p.Providername.name} (${p.Providername.email})`
                        : "Deleted User (Orphaned Application)"}
                    </p>
                    <p className="text-muted-xs mb-0">
                      Account: {p.AccNumber} • Status:{" "}
                      <span
                        className={`tasty-pill text-uppercase ${
                          appStatus === "approved"
                            ? "tasty-pill-green"
                            : appStatus === "rejected"
                              ? "tasty-pill-red"
                              : "tasty-pill-amber"
                        }`}
                        style={{ fontSize: "0.625rem" }}
                      >
                        {appStatus}
                      </span>
                    </p>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onVerifyProvider(p._id, "approved")}
                      disabled={appStatus === "approved"}
                      className="btn btn-sm fw-bold text-white d-inline-flex align-items-center gap-1"
                      style={{
                        backgroundColor: "var(--brand-green)",
                        borderRadius: "0.5rem",
                        fontSize: "0.75rem",
                      }}
                    >
                      <CheckCircle2 size={14} /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => onVerifyProvider(p._id, "rejected")}
                      disabled={appStatus === "rejected"}
                      className="btn btn-sm btn-danger fw-bold d-inline-flex align-items-center gap-1"
                      style={{ borderRadius: "0.5rem", fontSize: "0.75rem" }}
                    >
                      <XCircle size={14} /> Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProvider(p._id)}
                      title="Delete application"
                      className="icon-action-btn danger"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="tasty-card p-4">
        <h2 className="h5 fw-bold mb-3">
          All Restaurants ({restaurants.length})
        </h2>
        <div className="d-flex flex-column gap-3">
          {restaurants.map((r) => (
            <div
              key={r._id}
              className="d-flex flex-wrap align-items-center justify-content-between gap-3 rounded-3 border p-3 small"
            >
              <div className="d-flex align-items-center gap-3">
                <img
                  src={r.Image}
                  alt={r.RestaurantName}
                  className="rounded-3 object-fit-cover"
                  style={{ width: "3rem", height: "3rem" }}
                />
                <div>
                  <p className="fw-bold mb-0">{r.RestaurantName}</p>
                  <p className="text-muted-xs mb-0">
                    {r.City}, {r.State} • Owner: {r.Owner?.name || "Partner"}
                  </p>
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  onClick={() => onVerifyRestaurant(r._id, !r.isVerified)}
                  className={`tasty-pill border-0 ${
                    r.isVerified ? "tasty-pill-green" : "tasty-pill-amber"
                  }`}
                  style={{ cursor: "pointer" }}
                >
                  {r.isVerified ? "Verified" : "Unverified"}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRestaurant(r._id)}
                  className="icon-action-btn danger"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
