import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Row, Col } from "react-bootstrap";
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
  RefreshCw,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import AdminOverviewTab from "../components/admin/AdminOverviewTab";
import AdminUsersTab from "../components/admin/AdminUsersTab";
import AdminRestaurantsTab from "../components/admin/AdminRestaurantsTab";
import AdminMenuTab from "../components/admin/AdminMenuTab";
import AdminOrdersPaymentsTab from "../components/admin/AdminOrdersPaymentsTab";
import AdminSystemTab from "../components/admin/AdminSystemTab";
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
  const [paymentSummary, setPaymentSummary] = useState({
    totalPaid: 0,
    totalPending: 0,
  });
  const [reviews, setReviews] = useState([]);
  const [reports, setReports] = useState([]);
  const [settings, setSettings] = useState(null);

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
        const res = await api.get(
          `/admin/getAll?search=${encodeURIComponent(userSearch)}`
        );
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
    <div className="container-tasty py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <span className="tasty-pill tasty-pill-green">
            Admin Control Center
          </span>
          <h1 className="h2 fw-bold mt-2 mb-0">Platform Administration</h1>
        </div>
        <button
          type="button"
          onClick={() => loadTabData(activeTab)}
          className="btn-tasty-secondary"
          style={{ fontSize: "0.75rem", padding: "0.5rem 1rem" }}
        >
          <RefreshCw size={14} /> Refresh Data
        </button>
      </div>

      <Row className="g-4 mt-2">
        <Col lg={3}>
          <div className="tasty-card dashboard-sidebar">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`dashboard-tab-btn ${activeTab === t.id ? "active" : ""}`}
                >
                  <Icon size={16} className="flex-shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </Col>

        <Col lg={9}>
          {loading ? (
            <LoadingSpinner text="Loading admin module..." />
          ) : (
            <>
              {activeTab === "overview" && <AdminOverviewTab stats={stats} />}

              {activeTab === "users" && (
                <AdminUsersTab
                  users={users}
                  userSearch={userSearch}
                  setUserSearch={setUserSearch}
                  onSearch={() => loadTabData("users")}
                  onToggleVerify={handleToggleUserVerify}
                  onToggleBlock={handleToggleUserBlock}
                  onDelete={handleDeleteUser}
                />
              )}

              {activeTab === "restaurants" && (
                <AdminRestaurantsTab
                  providers={providers}
                  restaurants={restaurants}
                  onVerifyProvider={handleVerifyProvider}
                  onDeleteProvider={handleDeleteProvider}
                  onVerifyRestaurant={handleVerifyRestaurant}
                  onDeleteRestaurant={handleDeleteRestaurant}
                />
              )}

              {(activeTab === "foods" || activeTab === "categories") && (
                <AdminMenuTab
                  mode={activeTab}
                  foods={foods}
                  categories={categories}
                  catForm={catForm}
                  setCatForm={setCatForm}
                  setCatFile={setCatFile}
                  onToggleFood={handleToggleFood}
                  onDeleteFood={handleDeleteFood}
                  onAddCategory={handleAddCategory}
                  onDeleteCategory={handleDeleteCategory}
                />
              )}

              {(activeTab === "orders" ||
                activeTab === "coupons" ||
                activeTab === "payments") && (
                <AdminOrdersPaymentsTab
                  mode={activeTab}
                  orders={orders}
                  coupons={coupons}
                  couponForm={couponForm}
                  setCouponForm={setCouponForm}
                  payments={payments}
                  paymentSummary={paymentSummary}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onAddCoupon={handleAddCoupon}
                  onToggleCoupon={handleToggleCoupon}
                  onDeleteCoupon={handleDeleteCoupon}
                  onUpdatePayment={handleUpdatePayment}
                />
              )}

              {(activeTab === "reviews" ||
                activeTab === "reports" ||
                activeTab === "settings") && (
                <AdminSystemTab
                  mode={activeTab}
                  reviews={reviews}
                  reports={reports}
                  settings={settings}
                  setSettings={setSettings}
                  onDeleteReview={handleDeleteReview}
                  onExportCsv={exportReportsCsv}
                  onSaveSettings={handleSaveSettings}
                />
              )}
            </>
          )}
        </Col>
      </Row>
    </div>
  );
}
