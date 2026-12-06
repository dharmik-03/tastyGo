import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Form } from "react-bootstrap";
import { Mail, Lock, LogIn } from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import { setCredentials } from "../store/authSlice";
import { showToast } from "../store/toastSlice";

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/user/login", { email, password });
      const { user, token } = res.data;
      dispatch(setCredentials({ user, token }));
      dispatch(showToast(`Welcome back, ${user.name}!`));

      if (user.Role === "admin") {
        navigate("/admin", { replace: true });
      } else if (user.Role === "provider") {
        navigate("/restaurant-dashboard", { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-wrap">
      <div className="tasty-card w-100 p-4 p-sm-5" style={{ maxWidth: "28rem" }}>
        <div className="text-center">
          <h1 className="h4 fw-bold mb-1">Welcome Back</h1>
          <p className="text-muted-sm mb-0">Sign in to your TastyGo account</p>
        </div>

        <Form onSubmit={handleSubmit} className="mt-4 d-flex flex-column gap-3">
          <div>
            <label className="form-label-xs">Email Address</label>
            <div className="input-icon-wrap">
              <Mail size={16} className="input-icon-left" />
              <Form.Control
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sophia.williams@example.com"
                className="tasty-input has-icon-left"
              />
            </div>
          </div>

          <div>
            <div className="d-flex align-items-center justify-content-between mb-1">
              <label className="form-label-xs mb-0">Password</label>
              <Link
                to="/forgot-password"
                className="small fw-semibold text-brand-orange"
                style={{ fontSize: "0.75rem" }}
              >
                Forgot password?
              </Link>
            </div>
            <div className="input-icon-wrap">
              <Lock size={16} className="input-icon-left" />
              <Form.Control
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="tasty-input has-icon-left"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-tasty-primary w-100 py-3 mt-1"
          >
            <LogIn size={16} />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </Form>

        <p className="mt-4 mb-0 text-center small text-secondary">
          Don't have an account?{" "}
          <Link to="/register" className="fw-bold text-brand-orange">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}
