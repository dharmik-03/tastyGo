import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Row, Col } from "react-bootstrap";
import {
  Package,
  Clock,
  CheckCircle2,
  ChefHat,
  Truck,
  XCircle,
  RefreshCw,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import { showToast } from "../store/toastSlice";

const STEPS = [
  { key: "pending", label: "Placed", icon: Clock },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "out_for_delivery", label: "On the Way", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Package },
];

export default function OrdersPage() {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/order/my-orders");
      setOrders(res.data.orders || []);
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleCancelOrder = async (orderId) => {
    try {
      await api.patch(`/order/cancel/${orderId}`, {
        reason: "Cancelled by customer",
      });
      dispatch(showToast("Order cancelled"));
      fetchOrders();
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  if (loading) return <LoadingSpinner text="Loading your orders..." />;

  return (
    <div className="container-tasty py-5" style={{ maxWidth: "64rem" }}>
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <h1 className="h2 fw-bold mb-1">My Orders</h1>
          <p className="text-muted-sm mb-0">
            Track live delivery status and view past order receipts
          </p>
        </div>
        <button
          type="button"
          onClick={fetchOrders}
          className="btn-tasty-secondary"
          style={{ fontSize: "0.75rem", padding: "0.5rem 1rem" }}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="tasty-card mt-4 p-5 text-center">
          <Package size={48} className="text-secondary opacity-50 mx-auto" />
          <h3 className="h5 fw-bold mt-3">No orders yet</h3>
          <p className="text-muted-sm mt-1 mb-0">
            Your placed orders will appear here with live tracking.
          </p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4 mt-4">
          {orders.map((order) => {
            const currentStepIdx = STEPS.findIndex(
              (s) => s.key === order.orderStatus
            );
            const isCancelled = order.orderStatus === "cancelled";

            return (
              <div key={order._id} className="tasty-card p-4">
                <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 border-bottom pb-3">
                  <div className="d-flex align-items-center gap-3">
                    {order.restaurant?.Image && (
                      <img
                        src={order.restaurant.Image}
                        alt={order.restaurant.RestaurantName}
                        className="rounded-3 object-fit-cover"
                        style={{ width: "3.5rem", height: "3.5rem" }}
                      />
                    )}
                    <div>
                      <h3 className="h5 fw-bold mb-1">
                        {order.restaurant?.RestaurantName || "Restaurant"}
                      </h3>
                      <p className="text-muted-xs mb-0">
                        Order #{order._id.slice(-6).toUpperCase()} •{" "}
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="text-end">
                    <p className="fs-5 fw-bold mb-1">₹{order.totalAmount}</p>
                    <div className="d-flex align-items-center justify-content-end gap-2">
                      <span
                        className="tasty-pill tasty-pill-slate text-uppercase"
                        style={{ fontSize: "0.6875rem" }}
                      >
                        {order.paymentMethod} • {order.paymentStatus}
                      </span>
                      <span
                        className={`tasty-pill text-uppercase ${
                          isCancelled
                            ? "tasty-pill-red"
                            : order.orderStatus === "delivered"
                              ? "tasty-pill-green"
                              : "tasty-pill-orange"
                        }`}
                        style={{ fontSize: "0.6875rem" }}
                      >
                        {order.orderStatus.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>
                </div>

                {isCancelled ? (
                  <div className="mt-3 rounded-3 bg-danger-subtle text-danger px-3 py-2 small fw-medium d-flex align-items-center gap-2">
                    <XCircle size={16} className="flex-shrink-0" />
                    Order Cancelled
                    {order.rejectionReason ? `: ${order.rejectionReason}` : ""}
                  </div>
                ) : (
                  <Row className="g-2 mt-3 text-center">
                    {STEPS.map((step, idx) => {
                      const Icon = step.icon;
                      const reached = idx <= currentStepIdx;
                      return (
                        <Col key={step.key}>
                          <div
                            className={`order-step-circle ${
                              reached ? "reached" : ""
                            }`}
                          >
                            <Icon size={16} />
                          </div>
                          <p
                            className={`mt-2 mb-0 fw-semibold ${
                              reached ? "text-dark" : "text-secondary"
                            }`}
                            style={{ fontSize: "0.6875rem", lineHeight: 1.2 }}
                          >
                            {step.label}
                          </p>
                        </Col>
                      );
                    })}
                  </Row>
                )}

                <div className="mt-4 rounded-3 bg-light p-3 small">
                  <div className="d-flex flex-column gap-1">
                    {order.items?.map((it, idx) => (
                      <div key={idx} className="d-flex justify-content-between">
                        <span className="text-secondary">
                          {it.quantity} × {it.food?.name || "Food Item"}
                        </span>
                        <span className="fw-semibold">
                          ₹{(it.price || it.food?.price || 0) * it.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 pt-2 border-top text-muted-xs mb-0">
                    Delivering to: {order.deliveryAddress} ({order.phone})
                  </p>
                </div>

                {["pending", "confirmed"].includes(order.orderStatus) && (
                  <div className="d-flex justify-content-end mt-3">
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order._id)}
                      className="btn-tasty-secondary border-danger-subtle text-danger"
                      style={{ fontSize: "0.75rem", padding: "0.45rem 1rem" }}
                    >
                      Cancel Order
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
