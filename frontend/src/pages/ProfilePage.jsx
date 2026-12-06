import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col, Form } from "react-bootstrap";
import {
  User,
  MapPin,
  Lock,
  Plus,
  Trash2,
  Camera,
  LogOut,
  Check,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import { updateUserProfile, clearCredentials } from "../store/authSlice";
import { showToast } from "../store/toastSlice";

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState(user?.name || "");
  const [MobileNumber, setMobileNumber] = useState(user?.MobileNumber || "");
  const [address, setAddress] = useState(user?.address || "");
  const [imageFile, setImageFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [newAddr, setNewAddr] = useState({
    label: "Home",
    street: "",
    city: "",
    state: "",
    pincode: "",
    phone: user?.MobileNumber || "",
    isDefault: false,
  });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    api
      .get("/user/addresses")
      .then((res) => setAddresses(res.data.addresses || []))
      .catch(() => {});
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("MobileNumber", MobileNumber);
      formData.append("address", address);
      if (imageFile) formData.append("image", imageFile);

      const res = await api.patch("/user/update", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      dispatch(updateUserProfile(res.data.user || res.data.Data));
      setImageFile(null);
      dispatch(showToast("Profile updated successfully"));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/user/addresses", newAddr);
      setAddresses(res.data.addresses || []);
      setNewAddr({
        label: "Home",
        street: "",
        city: "",
        state: "",
        pincode: "",
        phone: user?.MobileNumber || "",
        isDefault: false,
      });
      dispatch(showToast("Address added"));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      const res = await api.patch(`/user/addresses/${addressId}`, {
        isDefault: true,
      });
      setAddresses(res.data.addresses || []);
      dispatch(showToast("Default address updated"));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const res = await api.delete(`/user/addresses/${addressId}`);
      setAddresses(res.data.addresses || []);
      dispatch(showToast("Address deleted"));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setChangingPass(true);
    try {
      await api.patch("/user/change-password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      dispatch(showToast("Password changed successfully"));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setChangingPass(false);
    }
  };

  const handleLogoutAll = async () => {
    try {
      await api.post("/user/logoutAll");
      dispatch(clearCredentials());
      dispatch(showToast("Signed out from all devices"));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  return (
    <div className="container-tasty py-5" style={{ maxWidth: "64rem" }}>
      <h1 className="h2 fw-bold mb-1">Account Profile</h1>
      <p className="text-muted-sm mb-4">
        Manage your personal info, delivery addresses, and security
      </p>

      <Row className="g-4">
        <Col lg={6}>
          <Form
            onSubmit={handleProfileSave}
            className="tasty-card p-4 d-flex flex-column gap-3"
          >
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center overflow-hidden fw-bold fs-4 text-white"
                style={{
                  width: "4rem",
                  height: "4rem",
                  backgroundColor: "var(--brand-orange)",
                }}
              >
                {imageFile ? (
                  <img
                    src={URL.createObjectURL(imageFile)}
                    alt="Preview"
                    className="w-100 h-100 object-fit-cover"
                  />
                ) : user?.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="w-100 h-100 object-fit-cover"
                  />
                ) : (
                  user?.name?.charAt(0).toUpperCase()
                )}
              </div>
              <div>
                <h2 className="h5 fw-bold d-flex align-items-center gap-2 mb-1">
                  <User size={16} className="text-brand-orange" />
                  Personal Details
                </h2>
                <label
                  className="d-inline-flex align-items-center gap-1 small fw-semibold text-brand-orange"
                  style={{ cursor: "pointer" }}
                >
                  <Camera size={14} /> Change Profile Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="d-none"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="form-label-xs">Full Name</label>
              <Form.Control
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ethan Carter"
                className="tasty-input"
              />
            </div>

            <div>
              <label className="form-label-xs">Email Address</label>
              <Form.Control
                type="email"
                disabled
                value={user?.email || ""}
                className="tasty-input bg-light text-secondary"
              />
            </div>

            <div>
              <label className="form-label-xs">Mobile Number</label>
              <Form.Control
                type="tel"
                required
                value={MobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="e.g. 9876543210"
                className="tasty-input"
              />
            </div>

            <div>
              <label className="form-label-xs">Primary Address</label>
              <Form.Control
                as="textarea"
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="42 Oxford Street, Westminster, London"
                className="tasty-input"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="btn-tasty-primary w-100"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </Form>
        </Col>

        <Col lg={6} className="d-flex flex-column gap-4">
          <Form
            onSubmit={handleChangePassword}
            className="tasty-card p-4 d-flex flex-column gap-3"
          >
            <h2 className="h5 fw-bold d-flex align-items-center gap-2 mb-0">
              <Lock size={16} className="text-brand-green" />
              Change Password
            </h2>
            <div>
              <label className="form-label-xs">Current Password</label>
              <Form.Control
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="tasty-input"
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
              disabled={changingPass}
              className="btn-tasty-primary w-100"
            >
              {changingPass ? "Updating..." : "Update Password"}
            </button>
          </Form>

          <div className="tasty-card p-4 d-flex align-items-center justify-content-between gap-3">
            <div>
              <h3 className="small fw-bold mb-1">Active Sessions</h3>
              <p className="text-muted-xs mb-0">
                Sign out from all browsers and devices
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogoutAll}
              className="btn-tasty-secondary border-danger-subtle text-danger flex-shrink-0"
              style={{ fontSize: "0.75rem", padding: "0.5rem 1rem" }}
            >
              <LogOut size={14} /> Logout All
            </button>
          </div>
        </Col>
      </Row>

      <div className="tasty-card p-4 mt-4">
        <h2 className="h5 fw-bold d-flex align-items-center gap-2 mb-3">
          <MapPin size={20} className="text-brand-orange" />
          Saved Delivery Addresses
        </h2>

        <Row className="g-3">
          {addresses.map((addr) => (
            <Col sm={6} key={addr._id}>
              <div
                className={`select-option-card ${addr.isDefault ? "active" : ""}`}
                style={{ cursor: "default" }}
              >
                <div className="d-flex align-items-center justify-content-between">
                  <span
                    className="tasty-pill bg-dark text-white"
                    style={{ fontSize: "0.6875rem" }}
                  >
                    {addr.label}
                  </span>
                  <div className="d-flex align-items-center gap-2">
                    {!addr.isDefault ? (
                      <button
                        type="button"
                        onClick={() => handleSetDefaultAddress(addr._id)}
                        className="btn btn-link p-0 text-decoration-none text-brand-orange fw-semibold"
                        style={{ fontSize: "0.75rem" }}
                      >
                        Set Default
                      </button>
                    ) : (
                      <span
                        className="d-inline-flex align-items-center gap-1 fw-bold text-brand-green"
                        style={{ fontSize: "0.75rem" }}
                      >
                        <Check size={14} /> Default
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="icon-action-btn danger"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="small fw-medium mt-2 mb-1">{addr.street}</p>
                <p className="text-muted-xs mb-0">
                  {[addr.city, addr.state, addr.pincode].filter(Boolean).join(", ")}
                </p>
              </div>
            </Col>
          ))}
        </Row>

        <Form onSubmit={handleAddAddress} className="mt-4 pt-4 border-top">
          <Row className="g-3">
            <Col sm={4}>
              <Form.Select
                value={newAddr.label}
                onChange={(e) =>
                  setNewAddr({ ...newAddr, label: e.target.value })
                }
                className="tasty-input"
              >
                <option value="Home">Home</option>
                <option value="Office">Office</option>
                <option value="Other">Other</option>
              </Form.Select>
            </Col>
            <Col sm={8}>
              <Form.Control
                type="text"
                required
                placeholder="18 Regent Street, Suite 5 *"
                value={newAddr.street}
                onChange={(e) =>
                  setNewAddr({ ...newAddr, street: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={4}>
              <Form.Control
                type="text"
                placeholder="London"
                value={newAddr.city}
                onChange={(e) =>
                  setNewAddr({ ...newAddr, city: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={4}>
              <Form.Control
                type="text"
                placeholder="Greater London"
                value={newAddr.state}
                onChange={(e) =>
                  setNewAddr({ ...newAddr, state: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={4}>
              <Form.Control
                type="text"
                placeholder="SW1A 1AA"
                value={newAddr.pincode}
                onChange={(e) =>
                  setNewAddr({ ...newAddr, pincode: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
            <Col
              xs={12}
              className="d-flex flex-wrap align-items-center justify-content-between gap-2"
            >
              <Form.Check
                type="checkbox"
                id="default-addr-check"
                label="Set as default delivery address"
                checked={newAddr.isDefault}
                onChange={(e) =>
                  setNewAddr({ ...newAddr, isDefault: e.target.checked })
                }
                className="small fw-semibold text-secondary"
              />
              <button
                type="submit"
                className="btn-tasty-primary"
                style={{ fontSize: "0.75rem", padding: "0.5rem 1rem" }}
              >
                <Plus size={16} /> Add Address
              </button>
            </Col>
          </Row>
        </Form>
      </div>
    </div>
  );
}
