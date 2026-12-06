import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Row, Col } from "react-bootstrap";
import {
  LayoutDashboard,
  Store,
  Utensils,
  ClipboardList,
  IndianRupee,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import PartnerOverviewTab from "../components/partner/PartnerOverviewTab";
import PartnerOrdersTab from "../components/partner/PartnerOrdersTab";
import PartnerMenuTab from "../components/partner/PartnerMenuTab";
import PartnerProfileTab from "../components/partner/PartnerProfileTab";
import PartnerEarningsReviewsTab from "../components/partner/PartnerEarningsReviewsTab";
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
  const [editingRest, setEditingRest] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});

  const loadAll = async () => {
    setLoading(true);
    try {
      const [anRes, restRes, foodRes, catRes, ordRes, revRes] =
        await Promise.all([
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

  const handleStartAddFood = () => {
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
  };

  const handleSaveFood = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("name", foodForm.name);
      fd.append("price", foodForm.price);
      if (foodForm.discountPrice) {
        fd.append("discountPrice", foodForm.discountPrice);
      }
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
    <div className="container-tasty py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <span className="tasty-pill tasty-pill-orange">Partner Studio</span>
          <h1 className="h2 fw-bold mt-2 mb-0">Restaurant Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={loadAll}
          className="btn-tasty-secondary"
          style={{ fontSize: "0.75rem", padding: "0.5rem 1rem" }}
        >
          <RefreshCw size={14} /> Refresh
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
            <LoadingSpinner text="Loading Partner Studio..." />
          ) : (
            <>
              {activeTab === "overview" && (
                <PartnerOverviewTab analytics={analytics} />
              )}

              {activeTab === "orders" && (
                <PartnerOrdersTab
                  orders={filteredOrders}
                  orderFilter={orderFilter}
                  setOrderFilter={setOrderFilter}
                  onOrderStatus={handleOrderStatus}
                />
              )}

              {activeTab === "foods" && (
                <PartnerMenuTab
                  myFoods={myFoods}
                  myRestaurants={myRestaurants}
                  categories={categories}
                  showFoodForm={showFoodForm}
                  setShowFoodForm={setShowFoodForm}
                  editingFoodId={editingFoodId}
                  foodForm={foodForm}
                  setFoodForm={setFoodForm}
                  setFoodFiles={setFoodFiles}
                  onStartAddFood={handleStartAddFood}
                  onSaveFood={handleSaveFood}
                  onEditFood={openEditFood}
                  onToggleAvailability={handleToggleFoodAvailability}
                  onDeleteFood={handleDeleteFood}
                />
              )}

              {activeTab === "restaurants" && (
                <PartnerProfileTab
                  myRestaurants={myRestaurants}
                  editingRest={editingRest}
                  setEditingRest={setEditingRest}
                  onToggleOpen={handleToggleOpen}
                  onUpdateRestaurant={handleUpdateRestaurant}
                />
              )}

              {(activeTab === "earnings" || activeTab === "reviews") && (
                <PartnerEarningsReviewsTab
                  mode={activeTab}
                  analytics={analytics}
                  deliveredOrders={deliveredOrders}
                  reviews={reviews}
                  replyDrafts={replyDrafts}
                  setReplyDrafts={setReplyDrafts}
                  onReplySubmit={handleReplySubmit}
                />
              )}
            </>
          )}
        </Col>
      </Row>
    </div>
  );
}
