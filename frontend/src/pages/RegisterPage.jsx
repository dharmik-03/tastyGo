import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { UserPlus, UtensilsCrossed } from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import { setCredentials } from "../store/authSlice";
import { showToast } from "../store/toastSlice";

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    MobileNumber: "",
    address: "",
    Role: "user",
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^(\+91)?[6-9]\d{9}$/.test(form.MobileNumber.trim())) {
      dispatch(
        showToast({
          message: "Enter a valid 10-digit Indian mobile number",
          type: "error",
        })
      );
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (imageFile) formData.append("image", imageFile);

      const res = await api.post("/user/add", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const { user, token } = res.data;
      if (token) {
        dispatch(setCredentials({ user, token }));
        dispatch(showToast("Welcome to TastyGo! Account created."));
        navigate(user.Role === "provider" ? "/become-partner" : "/");
      } else {
        dispatch(showToast("Account created! Please sign in."));
        navigate("/login");
      }
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center px-4 py-12">
      <div className="card-surface w-full max-w-lg p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange text-white shadow-sm">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-zinc-900">
            Create Your Account
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Join TastyGo and order from the finest kitchens around you
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Full Name *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Oliver Bennett"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={form.MobileNumber}
                onChange={(e) =>
                  setForm({ ...form, MobileNumber: e.target.value })
                }
                placeholder="9876543210"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="oliver.bennett@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Password * (min 6 chars)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Delivery Address *
            </label>
            <input
              type="text"
              required
              minLength={5}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="24 Baker Street, London"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Account Type
              </label>
              <select
                value={form.Role}
                onChange={(e) => setForm({ ...form, Role: e.target.value })}
                className="input-field"
              >
                <option value="user">Customer</option>
                <option value="provider">Restaurant Partner</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Profile Photo (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="input-field py-2 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-brand-orange hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
