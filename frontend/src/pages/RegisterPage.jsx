import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Row, Col, Form } from "react-bootstrap";
import { UserPlus } from "lucide-react";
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
    <div className="auth-page-wrap">
      <div className="tasty-card w-100 p-4 p-sm-5" style={{ maxWidth: "32rem" }}>
        <div className="text-center">
          <h1 className="h4 fw-bold mb-1">Create Your Account</h1>
          <p className="text-muted-sm mb-0">
            Join TastyGo and order from the finest kitchens around you
          </p>
        </div>

        <Form onSubmit={handleSubmit} className="mt-4 d-flex flex-column gap-3">
          <Row className="g-3">
            <Col sm={6}>
              <label className="form-label-xs">Full Name *</label>
              <Form.Control
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Oliver Bennett"
                className="tasty-input"
              />
            </Col>

            <Col sm={6}>
              <label className="form-label-xs">Mobile Number *</label>
              <Form.Control
                type="tel"
                required
                value={form.MobileNumber}
                onChange={(e) =>
                  setForm({ ...form, MobileNumber: e.target.value })
                }
                placeholder="9876543210"
                className="tasty-input"
              />
            </Col>
          </Row>

          <div>
            <label className="form-label-xs">Email Address *</label>
            <Form.Control
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="oliver.bennett@example.com"
              className="tasty-input"
            />
          </div>

          <div>
            <label className="form-label-xs">Password * (min 6 chars)</label>
            <Form.Control
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="tasty-input"
            />
          </div>

          <div>
            <label className="form-label-xs">Delivery Address *</label>
            <Form.Control
              type="text"
              required
              minLength={5}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="24 Baker Street, London"
              className="tasty-input"
            />
          </div>

          <Row className="g-3">
            <Col sm={6}>
              <label className="form-label-xs">Account Type</label>
              <Form.Select
                value={form.Role}
                onChange={(e) => setForm({ ...form, Role: e.target.value })}
                className="tasty-input"
              >
                <option value="user">Customer</option>
                <option value="provider">Restaurant Partner</option>
              </Form.Select>
            </Col>

            <Col sm={6}>
              <label className="form-label-xs">Profile Photo (Optional)</label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="tasty-input tasty-input-sm"
              />
            </Col>
          </Row>

          <button
            type="submit"
            disabled={loading}
            className="btn-tasty-primary w-100 py-3 mt-1"
          >
            <UserPlus size={16} />
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </Form>

        <p className="mt-4 mb-0 text-center small text-secondary">
          Already have an account?{" "}
          <Link to="/login" className="fw-bold text-brand-orange">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
