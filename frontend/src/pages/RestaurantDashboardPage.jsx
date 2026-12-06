import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import {
  LayoutDashboard,
  Store,
  Utensils,
  ClipboardList,
  IndianRupee,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Star,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import { showToast } from "../store/toastSlice";

const TABS = [
  { id: "overview", label: "Overview & Analytics", icon: LayoutDashboard },
  { id: "orders", label: "Incoming & Past Orders", icon: ClipboardList },
  { id: "foods", label: "Menu & Food Items", icon: Utensils },
  { id: "restaurants", label: "Restaurant Profile", icon: Store },
  { id: "earnings", label: "Earnings", icon: IndianRupee },
  { id: "reviews", label: "Reviews & Replies", icon: MessageSquare },
];

export default function RestaurantDashboardPage() {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  const [analytics, setAnalytics] = useState(null);
  const [myRestaurants, setMyRestaurants] = useState([]);
  const [myFoods, setMyFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState("active");
  const [reviews, setReviews] = useState([]);

  // Add/Edit Food modal/form
  const [showFoodForm, setShowFoodForm] = useState(false);
  const [editingFoodId, setEditingFoodId] = useState(null);
  const [foodForm, setFoodForm] = useState({
    name: "",
    price: "",
    discountPrice: "",
    restaurantName: "",
    category: "",
    description: "",
    isVeg: true,
    isAvailable: true,
    prepTime: "15-20 mins",
    imageUrl: "",
  });
  const [foodFiles, setFoodFiles] = useState([]);

  // Restaurant edit form
  const [editingRest, setEditingRest] = useState(null);

  // Review reply
  const [replyDrafts, setReplyDrafts] = useState({});

  const loadAll = async () => {
    setLoading(true);
    try {
      const [anRes, restRes, foodRes, catRes, ordRes, revRes] = await Promise.all([
        api.get("/restaurant/analytics/summary"),
        api.get("/restaurant/my"),
        api.get("/food/my"),
        api.get("/category/all"),
        api.get("/order/restaurant-orders"),
        api.get("/review/my-restaurant"),
      ]);
      setAnalytics(anRes.data.analytics);
      const rests = restRes.data.restaurants || [];
      setMyRestaurants(rests);
      setMyFoods(foodRes.data.foods || []);
      const cats = catRes.data.categories || [];
      setCategories(cats);
      setOrders(ordRes.data.orders || []);
      setReviews(revRes.data.reviews || []);

      if (rests.length > 0 && !foodForm.restaurantName) {
        setFoodForm((f) => ({ ...f, restaurantName: rests[0]._id }));
      }
      if (cats.length > 0 && !foodForm.category) {
        setFoodForm((f) => ({ ...f, category: cats[0]._id }));
      }
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleOrderStatus = async (orderId, status, rejectionReason = "") => {
    try {
      await api.patch(`/order/status/${orderId}`, { status, rejectionReason });
      dispatch(showToast(`Order marked as ${status.replace(/_/g, " ")}`));
      loadAll();
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleSaveFood = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("name", foodForm.name);
      fd.append("price", foodForm.price);
      if (foodForm.discountPrice) fd.append("discountPrice", foodForm.discountPrice);
      fd.append("restaurantName", foodForm.restaurantName);
      fd.append("category", foodForm.category);
      fd.append("description", foodForm.description);
      fd.append("isVeg", foodForm.isVeg);
      fd.append("isAvailable", foodForm.isAvailable);
      fd.append("prepTime", foodForm.prepTime);

      if (foodFiles.length > 0) {
        foodFiles.forEach((f) => fd.append("image", f));
      } else if (foodForm.imageUrl.trim()) {
        fd.append("image", foodForm.imageUrl.trim());
      }

      if (editingFoodId) {
        await api.patch(`/food/update/${editingFoodId}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        dispatch(showToast("Food updated successfully"));
      } else {
        await api.post("/food/add", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        dispatch(showToast("Food item added to menu"));
      }

      setShowFoodForm(false);
      setEditingFoodId(null);
      setFoodFiles([]);
      loadAll();
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const openEditFood = (food) => {
    setEditingFoodId(food._id);
    setFoodForm({
      name: food.name,
      price: food.price,
      discountPrice: food.discountPrice || "",
      restaurantName: food.restaurantName?._id || food.restaurantName,
      category: food.category?._id || food.category,
      description: food.description,
      isVeg: food.isVeg !== false,
      isAvailable: food.isAvailable,
      prepTime: food.prepTime || "15-20 mins",
      imageUrl: food.image?.[0] || "",
    });
    setShowFoodForm(true);
  };

  const handleToggleFoodAvailability = async (id) => {
    try {
      await api.patch(`/food/toggle-availability/${id}`);
      dispatch(showToast("Availability updated"));
      loadAll();
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleDeleteFood = async (id) => {
    if (!window.confirm("Remove this dish from your menu?")) return;
    try {
      await api.delete(`/food/delete/${id}`);
      dispatch(showToast("Dish deleted"));
      loadAll();
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleToggleOpen = async (id) => {
    try {
      const res = await api.patch(`/restaurant/toggle-open/${id}`);
      dispatch(showToast(res.data.message));
      loadAll();
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleUpdateRestaurant = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/restaurant/update/${editingRest._id}`, {
        RestaurantName: editingRest.RestaurantName,
        Description: editingRest.Description,
        Location: editingRest.Location,
        City: editingRest.City,
        State: editingRest.State,
        ContactNumber: editingRest.ContactNumber,
        OpeningTime: editingRest.OpeningTime,
        ClosingTime: editingRest.ClosingTime,
        deliveryTime: editingRest.deliveryTime,
        minOrder: Number(editingRest.minOrder),
      });
      dispatch(showToast("Restaurant profile updated"));
      setEditingRest(null);
      loadAll();
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleReplySubmit = async (reviewId) => {
    const reply = replyDrafts[reviewId];
    if (!reply || !reply.trim()) return;
    try {
      await api.patch(`/review/reply/${reviewId}`, { reply });
      dispatch(showToast("Reply posted"));
      loadAll();
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === "active") {
      return ["pending", "confirmed", "preparing", "out_for_delivery"].includes(
        o.orderStatus
      );
    }
    if (orderFilter === "history") {
      return ["delivered", "cancelled"].includes(o.orderStatus);
    }
    return true;
  });

  const deliveredOrders = orders.filter((o) => o.orderStatus === "delivered");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="rounded-full bg-brand-orangeLight px-3 py-1 text-xs font-bold text-brand-orange">
            Partner Studio
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-900">
            Restaurant Dashboard
          </h1>
        </div>
        <button onClick={loadAll} className="btn-secondary text-xs">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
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
                      : "text-zinc-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </aside>

        <main className="lg:col-span-9">
          {loading ? (
            <LoadingSpinner text="Loading Partner Studio..." />
          ) : (
            <>
              {/* OVERVIEW & ANALYTICS */}
              {activeTab === "overview" && analytics && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="card-surface p-5">
                      <p className="text-xs font-semibold text-zinc-500">Total Earnings</p>
                      <p className="mt-2 text-2xl font-extrabold text-brand-green">
                        ₹{analytics.totalEarnings}
                      </p>
                    </div>
                    <div className="card-surface p-5">
                      <p className="text-xs font-semibold text-zinc-500">Total Orders</p>
                      <p className="mt-2 text-2xl font-extrabold text-zinc-900">
                        {analytics.totalOrders}
                      </p>
                    </div>
                    <div className="card-surface p-5">
                      <p className="text-xs font-semibold text-zinc-500">Menu Dishes</p>
                      <p className="mt-2 text-2xl font-extrabold text-brand-orange">
                        {analytics.availableFoods}/{analytics.totalFoods}
                      </p>
                    </div>
                    <div className="card-surface p-5">
                      <p className="text-xs font-semibold text-zinc-500">Avg Rating</p>
                      <p className="mt-2 text-2xl font-extrabold text-zinc-900">
                        {analytics.avgRating || "New"} ★
                      </p>
                    </div>
                  </div>

                  {/* 7-Day Revenue Bar Chart */}
                  <div className="card-surface p-6">
                    <h3 className="text-base font-bold text-zinc-900">
                      7-Day Kitchen Revenue
                    </h3>
                    <div className="mt-6 flex h-44 items-end gap-3">
                      {analytics.dailyStats?.map((d) => {
                        const max = Math.max(1, ...analytics.dailyStats.map((x) => x.revenue));
                        const pct = Math.max(8, Math.round((d.revenue / max) * 100));
                        return (
                          <div key={d.date} className="flex flex-1 flex-col items-center gap-2">
                            <span className="text-[11px] font-bold text-zinc-600">
                              ₹{d.revenue}
                            </span>
                            <div className="flex h-28 w-full items-end rounded-xl bg-slate-100 p-1">
                              <div
                                style={{ height: `${pct}%` }}
                                className="w-full rounded-lg bg-brand-green"
                              />
                            </div>
                            <span className="text-[10px] text-zinc-400">
                              {d.date.slice(5)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Top Selling Dishes */}
                  <div className="card-surface p-6">
                    <h3 className="text-base font-bold text-zinc-900">Top Selling Dishes</h3>
                    <div className="mt-4 space-y-2.5">
                      {analytics.topFoods?.length === 0 ? (
                        <p className="text-xs text-zinc-500">No orders yet.</p>
                      ) : (
                        analytics.topFoods.map((tf, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm"
                          >
                            <span className="font-bold text-zinc-900">{tf.name}</span>
                            <span className="text-xs font-semibold text-zinc-600">
                              {tf.quantity} sold •{" "}
                              <span className="text-brand-green">₹{tf.revenue}</span>
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* INCOMING & PAST ORDERS */}
              {activeTab === "orders" && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    {[
                      { id: "active", label: "Incoming / Active" },
                      { id: "history", label: "Order History" },
                      { id: "all", label: "All Orders" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setOrderFilter(f.id)}
                        className={`rounded-xl px-4 py-2 text-xs font-bold ${
                          orderFilter === f.id
                            ? "bg-zinc-900 text-white"
                            : "bg-white text-zinc-600 border border-zinc-200"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="card-surface p-12 text-center text-sm text-zinc-500">
                      No orders in this view.
                    </div>
                  ) : (
                    filteredOrders.map((o) => (
                      <div key={o._id} className="card-surface p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-base font-extrabold text-zinc-900">
                              Order #{o._id.slice(-6).toUpperCase()} — {o.customerName?.name}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {o.customerName?.MobileNumber || o.phone} • {o.deliveryAddress}
                            </p>
                            <div className="mt-2 space-y-1 text-xs text-zinc-700">
                              {o.items?.map((it, idx) => (
                                <p key={idx}>
                                  {it.quantity} × {it.food?.name}
                                </p>
                              ))}
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-lg font-extrabold text-brand-orange">
                              ₹{o.totalAmount}
                            </p>
                            <span className="mt-1 inline-block rounded-full bg-slate-100 px-3 py-0.5 text-[11px] font-bold uppercase text-zinc-700">
                              {o.orderStatus.replace(/_/g, " ")}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-100 pt-3">
                          {o.orderStatus === "pending" && (
                            <>
                              <button
                                onClick={() => handleOrderStatus(o._id, "confirmed")}
                                className="inline-flex items-center gap-1 rounded-xl bg-brand-green px-4 py-2 text-xs font-bold text-white"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Accept Order
                              </button>
                              <button
                                onClick={() =>
                                  handleOrderStatus(
                                    o._id,
                                    "cancelled",
                                    "Rejected by restaurant"
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white"
                              >
                                <XCircle className="h-3.5 w-3.5" /> Reject
                              </button>
                            </>
                          )}
                          {o.orderStatus === "confirmed" && (
                            <button
                              onClick={() => handleOrderStatus(o._id, "preparing")}
                              className="btn-primary px-4 py-2 text-xs"
                            >
                              Start Preparing
                            </button>
                          )}
                          {o.orderStatus === "preparing" && (
                            <button
                              onClick={() =>
                                handleOrderStatus(o._id, "out_for_delivery")
                              }
                              className="btn-primary px-4 py-2 text-xs"
                            >
                              Mark Out for Delivery
                            </button>
                          )}
                          {o.orderStatus === "out_for_delivery" && (
                            <button
                              onClick={() => handleOrderStatus(o._id, "delivered")}
                              className="inline-flex items-center gap-1 rounded-xl bg-brand-green px-4 py-2 text-xs font-bold text-white"
                            >
                              Mark Delivered
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* MENU & FOOD MANAGEMENT */}
              {activeTab === "foods" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-zinc-900">
                      Menu Items ({myFoods.length})
                    </h2>
                    <button
                      onClick={() => {
                        setEditingFoodId(null);
                        setFoodForm({
                          name: "",
                          price: "",
                          discountPrice: "",
                          restaurantName: myRestaurants[0]?._id || "",
                          category: categories[0]?._id || "",
                          description: "",
                          isVeg: true,
                          isAvailable: true,
                          prepTime: "15-20 mins",
                          imageUrl: "",
                        });
                        setShowFoodForm(!showFoodForm);
                      }}
                      className="btn-primary text-xs"
                    >
                      <Plus className="h-4 w-4" /> Add New Dish
                    </button>
                  </div>

                  {showFoodForm && (
                    <form onSubmit={handleSaveFood} className="card-surface space-y-4 p-6">
                      <h3 className="text-base font-bold text-zinc-900">
                        {editingFoodId ? "Edit Food Item" : "Add New Food Item"}
                      </h3>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Dish Name (e.g. Herb Grilled Salmon) *"
                          value={foodForm.name}
                          onChange={(e) =>
                            setFoodForm({ ...foodForm, name: e.target.value })
                          }
                          className="input-field"
                        />
                        <select
                          required
                          value={foodForm.restaurantName}
                          onChange={(e) =>
                            setFoodForm({
                              ...foodForm,
                              restaurantName: e.target.value,
                            })
                          }
                          className="input-field"
                        >
                          {myRestaurants.map((r) => (
                            <option key={r._id} value={r._id}>
                              {r.RestaurantName}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          required
                          min={1}
                          placeholder="Price (₹) *"
                          value={foodForm.price}
                          onChange={(e) =>
                            setFoodForm({ ...foodForm, price: e.target.value })
                          }
                          className="input-field"
                        />
                        <input
                          type="number"
                          placeholder="Discount Price (₹, optional)"
                          value={foodForm.discountPrice}
                          onChange={(e) =>
                            setFoodForm({
                              ...foodForm,
                              discountPrice: e.target.value,
                            })
                          }
                          className="input-field"
                        />
                        <select
                          required
                          value={foodForm.category}
                          onChange={(e) =>
                            setFoodForm({ ...foodForm, category: e.target.value })
                          }
                          className="input-field capitalize"
                        >
                          {categories.map((c) => (
                            <option key={c._id} value={c._id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="Prep Time (e.g. 15-20 mins)"
                          value={foodForm.prepTime}
                          onChange={(e) =>
                            setFoodForm({ ...foodForm, prepTime: e.target.value })
                          }
                          className="input-field"
                        />
                      </div>

                      <textarea
                        rows={2}
                        required
                        placeholder="Dish description *"
                        value={foodForm.description}
                        onChange={(e) =>
                          setFoodForm({ ...foodForm, description: e.target.value })
                        }
                        className="input-field"
                      />

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-zinc-600">
                            Upload Image(s)
                          </label>
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={(e) =>
                              setFoodFiles(Array.from(e.target.files || []))
                            }
                            className="text-xs"
                          />
                        </div>
                        <input
                          type="url"
                          placeholder="Or Image URL"
                          value={foodForm.imageUrl}
                          onChange={(e) =>
                            setFoodForm({ ...foodForm, imageUrl: e.target.value })
                          }
                          className="input-field"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex gap-5 text-xs font-bold">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={foodForm.isVeg}
                              onChange={(e) =>
                                setFoodForm({ ...foodForm, isVeg: e.target.checked })
                              }
                            />
                            Vegetarian Dish
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={foodForm.isAvailable}
                              onChange={(e) =>
                                setFoodForm({
                                  ...foodForm,
                                  isAvailable: e.target.checked,
                                })
                              }
                            />
                            Available Now
                          </label>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setShowFoodForm(false)}
                            className="btn-secondary text-xs"
                          >
                            Cancel
                          </button>
                          <button type="submit" className="btn-primary text-xs">
                            {editingFoodId ? "Update Dish" : "Save Dish"}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {myFoods.map((f) => (
                      <div key={f._id} className="card-surface flex gap-3 p-4">
                        <img
                          src={f.image?.[0]}
                          alt={f.name}
                          className="h-20 w-20 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate font-bold text-zinc-900">{f.name}</h4>
                          <p className="text-xs text-zinc-500">
                            {f.category?.name} • ₹{f.price}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => handleToggleFoodAvailability(f._id)}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                f.isAvailable
                                  ? "bg-brand-greenLight text-brand-green"
                                  : "bg-zinc-100 text-zinc-500"
                              }`}
                            >
                              {f.isAvailable ? "In Stock" : "Out of Stock"}
                            </button>
                            <button
                              onClick={() => openEditFood(f)}
                              className="rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteFood(f._id)}
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* RESTAURANT PROFILE */}
              {activeTab === "restaurants" && (
                <div className="space-y-6">
                  {myRestaurants.map((r) => (
                    <div key={r._id} className="card-surface p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <img
                            src={r.Image}
                            alt={r.RestaurantName}
                            className="h-20 w-24 rounded-2xl object-cover"
                          />
                          <div>
                            <h3 className="text-xl font-extrabold text-zinc-900">
                              {r.RestaurantName}
                            </h3>
                            <p className="text-xs text-zinc-500">
                              {r.Location}, {r.City}, {r.State}
                            </p>
                            <p className="mt-1 text-xs text-zinc-600">
                              {r.OpeningTime} – {r.ClosingTime} • {r.ContactNumber}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleToggleOpen(r._id)}
                            className={`rounded-xl px-4 py-2 text-xs font-bold ${
                              r.isOpen
                                ? "bg-brand-greenLight text-brand-green"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {r.isOpen ? "Open (Click to Close)" : "Closed (Click to Open)"}
                          </button>
                          <button
                            onClick={() => setEditingRest({ ...r })}
                            className="btn-secondary text-xs"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                        </div>
                      </div>

                      {editingRest?._id === r._id && (
                        <form
                          onSubmit={handleUpdateRestaurant}
                          className="mt-6 grid grid-cols-1 gap-4 border-t border-zinc-100 pt-5 sm:grid-cols-2"
                        >
                          <input
                            type="text"
                            required
                            value={editingRest.RestaurantName}
                            onChange={(e) =>
                              setEditingRest({
                                ...editingRest,
                                RestaurantName: e.target.value,
                              })
                            }
                            placeholder="Restaurant Name (e.g. The Harbor Bistro)"
                            className="input-field"
                          />
                          <input
                            type="text"
                            required
                            value={editingRest.ContactNumber}
                            onChange={(e) =>
                              setEditingRest({
                                ...editingRest,
                                ContactNumber: e.target.value,
                              })
                            }
                            placeholder="Contact Number"
                            className="input-field"
                          />
                          <input
                            type="text"
                            required
                            value={editingRest.OpeningTime}
                            onChange={(e) =>
                              setEditingRest({
                                ...editingRest,
                                OpeningTime: e.target.value,
                              })
                            }
                            placeholder="Opening Time"
                            className="input-field"
                          />
                          <input
                            type="text"
                            required
                            value={editingRest.ClosingTime}
                            onChange={(e) =>
                              setEditingRest({
                                ...editingRest,
                                ClosingTime: e.target.value,
                              })
                            }
                            placeholder="Closing Time"
                            className="input-field"
                          />
                          <input
                            type="text"
                            value={editingRest.deliveryTime}
                            onChange={(e) =>
                              setEditingRest({
                                ...editingRest,
                                deliveryTime: e.target.value,
                              })
                            }
                            placeholder="Delivery Time"
                            className="input-field"
                          />
                          <input
                            type="number"
                            value={editingRest.minOrder}
                            onChange={(e) =>
                              setEditingRest({
                                ...editingRest,
                                minOrder: e.target.value,
                              })
                            }
                            placeholder="Min Order (₹)"
                            className="input-field"
                          />
                          <textarea
                            rows={2}
                            value={editingRest.Description}
                            onChange={(e) =>
                              setEditingRest({
                                ...editingRest,
                                Description: e.target.value,
                              })
                            }
                            placeholder="Restaurant description..."
                            className="input-field sm:col-span-2"
                          />
                          <div className="sm:col-span-2 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingRest(null)}
                              className="btn-secondary text-xs"
                            >
                              Cancel
                            </button>
                            <button type="submit" className="btn-primary text-xs">
                              Save Changes
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* EARNINGS */}
              {activeTab === "earnings" && analytics && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="card-surface p-6">
                      <p className="text-xs font-semibold text-zinc-500">
                        Settled Earnings (Delivered)
                      </p>
                      <p className="mt-2 text-3xl font-extrabold text-brand-green">
                        ₹{analytics.totalEarnings}
                      </p>
                    </div>
                    <div className="card-surface p-6">
                      <p className="text-xs font-semibold text-zinc-500">
                        In-Progress Revenue
                      </p>
                      <p className="mt-2 text-3xl font-extrabold text-brand-orange">
                        ₹{analytics.pendingRevenue}
                      </p>
                    </div>
                  </div>

                  <div className="card-surface p-6">
                    <h3 className="text-base font-bold text-zinc-900">
                      Delivered Order Payouts ({deliveredOrders.length})
                    </h3>
                    <div className="mt-4 space-y-2.5 text-xs">
                      {deliveredOrders.map((o) => (
                        <div
                          key={o._id}
                          className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                        >
                          <div>
                            <p className="font-bold text-zinc-900">
                              Order #{o._id.slice(-6).toUpperCase()}
                            </p>
                            <p className="text-zinc-500">
                              {new Date(o.createdAt).toLocaleDateString()} •{" "}
                              {o.paymentMethod.toUpperCase()}
                            </p>
                          </div>
                          <span className="text-sm font-extrabold text-brand-green">
                            +₹{o.totalAmount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* REVIEWS & REPLIES */}
              {activeTab === "reviews" && (
                <div className="space-y-4">
                  {reviews.length === 0 ? (
                    <div className="card-surface p-12 text-center text-sm text-zinc-500">
                      No customer reviews yet.
                    </div>
                  ) : (
                    reviews.map((rev) => (
                      <div key={rev._id} className="card-surface p-5">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-zinc-900">
                            {rev.user?.name} •{" "}
                            <span className="text-zinc-500 font-normal">
                              {rev.restaurant?.RestaurantName}
                            </span>
                          </p>
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {rev.rating}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-zinc-700">{rev.comment}</p>
                        {rev.reply ? (
                          <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs">
                            <span className="font-bold text-brand-orange">
                              Your Reply:{" "}
                            </span>
                            {rev.reply}
                          </div>
                        ) : (
                          <div className="mt-3 flex gap-2">
                            <input
                              type="text"
                              placeholder="Write a public reply to customer..."
                              value={replyDrafts[rev._id] || ""}
                              onChange={(e) =>
                                setReplyDrafts({
                                  ...replyDrafts,
                                  [rev._id]: e.target.value,
                                })
                              }
                              className="input-field py-2 text-xs"
                            />
                            <button
                              onClick={() => handleReplySubmit(rev._id)}
                              className="btn-primary px-4 py-2 text-xs"
                            >
                              Reply
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
