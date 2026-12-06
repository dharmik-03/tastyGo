import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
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

  // Profile fields
  const [name, setName] = useState(user?.name || "");
  const [MobileNumber, setMobileNumber] = useState(user?.MobileNumber || "");
  const [address, setAddress] = useState(user?.address || "");
  const [imageFile, setImageFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Addresses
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

  // Password change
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
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-zinc-900">Account Profile</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Manage your personal info, delivery addresses, and security
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Profile Details */}
        <form
          onSubmit={handleProfileSave}
          className="card-surface space-y-5 p-6 lg:col-span-6"
        >
          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-brand-orange text-2xl font-bold text-white">
              {imageFile ? (
                <img
                  src={URL.createObjectURL(imageFile)}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              ) : user?.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                user?.name?.charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900">
                <User className="h-4 w-4 text-brand-orange" />
                Personal Details
              </h2>
              <label className="mt-1 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-brand-orange hover:underline">
                <Camera className="h-3.5 w-3.5" /> Change Profile Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ethan Carter"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ""}
              className="input-field bg-slate-100 text-zinc-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Mobile Number
            </label>
            <input
              type="tel"
              required
              value={MobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="e.g. 9876543210"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Primary Address
            </label>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="42 Oxford Street, Westminster, London"
              className="input-field"
            />
          </div>

          <button disabled={savingProfile} className="btn-primary w-full">
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </form>

        {/* Security & Password */}
        <div className="space-y-6 lg:col-span-6">
          <form
            onSubmit={handleChangePassword}
            className="card-surface space-y-4 p-6"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900">
              <Lock className="h-4 w-4 text-brand-green" />
              Change Password
            </h2>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="input-field"
              />
            </div>
            <button disabled={changingPass} className="btn-primary w-full">
              {changingPass ? "Updating..." : "Update Password"}
            </button>
          </form>

          <div className="card-surface flex items-center justify-between p-6">
            <div>
              <h3 className="text-sm font-bold text-zinc-900">
                Active Sessions
              </h3>
              <p className="text-xs text-zinc-500">
                Sign out from all browsers and devices
              </p>
            </div>
            <button
              onClick={handleLogoutAll}
              className="btn-secondary border-red-200 text-xs text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout All
            </button>
          </div>
        </div>
      </div>

      {/* Saved Addresses */}
      <div className="card-surface mt-8 p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900">
          <MapPin className="h-5 w-5 text-brand-orange" />
          Saved Delivery Addresses
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className={`rounded-2xl border p-4 ${
                addr.isDefault
                  ? "border-brand-orange bg-brand-orangeLight/30"
                  : "border-zinc-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {addr.label}
                </span>
                <div className="flex items-center gap-2">
                  {!addr.isDefault ? (
                    <button
                      onClick={() => handleSetDefaultAddress(addr._id)}
                      className="text-xs font-semibold text-brand-orange hover:underline"
                    >
                      Set Default
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-green">
                      <Check className="h-3.5 w-3.5" /> Default
                    </span>
                  )}
                  <button
                    onClick={() => handleDeleteAddress(addr._id)}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-sm font-medium text-zinc-800">
                {addr.street}
              </p>
              <p className="text-xs text-zinc-500">
                {[addr.city, addr.state, addr.pincode].filter(Boolean).join(", ")}
              </p>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAddAddress}
          className="mt-6 grid grid-cols-1 gap-3 border-t border-zinc-100 pt-6 sm:grid-cols-3"
        >
          <select
            value={newAddr.label}
            onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
            className="input-field"
          >
            <option value="Home">Home</option>
            <option value="Office">Office</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="text"
            required
            placeholder="18 Regent Street, Suite 5 *"
            value={newAddr.street}
            onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
            className="input-field sm:col-span-2"
          />
          <input
            type="text"
            placeholder="London"
            value={newAddr.city}
            onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Greater London"
            value={newAddr.state}
            onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="SW1A 1AA"
            value={newAddr.pincode}
            onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
            className="input-field"
          />
          <div className="sm:col-span-3 flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
              <input
                type="checkbox"
                checked={newAddr.isDefault}
                onChange={(e) =>
                  setNewAddr({ ...newAddr, isDefault: e.target.checked })
                }
              />
              Set as default delivery address
            </label>
            <button type="submit" className="btn-primary text-xs">
              <Plus className="h-4 w-4" /> Add Address
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
