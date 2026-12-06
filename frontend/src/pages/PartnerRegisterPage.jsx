import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col, Form } from "react-bootstrap";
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
      const restData = new FormData();
      Object.entries(restForm).forEach(([k, v]) => {
        if (v !== "") restData.append(k, v);
      });
      if (imageFile) restData.append("Image", imageFile);

      const restRes = await api.post("/restaurant/addRestaurant", restData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const createdRestId = restRes.data.newRestaurant._id;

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
    <div className="container-tasty py-5" style={{ maxWidth: "48rem" }}>
      <div className="tasty-card p-4 p-sm-5">
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-flex align-items-center justify-content-center rounded-4 flex-shrink-0"
            style={{
              width: "3rem",
              height: "3rem",
              backgroundColor: "var(--brand-orange-light)",
              color: "var(--brand-orange)",
            }}
          >
            <Store size={24} />
          </div>
          <div>
            <h1 className="h4 fw-bold mb-1">Partner With TastyGo</h1>
            <p className="text-muted-sm mb-0">
              Register your restaurant and start receiving orders online
            </p>
          </div>
        </div>

        <Form onSubmit={handleSubmit} className="mt-4 d-flex flex-column gap-3">
          <Row className="g-3">
            <Col sm={6}>
              <label className="form-label-xs">Restaurant Name *</label>
              <Form.Control
                type="text"
                required
                value={restForm.RestaurantName}
                onChange={(e) =>
                  setRestForm({ ...restForm, RestaurantName: e.target.value })
                }
                placeholder="The Golden Fork"
                className="tasty-input"
              />
            </Col>
            <Col sm={6}>
              <label className="form-label-xs">Contact Mobile *</label>
              <Form.Control
                type="tel"
                required
                value={restForm.ContactNumber}
                onChange={(e) =>
                  setRestForm({ ...restForm, ContactNumber: e.target.value })
                }
                placeholder="e.g. 9876543210"
                className="tasty-input"
              />
            </Col>
          </Row>

          <div>
            <label className="form-label-xs">Description</label>
            <Form.Control
              as="textarea"
              rows={2}
              value={restForm.Description}
              onChange={(e) =>
                setRestForm({ ...restForm, Description: e.target.value })
              }
              placeholder="Tell customers about your specialties..."
              className="tasty-input"
            />
          </div>

          <Row className="g-3">
            <Col sm={4}>
              <label className="form-label-xs">Location / Street *</label>
              <Form.Control
                type="text"
                required
                value={restForm.Location}
                onChange={(e) =>
                  setRestForm({ ...restForm, Location: e.target.value })
                }
                placeholder="221B Baker Street"
                className="tasty-input"
              />
            </Col>
            <Col sm={4}>
              <label className="form-label-xs">City *</label>
              <Form.Control
                type="text"
                required
                value={restForm.City}
                onChange={(e) =>
                  setRestForm({ ...restForm, City: e.target.value })
                }
                placeholder="Manchester"
                className="tasty-input"
              />
            </Col>
            <Col sm={4}>
              <label className="form-label-xs">State *</label>
              <Form.Control
                type="text"
                required
                value={restForm.State}
                onChange={(e) =>
                  setRestForm({ ...restForm, State: e.target.value })
                }
                placeholder="Greater Manchester"
                className="tasty-input"
              />
            </Col>
          </Row>

          <Row className="g-3">
            <Col sm={4}>
              <label className="form-label-xs">Opening Time *</label>
              <Form.Control
                type="text"
                required
                value={restForm.OpeningTime}
                onChange={(e) =>
                  setRestForm({ ...restForm, OpeningTime: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={4}>
              <label className="form-label-xs">Closing Time *</label>
              <Form.Control
                type="text"
                required
                value={restForm.ClosingTime}
                onChange={(e) =>
                  setRestForm({ ...restForm, ClosingTime: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={4}>
              <label className="form-label-xs">
                Cuisines (comma separated)
              </label>
              <Form.Control
                type="text"
                placeholder="Italian, Grill, Bistro"
                value={restForm.cuisines}
                onChange={(e) =>
                  setRestForm({ ...restForm, cuisines: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
          </Row>

          <Row className="g-3">
            <Col sm={6}>
              <label className="form-label-xs">
                Upload Restaurant Cover Image
              </label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="tasty-input tasty-input-sm"
              />
            </Col>
            <Col sm={6}>
              <label className="form-label-xs">Or Cover Image URL</label>
              <Form.Control
                type="url"
                placeholder="https://..."
                value={restForm.Image}
                onChange={(e) =>
                  setRestForm({ ...restForm, Image: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
          </Row>

          <Row className="g-3 border-top pt-3">
            <Col sm={6}>
              <label className="form-label-xs">
                Bank Account Number (9-18 digits) *
              </label>
              <Form.Control
                type="text"
                required
                pattern="^[0-9]{9,18}$"
                value={AccNumber}
                onChange={(e) => setAccNumber(e.target.value)}
                placeholder="123456789012"
                className="tasty-input"
              />
            </Col>
            <Col sm={6}>
              <label className="form-label-xs">
                Verification Documents (FSSAI / License)
              </label>
              <Form.Control
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => setDocuments(Array.from(e.target.files || []))}
                className="tasty-input tasty-input-sm"
              />
            </Col>
          </Row>

          <button
            type="submit"
            disabled={loading}
            className="btn-tasty-primary w-100 py-3 mt-2"
          >
            <CheckCircle2 size={16} />
            {loading
              ? "Submitting Application..."
              : "Submit Partner Application"}
          </button>
        </Form>
      </div>
    </div>
  );
}
