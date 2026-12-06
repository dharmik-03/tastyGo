import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import {
  LayoutDashboard,
  Users,
  Store,
  Utensils,
  Grid,
  ClipboardList,
  Ticket,
  CreditCard,
  MessageSquare,
  BarChart3,
  Settings,
  Trash2,
  CheckCircle2,
  XCircle,
  Plus,
  Download,
  RefreshCw,
  ShieldCheck,
  Ban,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import { showToast } from "../store/toastSlice";

const TABS = [
  { id: "overview", label: "Overview & Analytics", icon: LayoutDashboard },
  { id: "users", label: "Users", icon: Users },
  { id: "restaurants", label: "Restaurants & Partners", icon: Store },
  { id: "foods", label: "Foods", icon: Utensils },
  { id: "categories", label: "Categories", icon: Grid },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "coupons", label: "Coupons", icon: Ticket },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "reviews", label: "Reviews", icon: MessageSquare },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [restaurants, setRestaurants] = useState([]);
  const [providers, setProviders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState({ totalPaid: 0, totalPending: 0 });
  const [reviews, setReviews] = useState([]);
  const [reports, setReports] = useState([]);
  const [settings, setSettings] = useState(null);

  // Forms
  const [catForm, setCatForm] = useState({ name: "", description: "", image: "" });
  const [catFile, setCatFile] = useState(null);
  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    discountType: "percentage",
    discountValue: 15,
    minOrderAmount: 199,
    maxDiscount: 100,
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    usageLimit: 100,
  });

  const loadTabData = async (tab = activeTab) => {
    setLoading(true);
    try {
      if (tab === "overview") {
        const res = await api.get("/admin/stats");
        setStats(res.data.stats);
      } else if (tab === "users") {
        const res = await api.get(`/admin/getAll?search=${encodeURIComponent(userSearch)}`);
        setUsers(res.data.users || []);
      } else if (tab === "restaurants") {
        const [rRes, pRes] = await Promise.all([
          api.get("/restaurant/getAllrestaurant?limit=50"),
          api.get("/provider/getAll"),
        ]);
        setRestaurants(rRes.data.restaurant || []);
        setProviders(pRes.data.providers || []);
      } else if (tab === "foods") {
        const res = await api.get("/food/allFood?limit=100");
        setFoods(res.data.foods || []);
      } else if (tab === "categories") {
        const res = await api.get("/category/all");
        setCategories(res.data.categories || []);
      } else if (tab === "orders") {
        const res = await api.get("/order/all?limit=50");
        setOrders(res.data.orders || []);
      } else if (tab === "coupons") {
        const res = await api.get("/coupon/all");
        setCoupons(res.data.coupons || []);
      } else if (tab === "payments") {
        const res = await api.get("/payment/all");
        setPayments(res.data.payments || []);
        setPaymentSummary(res.data.summary || { totalPaid: 0, totalPending: 0 });
      } else if (tab === "reviews") {
        const res = await api.get("/review/all");
        setReviews(res.data.reviews || []);
      } else if (tab === "reports") {
        const res = await api.get("/admin/reports");
        setReports(res.data.monthlyReports || []);
      } else if (tab === "settings") {
        const res = await api.get("/admin/settings");
        setSettings(res.data.settings);
      }
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTabData(activeTab);
  }, [activeTab]);

  // Handlers
  const handleToggleUserBlock = async (u) => {
    try {
      await api.patch(`/admin/update/${u._id}`, { isBlocked: !u.isBlocked });
      dispatch(showToast(`User ${u.isBlocked ? "unblocked" : "blocked"}`));
      loadTabData("users");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleToggleUserVerify = async (u) => {
    try {
      await api.patch(`/admin/update/${u._id}`, { isVerified: !u.isVerified });
      dispatch(showToast("User verification updated"));
      loadTabData("users");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Delete this user permanently?")) return;
    try {
      await api.delete(`/admin/delete/${id}`);
      dispatch(showToast("User deleted"));
      loadTabData("users");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleVerifyProvider = async (id, status) => {
    try {
      await api.patch(`/provider/verify/${id}`, { status });
      dispatch(showToast(`Provider ${status}`));
      loadTabData("restaurants");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleDeleteProvider = async (id) => {
    if (!window.confirm("Delete this partner application permanently?")) return;
    try {
      await api.delete(`/provider/delete/${id}`);
      dispatch(showToast("Partner application deleted"));
      loadTabData("restaurants");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleVerifyRestaurant = async (id, isVerified) => {
    try {
      await api.patch(`/admin/restaurant/verify/${id}`, { isVerified });
      dispatch(showToast("Restaurant verification updated"));
      loadTabData("restaurants");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleDeleteRestaurant = async (id) => {
    if (!window.confirm("Delete this restaurant?")) return;
    try {
      await api.delete(`/restaurant/delete/${id}`);
      dispatch(showToast("Restaurant deleted"));
      loadTabData("restaurants");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleToggleFood = async (id) => {
    try {
      await api.patch(`/food/toggle-availability/${id}`);
      dispatch(showToast("Food availability updated"));
      loadTabData("foods");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleDeleteFood = async (id) => {
    if (!window.confirm("Delete this dish?")) return;
    try {
      await api.delete(`/food/delete/${id}`);
      dispatch(showToast("Food deleted"));
      loadTabData("foods");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("name", catForm.name);
      fd.append("description", catForm.description);
      if (catFile) fd.append("image", catFile);
      else if (catForm.image) fd.append("image", catForm.image);

      await api.post("/category/add", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setCatForm({ name: "", description: "", image: "" });
      setCatFile(null);
      dispatch(showToast("Category created"));
      loadTabData("categories");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await api.delete(`/category/delete/${id}`);
      dispatch(showToast("Category deleted"));
      loadTabData("categories");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleUpdateOrderStatus = async (id, status) => {
    try {
      await api.patch(`/order/status/${id}`, { status });
      dispatch(showToast("Order status updated"));
      loadTabData("orders");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    try {
      await api.post("/coupon/add", couponForm);
      dispatch(showToast("Coupon created"));
      setCouponForm({ ...couponForm, code: "", description: "" });
      loadTabData("coupons");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleToggleCoupon = async (c) => {
    try {
      await api.patch(`/coupon/update/${c._id}`, { isActive: !c.isActive });
      dispatch(showToast("Coupon updated"));
      loadTabData("coupons");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleDeleteCoupon = async (id) => {
    try {
      await api.delete(`/coupon/delete/${id}`);
      dispatch(showToast("Coupon deleted"));
      loadTabData("coupons");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleUpdatePayment = async (id, status) => {
    try {
      await api.patch(`/payment/update/${id}`, { status });
      dispatch(showToast("Payment status updated"));
      loadTabData("payments");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      await api.delete(`/review/delete/${id}`);
      dispatch(showToast("Review removed"));
      loadTabData("reviews");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch("/admin/settings", settings);
      setSettings(res.data.settings);
      dispatch(showToast("Platform settings saved"));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const exportReportsCsv = () => {
    const header = "Month,Total Orders,Delivered,Cancelled,Revenue,Discounts\n";
    const rows = reports
      .map(
        (r) =>
          `${r.month},${r.totalOrders},${r.deliveredOrders},${r.cancelledOrders},${r.revenue},${r.discounts}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tastygo-monthly-report.csv";
    a.click();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="rounded-full bg-brand-greenLight px-3 py-1 text-xs font-bold text-brand-green">
            Admin Control Center
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-900">
            Platform Administration
          </h1>
        </div>
        <button onClick={() => loadTabData(activeTab)} className="btn-secondary text-xs">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="card-surface flex flex-row gap-1 overflow-x-auto p-2 lg:flex-col">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                    active
                      ? "bg-brand-orange text-white shadow-sm"
                      : "text-zinc-600 hover:bg-slate-100 hover:text-zinc-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9">
          {loading ? (
            <LoadingSpinner text="Loading admin module..." />
          ) : (
            <>
              {/* 1. OVERVIEW */}
              {activeTab === "overview" && stats && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      { label: "Total Revenue", val: `₹${stats.totalRevenue}`, accent: "text-brand-orange" },
                      { label: "Total Orders", val: stats.totalOrders, accent: "text-zinc-900" },
                      { label: "Restaurants", val: stats.totalRestaurants, accent: "text-brand-green" },
                      { label: "Customers", val: stats.totalUsers, accent: "text-zinc-900" },
                    ].map((kpi) => (
                      <div key={kpi.label} className="card-surface p-5">
                        <p className="text-xs font-semibold text-zinc-500">{kpi.label}</p>
                        <p className={`mt-2 text-2xl font-extrabold ${kpi.accent}`}>
                          {kpi.val}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* 7-Day Revenue Bar Chart */}
                  <div className="card-surface p-6">
                    <h3 className="text-base font-bold text-zinc-900">
                      7-Day Revenue & Order Volume
                    </h3>
                    <div className="mt-6 flex h-48 items-end gap-3">
                      {stats.timeline.map((day) => {
                        const maxRev = Math.max(
                          1,
                          ...stats.timeline.map((d) => d.revenue)
                        );
                        const heightPct = Math.max(8, Math.round((day.revenue / maxRev) * 100));
                        return (
                          <div
                            key={day.date}
                            className="flex flex-1 flex-col items-center gap-2"
                          >
                            <span className="text-[11px] font-bold text-zinc-600">
                              ₹{day.revenue}
                            </span>
                            <div className="flex h-32 w-full items-end rounded-xl bg-slate-100 p-1">
                              <div
                                style={{ height: `${heightPct}%` }}
                                className="w-full rounded-lg bg-gradient-to-t from-brand-orange to-amber-400 transition-all"
                                title={`${day.orders} orders`}
                              />
                            </div>
                            <span className="text-[10px] font-medium text-zinc-400">
                              {day.date.slice(5)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {/* Top Restaurants */}
                    <div className="card-surface p-6">
                      <h3 className="text-base font-bold text-zinc-900">
                        Top Restaurants
                      </h3>
                      <div className="mt-4 space-y-3">
                        {stats.topRestaurants?.length === 0 ? (
                          <p className="text-xs text-zinc-500">No sales data yet.</p>
                        ) : (
                          stats.topRestaurants.map((r) => (
                            <div
                              key={r._id}
                              className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
                            >
                              <div>
                                <p className="font-bold text-zinc-900">{r.name}</p>
                                <p className="text-xs text-zinc-500">{r.orders} orders</p>
                              </div>
                              <span className="font-extrabold text-brand-green">
                                ₹{r.revenue}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Order Status Breakdown */}
                    <div className="card-surface p-6">
                      <h3 className="text-base font-bold text-zinc-900">
                        Orders by Status
                      </h3>
                      <div className="mt-4 space-y-2.5 text-sm">
                        {Object.entries(stats.statusBreakdown || {}).map(([st, cnt]) => (
                          <div key={st} className="flex items-center justify-between">
                            <span className="capitalize text-zinc-600">
                              {st.replace(/_/g, " ")}
                            </span>
                            <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-bold text-zinc-900">
                              {cnt}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. USERS */}
              {activeTab === "users" && (
                <div className="card-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-zinc-900">
                      User Management ({users.length})
                    </h2>
                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search e.g. Lucas Mitchell, email..."
                        className="input-field py-2 text-xs sm:w-56"
                      />
                      <button
                        onClick={() => loadTabData("users")}
                        className="btn-primary px-4 py-2 text-xs"
                      >
                        Search
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-zinc-200 text-zinc-500 uppercase">
                        <tr>
                          <th className="py-3 pr-3">User</th>
                          <th className="py-3 pr-3">Role</th>
                          <th className="py-3 pr-3">Mobile</th>
                          <th className="py-3 pr-3">Status</th>
                          <th className="py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {users.map((u) => (
                          <tr key={u._id}>
                            <td className="py-3 pr-3">
                              <p className="font-bold text-zinc-900">{u.name}</p>
                              <p className="text-zinc-500">{u.email}</p>
                            </td>
                            <td className="py-3 pr-3">
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold uppercase text-zinc-700">
                                {u.Role}
                              </span>
                            </td>
                            <td className="py-3 pr-3 text-zinc-600">{u.MobileNumber}</td>
                            <td className="py-3 pr-3">
                              <span
                                className={`rounded-full px-2 py-0.5 font-bold ${
                                  u.isBlocked
                                    ? "bg-red-50 text-red-600"
                                    : u.isVerified
                                      ? "bg-brand-greenLight text-brand-green"
                                      : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {u.isBlocked
                                  ? "Blocked"
                                  : u.isVerified
                                    ? "Verified"
                                    : "Unverified"}
                              </span>
                            </td>
                            <td className="py-3 text-right space-x-2">
                              <button
                                onClick={() => handleToggleUserVerify(u)}
                                title="Toggle verify"
                                className="rounded-lg p-1.5 text-brand-green hover:bg-brand-greenLight"
                              >
                                <ShieldCheck className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleToggleUserBlock(u)}
                                title="Toggle block"
                                className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u._id)}
                                title="Delete user"
                                className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 3. RESTAURANTS & PROVIDERS */}
              {activeTab === "restaurants" && (
                <div className="space-y-6">
                  <div className="card-surface p-6">
                    <h2 className="text-lg font-bold text-zinc-900">
                      Partner Applications ({providers.length})
                    </h2>
                    <div className="mt-4 space-y-3">
                      {providers.length === 0 ? (
                        <p className="text-xs text-zinc-500">No partner applications yet.</p>
                      ) : (
                        providers.map((p) => {
                          const appStatus =
                            p.status || (p.isVerified ? "approved" : "pending");
                          return (
                            <div
                              key={p._id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-100 bg-slate-50 p-4 text-xs"
                            >
                              <div>
                                <p className="font-bold text-zinc-900">
                                  {p.Providername
                                    ? `${p.Providername.name} (${p.Providername.email})`
                                    : "Deleted User (Orphaned Application)"}
                                </p>
                                <p className="mt-1 text-zinc-500">
                                  Account: {p.AccNumber} • Status:{" "}
                                  <span
                                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                      appStatus === "approved"
                                        ? "bg-brand-greenLight text-brand-green"
                                        : appStatus === "rejected"
                                          ? "bg-red-50 text-red-600"
                                          : "bg-amber-50 text-amber-700"
                                    }`}
                                  >
                                    {appStatus}
                                  </span>
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleVerifyProvider(p._id, "approved")}
                                  disabled={appStatus === "approved"}
                                  className="inline-flex items-center gap-1 rounded-lg bg-brand-green px-3 py-1.5 font-bold text-white disabled:opacity-40"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                                </button>
                                <button
                                  onClick={() => handleVerifyProvider(p._id, "rejected")}
                                  disabled={appStatus === "rejected"}
                                  className="inline-flex items-center gap-1 rounded-lg bg-red-500 px-3 py-1.5 font-bold text-white disabled:opacity-40"
                                >
                                  <XCircle className="h-3.5 w-3.5" /> Reject
                                </button>
                                <button
                                  onClick={() => handleDeleteProvider(p._id)}
                                  title="Delete application"
                                  className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="card-surface p-6">
                    <h2 className="text-lg font-bold text-zinc-900">
                      All Restaurants ({restaurants.length})
                    </h2>
                    <div className="mt-4 space-y-3">
                      {restaurants.map((r) => (
                        <div
                          key={r._id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-100 p-3 text-xs"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={r.Image}
                              alt={r.RestaurantName}
                              className="h-12 w-12 rounded-xl object-cover"
                            />
                            <div>
                              <p className="font-bold text-zinc-900">{r.RestaurantName}</p>
                              <p className="text-zinc-500">
                                {r.City}, {r.State} • Owner: {r.Owner?.name || "Partner"}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleVerifyRestaurant(r._id, !r.isVerified)}
                              className={`rounded-lg px-3 py-1.5 font-bold ${
                                r.isVerified
                                  ? "bg-brand-greenLight text-brand-green"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {r.isVerified ? "Verified" : "Unverified"}
                            </button>
                            <button
                              onClick={() => handleDeleteRestaurant(r._id)}
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. FOODS */}
              {activeTab === "foods" && (
                <div className="card-surface p-6">
                  <h2 className="text-lg font-bold text-zinc-900">
                    All Menu Items ({foods.length})
                  </h2>
                  <div className="mt-4 space-y-3">
                    {foods.map((f) => (
                      <div
                        key={f._id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-100 p-3 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={f.image?.[0]}
                            alt={f.name}
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                          <div>
                            <p className="font-bold text-zinc-900">{f.name}</p>
                            <p className="text-zinc-500">
                              {f.restaurantName?.RestaurantName} • ₹{f.price}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleFood(f._id)}
                            className={`rounded-lg px-3 py-1.5 font-bold ${
                              f.isAvailable
                                ? "bg-brand-greenLight text-brand-green"
                                : "bg-zinc-100 text-zinc-500"
                            }`}
                          >
                            {f.isAvailable ? "Available" : "Unavailable"}
                          </button>
                          <button
                            onClick={() => handleDeleteFood(f._id)}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. CATEGORIES */}
              {activeTab === "categories" && (
                <div className="space-y-6">
                  <form onSubmit={handleAddCategory} className="card-surface p-6">
                    <h2 className="text-lg font-bold text-zinc-900">Add Category</h2>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        required
                        placeholder="Category name (e.g. Wood-Fired Pizza)"
                        value={catForm.name}
                        onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                        className="input-field"
                      />
                      <input
                        type="text"
                        placeholder="Description"
                        value={catForm.description}
                        onChange={(e) =>
                          setCatForm({ ...catForm, description: e.target.value })
                        }
                        className="input-field"
                      />
                      <input
                        type="url"
                        placeholder="Image URL (or upload below)"
                        value={catForm.image}
                        onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setCatFile(e.target.files?.[0] || null)}
                        className="text-xs"
                      />
                      <button type="submit" className="btn-primary text-xs">
                        <Plus className="h-4 w-4" /> Create Category
                      </button>
                    </div>
                  </form>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {categories.map((cat) => (
                      <div key={cat._id} className="card-surface flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={cat.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200"}
                            alt={cat.name}
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                          <div>
                            <p className="font-bold capitalize text-zinc-900">{cat.name}</p>
                            <p className="text-xs text-zinc-500">{cat.foodCount || 0} dishes</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteCategory(cat._id)}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6. ORDERS */}
              {activeTab === "orders" && (
                <div className="card-surface p-6">
                  <h2 className="text-lg font-bold text-zinc-900">
                    All Platform Orders ({orders.length})
                  </h2>
                  <div className="mt-4 space-y-3">
                    {orders.map((o) => (
                      <div
                        key={o._id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-100 p-4 text-xs"
                      >
                        <div>
                          <p className="font-bold text-zinc-900">
                            #{o._id.slice(-6).toUpperCase()} — {o.restaurant?.RestaurantName}
                          </p>
                          <p className="text-zinc-500">
                            Customer: {o.customerName?.name} • ₹{o.totalAmount} •{" "}
                            {new Date(o.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <select
                          value={o.orderStatus}
                          onChange={(e) => handleUpdateOrderStatus(o._id, e.target.value)}
                          className="input-field w-auto py-1.5 text-xs font-bold"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="preparing">Preparing</option>
                          <option value="out_for_delivery">Out for Delivery</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 7. COUPONS */}
              {activeTab === "coupons" && (
                <div className="space-y-6">
                  <form onSubmit={handleAddCoupon} className="card-surface p-6">
                    <h2 className="text-lg font-bold text-zinc-900">Create Promo Coupon</h2>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        required
                        placeholder="Code (e.g. SAVE25)"
                        value={couponForm.code}
                        onChange={(e) =>
                          setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                        }
                        className="input-field uppercase"
                      />
                      <select
                        value={couponForm.discountType}
                        onChange={(e) =>
                          setCouponForm({ ...couponForm, discountType: e.target.value })
                        }
                        className="input-field"
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="flat">Flat Amount (₹)</option>
                      </select>
                      <input
                        type="number"
                        required
                        min={1}
                        placeholder="Discount Value"
                        value={couponForm.discountValue}
                        onChange={(e) =>
                          setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })
                        }
                        className="input-field"
                      />
                      <input
                        type="number"
                        placeholder="Min Order (₹)"
                        value={couponForm.minOrderAmount}
                        onChange={(e) =>
                          setCouponForm({ ...couponForm, minOrderAmount: Number(e.target.value) })
                        }
                        className="input-field"
                      />
                      <input
                        type="date"
                        required
                        value={couponForm.expiresAt}
                        onChange={(e) =>
                          setCouponForm({ ...couponForm, expiresAt: e.target.value })
                        }
                        className="input-field"
                      />
                      <input
                        type="text"
                        placeholder="e.g. 20% off weekend special"
                        value={couponForm.description}
                        onChange={(e) =>
                          setCouponForm({ ...couponForm, description: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <button type="submit" className="btn-primary mt-4 text-xs">
                      <Plus className="h-4 w-4" /> Create Coupon
                    </button>
                  </form>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {coupons.map((c) => (
                      <div key={c._id} className="card-surface flex items-center justify-between p-4 text-xs">
                        <div>
                          <p className="text-base font-extrabold text-brand-orange">{c.code}</p>
                          <p className="text-zinc-600">{c.description}</p>
                          <p className="mt-1 text-zinc-400">
                            Used {c.usedCount}/{c.usageLimit} • Min ₹{c.minOrderAmount}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleCoupon(c)}
                            className={`rounded-lg px-2.5 py-1 font-bold ${
                              c.isActive
                                ? "bg-brand-greenLight text-brand-green"
                                : "bg-zinc-100 text-zinc-500"
                            }`}
                          >
                            {c.isActive ? "Active" : "Paused"}
                          </button>
                          <button
                            onClick={() => handleDeleteCoupon(c._id)}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 8. PAYMENTS */}
              {activeTab === "payments" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="card-surface p-5">
                      <p className="text-xs font-semibold text-zinc-500">Total Collected</p>
                      <p className="mt-1 text-2xl font-extrabold text-brand-green">
                        ₹{paymentSummary.totalPaid}
                      </p>
                    </div>
                    <div className="card-surface p-5">
                      <p className="text-xs font-semibold text-zinc-500">Pending Collection</p>
                      <p className="mt-1 text-2xl font-extrabold text-amber-600">
                        ₹{paymentSummary.totalPending}
                      </p>
                    </div>
                  </div>

                  <div className="card-surface p-6">
                    <h2 className="text-lg font-bold text-zinc-900">Payment Transactions</h2>
                    <div className="mt-4 space-y-3">
                      {payments.map((p) => (
                        <div
                          key={p._id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-100 p-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-zinc-900">
                              {p.transactionId} • ₹{p.amount} ({p.method.toUpperCase()})
                            </p>
                            <p className="text-zinc-500">
                              {p.user?.name} → {p.restaurant?.RestaurantName}
                            </p>
                          </div>
                          <select
                            value={p.status}
                            onChange={(e) => handleUpdatePayment(p._id, e.target.value)}
                            className="input-field w-auto py-1 text-xs font-bold"
                          >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 9. REVIEWS */}
              {activeTab === "reviews" && (
                <div className="card-surface p-6">
                  <h2 className="text-lg font-bold text-zinc-900">
                    All Customer Reviews ({reviews.length})
                  </h2>
                  <div className="mt-4 space-y-3">
                    {reviews.map((rev) => (
                      <div
                        key={rev._id}
                        className="flex items-start justify-between gap-4 rounded-xl border border-zinc-100 p-4 text-xs"
                      >
                        <div>
                          <p className="font-bold text-zinc-900">
                            {rev.user?.name} • {rev.restaurant?.RestaurantName} •{" "}
                            <span className="text-amber-600">{rev.rating} ★</span>
                          </p>
                          <p className="mt-1 text-sm text-zinc-700">{rev.comment}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteReview(rev._id)}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 10. REPORTS */}
              {activeTab === "reports" && (
                <div className="card-surface p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-zinc-900">Monthly Performance Reports</h2>
                    <button onClick={exportReportsCsv} className="btn-primary text-xs">
                      <Download className="h-4 w-4" /> Export CSV
                    </button>
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-zinc-200 text-zinc-500 uppercase">
                        <tr>
                          <th className="py-3">Month</th>
                          <th className="py-3">Orders</th>
                          <th className="py-3">Delivered</th>
                          <th className="py-3">Cancelled</th>
                          <th className="py-3">Discounts</th>
                          <th className="py-3 text-right">Revenue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {reports.map((r) => (
                          <tr key={r.month}>
                            <td className="py-3 font-bold">{r.month}</td>
                            <td className="py-3">{r.totalOrders}</td>
                            <td className="py-3 text-brand-green font-semibold">{r.deliveredOrders}</td>
                            <td className="py-3 text-red-500">{r.cancelledOrders}</td>
                            <td className="py-3">₹{r.discounts}</td>
                            <td className="py-3 text-right font-extrabold">₹{r.revenue}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 11. SETTINGS */}
              {activeTab === "settings" && settings && (
                <form onSubmit={handleSaveSettings} className="card-surface space-y-5 p-6">
                  <h2 className="text-lg font-bold text-zinc-900">Platform Settings</h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-zinc-700">
                        Platform Name
                      </label>
                      <input
                        type="text"
                        value={settings.platformName}
                        onChange={(e) =>
                          setSettings({ ...settings, platformName: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-zinc-700">
                        Default Delivery Fee (₹)
                      </label>
                      <input
                        type="number"
                        value={settings.deliveryFee}
                        onChange={(e) =>
                          setSettings({ ...settings, deliveryFee: Number(e.target.value) })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-zinc-700">
                        Free Delivery Above (₹)
                      </label>
                      <input
                        type="number"
                        value={settings.freeDeliveryAbove}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            freeDeliveryAbove: Number(e.target.value),
                          })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-zinc-700">
                        GST / Tax (%)
                      </label>
                      <input
                        type="number"
                        value={settings.taxPercentage}
                        onChange={(e) =>
                          setSettings({ ...settings, taxPercentage: Number(e.target.value) })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-zinc-700">
                        Support Email
                      </label>
                      <input
                        type="email"
                        value={settings.supportEmail}
                        onChange={(e) =>
                          setSettings({ ...settings, supportEmail: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-zinc-700">
                        Support Phone
                      </label>
                      <input
                        type="text"
                        value={settings.supportPhone}
                        onChange={(e) =>
                          setSettings({ ...settings, supportPhone: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-6 pt-2 text-xs font-bold text-zinc-700">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={settings.allowNewRegistrations}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            allowNewRegistrations: e.target.checked,
                          })
                        }
                      />
                      Allow New User Registrations
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={settings.maintenanceMode}
                        onChange={(e) =>
                          setSettings({ ...settings, maintenanceMode: e.target.checked })
                        }
                      />
                      Maintenance Mode
                    </label>
                  </div>
                  <button type="submit" className="btn-primary">
                    Save Settings
                  </button>
                </form>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
