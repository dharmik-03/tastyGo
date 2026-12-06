import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { removeToast } from "../store/toastSlice";

function ToastItem({ toast }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeToast(toast.id));
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast.id, dispatch]);

  const icons = {
    success: <CheckCircle2 size={20} className="text-brand-green flex-shrink-0" />,
    error: <AlertCircle size={20} className="text-danger flex-shrink-0" />,
    info: <Info size={20} className="text-brand-orange flex-shrink-0" />,
  };

  return (
    <div className={`tasty-toast animate-fade-up ${toast.type || "success"}`}>
      {icons[toast.type] || icons.success}
      <p className="mb-0 small fw-medium">{toast.message}</p>
      <button
        type="button"
        onClick={() => dispatch(removeToast(toast.id))}
        className="icon-action-btn neutral ms-2"
        aria-label="Close toast"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const toasts = useSelector((state) => state.toast.items);

  if (!toasts.length) return null;

  return (
    <div className="tasty-toast-container">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
