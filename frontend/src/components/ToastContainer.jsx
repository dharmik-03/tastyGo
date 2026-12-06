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

  const styles = {
    success: "border-emerald-200 bg-white text-zinc-900",
    error: "border-red-200 bg-white text-zinc-900",
    info: "border-orange-200 bg-white text-zinc-900",
  };

  const icons = {
    success: <CheckCircle2 className="h-5 w-5 text-brand-green shrink-0" />,
    error: <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />,
    info: <Info className="h-5 w-5 text-brand-orange shrink-0" />,
  };

  return (
    <div
      className={`animate-fade-up flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg ${
        styles[toast.type] || styles.success
      }`}
    >
      {icons[toast.type] || icons.success}
      <p className="text-sm font-medium">{toast.message}</p>
      <button
        onClick={() => dispatch(removeToast(toast.id))}
        className="ml-2 rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const toasts = useSelector((state) => state.toast.items);

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2.5">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
