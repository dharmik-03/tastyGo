import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Form } from "react-bootstrap";
import { KeyRound, Mail, ArrowLeft } from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import { showToast } from "../store/toastSlice";

export default function ForgotPasswordPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/user/forgot-password", { email });
      dispatch(showToast(res.data.message));
      setStep(2);
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/user/reset-password", {
        email,
        otp,
        newPassword,
      });
      dispatch(showToast(res.data.message));
      navigate("/login");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-wrap">
      <div className="tasty-card w-100 p-4 p-sm-5" style={{ maxWidth: "28rem" }}>
        <Link
          to="/login"
          className="d-inline-flex align-items-center gap-1 text-muted-xs fw-semibold"
        >
          <ArrowLeft size={14} /> Back to Sign In
        </Link>

        <div className="mt-3 text-center">
          <div
            className="mx-auto d-flex align-items-center justify-content-center rounded-4"
            style={{
              width: "3rem",
              height: "3rem",
              backgroundColor: "var(--brand-orange-light)",
              color: "var(--brand-orange)",
            }}
          >
            <KeyRound size={24} />
          </div>
          <h1 className="h4 fw-bold mt-3 mb-1">
            {step === 1 ? "Forgot Password?" : "Enter Reset Code"}
          </h1>
          <p className="text-muted-sm mb-0">
            {step === 1
              ? "We'll send a 6-digit reset code to your email"
              : `Enter the code sent to ${email} and choose a new password`}
          </p>
        </div>

        {step === 1 ? (
          <Form onSubmit={handleRequestOtp} className="mt-4 d-flex flex-column gap-3">
            <div className="input-icon-wrap">
              <Mail size={16} className="input-icon-left" />
              <Form.Control
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="emma.anderson@example.com"
                className="tasty-input has-icon-left"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-tasty-primary w-100 py-3"
            >
              {loading ? "Sending Code..." : "Send Reset Code"}
            </button>
          </Form>
        ) : (
          <Form onSubmit={handleReset} className="mt-4 d-flex flex-column gap-3">
            <div>
              <label className="form-label-xs">6-Digit Code</label>
              <Form.Control
                type="text"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="tasty-input text-center fw-bold"
                style={{ letterSpacing: "0.25em" }}
              />
            </div>
            <div>
              <label className="form-label-xs">New Password</label>
              <Form.Control
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="tasty-input"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-tasty-primary w-100 py-3"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </Form>
        )}
      </div>
    </div>
  );
}
