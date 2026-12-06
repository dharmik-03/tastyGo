import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Store, CheckCircle2 } from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import { updateUserProfile } from "../store/authSlice";
import { showToast } from "../store/toastSlice";

export default function PartnerRegisterPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [restForm, setRestForm] = useState({
    RestaurantName: "",
    Description: "",
    Location: "",
    City: "",
    State: "",
    ContactNumber: user?.MobileNumber || "",
    OpeningTime: "09:00 AM",
    ClosingTime: "11:00 PM",
    cuisines: "",
    Image: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [AccNumber, setAccNumber] = useState("");
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      dispatch(showToast({ message: "Please sign in first", type: "info" }));
      navigate("/login");
      return;
    }

    if (!imageFile && !restForm.Image.trim()) {
      dispatch(
        showToast({
          message: "Please upload a restaurant image or paste an image URL",
          type: "error",
        })
      );
      return;
    }

    setLoading(true);
    try {
      // Step 1: Create Restaurant
      const restData = new FormData();
      Object.entries(restForm).forEach(([k, v]) => {
        if (v !== "") restData.append(k, v);
      });
      if (imageFile) restData.append("Image", imageFile);

      const restRes = await api.post("/restaurant/addRestaurant", restData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const createdRestId = restRes.data.newRestaurant._id;

      // Step 2: Register as Provider linked to that restaurant
      const provData = new FormData();
      provData.append("restaurants", createdRestId);
      provData.append("AccNumber", AccNumber);
      for (const file of documents) {
        provData.append("documents", file);
      }

      const provRes = await api.post("/provider/registerProvider", provData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (provRes.data.user) {
        dispatch(updateUserProfile(provRes.data.user));
      }

      dispatch(
        showToast(
          "Restaurant & partner application submitted! Welcome to Partner Studio."
        )
      );
      navigate("/restaurant-dashboard");
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="card-surface p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orangeLight text-brand-orange">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-900">
              Partner With TastyGo
            </h1>
            <p className="text-sm text-zinc-500">
              Register your restaurant and start receiving orders online
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Restaurant Name *
              </label>
              <input
                type="text"
                required
                value={restForm.RestaurantName}
                onChange={(e) =>
                  setRestForm({ ...restForm, RestaurantName: e.target.value })
                }
                placeholder="The Golden Fork"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Contact Mobile *
              </label>
              <input
                type="tel"
                required
                value={restForm.ContactNumber}
                onChange={(e) =>
                  setRestForm({ ...restForm, ContactNumber: e.target.value })
                }
                placeholder="e.g. 9876543210"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Description
            </label>
            <textarea
              rows={2}
              value={restForm.Description}
              onChange={(e) =>
                setRestForm({ ...restForm, Description: e.target.value })
              }
              placeholder="Tell customers about your specialties..."
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Location / Street *
              </label>
              <input
                type="text"
                required
                value={restForm.Location}
                onChange={(e) =>
                  setRestForm({ ...restForm, Location: e.target.value })
                }
                placeholder="221B Baker Street"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                City *
              </label>
              <input
                type="text"
                required
                value={restForm.City}
                onChange={(e) =>
                  setRestForm({ ...restForm, City: e.target.value })
                }
                placeholder="Manchester"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                State *
              </label>
              <input
                type="text"
                required
                value={restForm.State}
                onChange={(e) =>
                  setRestForm({ ...restForm, State: e.target.value })
                }
                placeholder="Greater Manchester"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Opening Time *
              </label>
              <input
                type="text"
                required
                value={restForm.OpeningTime}
                onChange={(e) =>
                  setRestForm({ ...restForm, OpeningTime: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Closing Time *
              </label>
              <input
                type="text"
                required
                value={restForm.ClosingTime}
                onChange={(e) =>
                  setRestForm({ ...restForm, ClosingTime: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Cuisines (comma separated)
              </label>
              <input
                type="text"
                placeholder="Italian, Grill, Bistro"
                value={restForm.cuisines}
                onChange={(e) =>
                  setRestForm({ ...restForm, cuisines: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Upload Restaurant Cover Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="input-field py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Or Cover Image URL
              </label>
              <input
                type="url"
                placeholder="https://..."
                value={restForm.Image}
                onChange={(e) =>
                  setRestForm({ ...restForm, Image: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <div className="border-t border-zinc-100 pt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Bank Account Number (9-18 digits) *
              </label>
              <input
                type="text"
                required
                pattern="^[0-9]{9,18}$"
                value={AccNumber}
                onChange={(e) => setAccNumber(e.target.value)}
                placeholder="123456789012"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Verification Documents (FSSAI / License)
              </label>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => setDocuments(Array.from(e.target.files || []))}
                className="input-field py-2 text-xs"
              />
            </div>
          </div>

          <button disabled={loading} className="btn-primary w-full py-3.5">
            <CheckCircle2 className="h-4 w-4" />
            {loading ? "Submitting Application..." : "Submit Partner Application"}
          </button>
        </form>
      </div>
    </div>
  );
}
