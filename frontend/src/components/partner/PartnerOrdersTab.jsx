import { CheckCircle2, XCircle } from "lucide-react";

export default function PartnerOrdersTab({
  orders,
  orderFilter,
  setOrderFilter,
  onOrderStatus,
}) {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex flex-wrap gap-2">
        {[
          { id: "active", label: "Incoming / Active" },
          { id: "history", label: "Order History" },
          { id: "all", label: "All Orders" },
        ].map((f) => (
          <button
            type="button"
            key={f.id}
            onClick={() => setOrderFilter(f.id)}
            className={
              orderFilter === f.id
                ? "btn btn-sm btn-dark fw-bold rounded-3 px-3 py-2"
                : "btn-tasty-secondary"
            }
            style={{ fontSize: "0.75rem" }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="tasty-card p-5 text-center text-muted-sm">
          No orders in this view.
        </div>
      ) : (
        orders.map((o) => (
          <div key={o._id} className="tasty-card p-4">
            <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
              <div>
                <p className="fw-bold mb-1">
                  Order #{o._id.slice(-6).toUpperCase()} — {o.customerName?.name}
                </p>
                <p className="text-muted-xs mb-2">
                  {o.customerName?.MobileNumber || o.phone} • {o.deliveryAddress}
                </p>
                <div className="d-flex flex-column gap-1 text-muted-xs text-dark">
                  {o.items?.map((it, idx) => (
                    <span key={idx}>
                      {it.quantity} × {it.food?.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="text-end">
                <p className="fs-5 fw-bold text-brand-orange mb-1">
                  ₹{o.totalAmount}
                </p>
                <span
                  className="tasty-pill tasty-pill-slate text-uppercase"
                  style={{ fontSize: "0.6875rem" }}
                >
                  {o.orderStatus.replace(/_/g, " ")}
                </span>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2 border-top pt-3 mt-3">
              {o.orderStatus === "pending" && (
                <>
                  <button
                    type="button"
                    onClick={() => onOrderStatus(o._id, "confirmed")}
                    className="btn btn-sm fw-bold text-white d-inline-flex align-items-center gap-1 rounded-3 px-3 py-2"
                    style={{
                      backgroundColor: "var(--brand-green)",
                      fontSize: "0.75rem",
                    }}
                  >
                    <CheckCircle2 size={14} /> Accept Order
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOrderStatus(
                        o._id,
                        "cancelled",
                        "Rejected by restaurant"
                      )
                    }
                    className="btn btn-sm btn-danger fw-bold d-inline-flex align-items-center gap-1 rounded-3 px-3 py-2"
                    style={{ fontSize: "0.75rem" }}
                  >
                    <XCircle size={14} /> Reject
                  </button>
                </>
              )}
              {o.orderStatus === "confirmed" && (
                <button
                  type="button"
                  onClick={() => onOrderStatus(o._id, "preparing")}
                  className="btn-tasty-primary"
                  style={{ fontSize: "0.75rem", padding: "0.45rem 1rem" }}
                >
                  Start Preparing
                </button>
              )}
              {o.orderStatus === "preparing" && (
                <button
                  type="button"
                  onClick={() => onOrderStatus(o._id, "out_for_delivery")}
                  className="btn-tasty-primary"
                  style={{ fontSize: "0.75rem", padding: "0.45rem 1rem" }}
                >
                  Mark Out for Delivery
                </button>
              )}
              {o.orderStatus === "out_for_delivery" && (
                <button
                  type="button"
                  onClick={() => onOrderStatus(o._id, "delivered")}
                  className="btn btn-sm fw-bold text-white rounded-3 px-3 py-2"
                  style={{
                    backgroundColor: "var(--brand-green)",
                    fontSize: "0.75rem",
                  }}
                >
                  Mark Delivered
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
