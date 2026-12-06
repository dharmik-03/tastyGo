import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api from "./api/axios";
import { setCredentials, clearCredentials } from "./store/authSlice";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import ToastContainer from "./components/ToastContainer";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import RestaurantsPage from "./pages/RestaurantsPage";
import RestaurantDetailsPage from "./pages/RestaurantDetailsPage";
import FoodsPage from "./pages/FoodsPage";
import FoodDetailsPage from "./pages/FoodDetailsPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import WishlistPage from "./pages/WishlistPage";
import ProfilePage from "./pages/ProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import PartnerRegisterPage from "./pages/PartnerRegisterPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import RestaurantDashboardPage from "./pages/RestaurantDashboardPage";

export default function App() {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);

  // Verify saved token with backend on startup
  useEffect(() => {
    if (!token) return;
    api
      .post("/user/authLogin")
      .then((res) => {
        if (res.data.user) {
          dispatch(setCredentials({ user: res.data.user, token }));
        }
      })
      .catch(() => {
        dispatch(clearCredentials());
      });
  }, [token, dispatch]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <CartDrawer />
        <ToastContainer />

        <main className="flex-1">
          <Routes>
            {/* Public Customer Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/restaurants" element={<RestaurantsPage />} />
            <Route path="/restaurants/:id" element={<RestaurantDetailsPage />} />
            <Route path="/foods" element={<FoodsPage />} />
            <Route path="/foods/:id" element={<FoodDetailsPage />} />
            <Route path="/cart" element={<CartPage />} />

            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Protected Customer Routes */}
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <OrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <WishlistPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/become-partner"
              element={
                <ProtectedRoute>
                  <PartnerRegisterPage />
                </ProtectedRoute>
              }
            />

            {/* Role-Protected Dashboards */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/restaurant-dashboard"
              element={
                <ProtectedRoute allowedRoles={["provider", "admin"]}>
                  <RestaurantDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route
              path="*"
              element={
                <div className="py-24 text-center">
                  <h1 className="text-4xl font-extrabold text-zinc-900">404</h1>
                  <p className="mt-2 text-sm text-zinc-500">Page not found</p>
                </div>
              }
            />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}
