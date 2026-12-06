import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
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
    // Poll every 20 seconds so live order status updates automatically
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
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900">My Orders</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Track live delivery status and view past order receipts
          </p>
        </div>
        <button onClick={fetchOrders} className="btn-secondary text-xs">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="card-surface mt-8 p-14 text-center">
          <Package className="mx-auto h-12 w-12 text-zinc-300" />
          <h3 className="mt-4 text-lg font-bold text-zinc-900">No orders yet</h3>
          <p className="mt-1 text-sm text-zinc-500">
            Your placed orders will appear here with live tracking.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order) => {
            const currentStepIdx = STEPS.findIndex(
              (s) => s.key === order.orderStatus
            );
            const isCancelled = order.orderStatus === "cancelled";

            return (
              <div key={order._id} className="card-surface overflow-hidden p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-4">
                  <div className="flex items-center gap-3">
                    {order.restaurant?.Image && (
                      <img
                        src={order.restaurant.Image}
                        alt={order.restaurant.RestaurantName}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                    )}
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900">
                        {order.restaurant?.RestaurantName || "Restaurant"}
                      </h3>
                      <p className="text-xs text-zinc-500">
                        Order #{order._id.slice(-6).toUpperCase()} •{" "}
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-extrabold text-zinc-900">
                      ₹{order.totalAmount}
                    </p>
                    <div className="mt-1 flex items-center justify-end gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-zinc-700">
                        {order.paymentMethod} • {order.paymentStatus}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          isCancelled
                            ? "bg-red-50 text-red-600"
                            : order.orderStatus === "delivered"
                              ? "bg-brand-greenLight text-brand-green"
                              : "bg-brand-orangeLight text-brand-orange"
                        }`}
                      >
                        {order.orderStatus.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Live status progress bar */}
                {isCancelled ? (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                    <XCircle className="h-4 w-4 shrink-0" />
                    Order Cancelled
                    {order.rejectionReason ? `: ${order.rejectionReason}` : ""}
                  </div>
                ) : (
                  <div className="mt-6 grid grid-cols-5 gap-2">
                    {STEPS.map((step, idx) => {
                      const Icon = step.icon;
                      const reached = idx <= currentStepIdx;
                      return (
                        <div key={step.key} className="text-center">
                          <div
                            className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${
                              reached
                                ? "border-brand-green bg-brand-green text-white"
                                : "border-zinc-200 bg-white text-zinc-400"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <p
                            className={`mt-1.5 text-[10px] leading-tight font-semibold sm:text-[11px] ${
                              reached ? "text-zinc-900" : "text-zinc-400"
                            }`}
                          >
                            {step.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items */}
                <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
                  <div className="space-y-1.5">
                    {order.items?.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="text-zinc-700">
                          {it.quantity} × {it.food?.name || "Food Item"}
                        </span>
                        <span className="font-semibold text-zinc-900">
                          ₹{(it.price || it.food?.price || 0) * it.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 border-t border-zinc-200 pt-2 text-xs text-zinc-500">
                    Delivering to: {order.deliveryAddress} ({order.phone})
                  </p>
                </div>

                {["pending", "confirmed"].includes(order.orderStatus) && (
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => handleCancelOrder(order._id)}
                      className="btn-secondary border-red-200 text-xs text-red-600 hover:bg-red-50"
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
