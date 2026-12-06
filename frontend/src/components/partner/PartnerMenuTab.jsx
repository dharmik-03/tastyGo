import { Row, Col, Form } from "react-bootstrap";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function PartnerMenuTab({
  myFoods,
  myRestaurants,
  categories,
  showFoodForm,
  setShowFoodForm,
  editingFoodId,
  foodForm,
  setFoodForm,
  setFoodFiles,
  onStartAddFood,
  onSaveFood,
  onEditFood,
  onToggleAvailability,
  onDeleteFood,
}) {
  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex align-items-center justify-content-between">
        <h2 className="h5 fw-bold mb-0">Menu Items ({myFoods.length})</h2>
        <button
          type="button"
          onClick={onStartAddFood}
          className="btn-tasty-primary"
          style={{ fontSize: "0.75rem", padding: "0.5rem 1rem" }}
        >
          <Plus size={16} /> Add New Dish
        </button>
      </div>

      {showFoodForm && (
        <Form
          onSubmit={onSaveFood}
          className="tasty-card p-4 d-flex flex-column gap-3"
        >
          <h3 className="h6 fw-bold mb-0">
            {editingFoodId ? "Edit Food Item" : "Add New Food Item"}
          </h3>
          <Row className="g-3">
            <Col sm={6}>
              <Form.Control
                type="text"
                required
                placeholder="Dish Name (e.g. Herb Grilled Salmon) *"
                value={foodForm.name}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, name: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={6}>
              <Form.Select
                required
                value={foodForm.restaurantName}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, restaurantName: e.target.value })
                }
                className="tasty-input"
              >
                {myRestaurants.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.RestaurantName}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col sm={6}>
              <Form.Control
                type="number"
                required
                min={1}
                placeholder="Price (₹) *"
                value={foodForm.price}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, price: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={6}>
              <Form.Control
                type="number"
                placeholder="Discount Price (₹, optional)"
                value={foodForm.discountPrice}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, discountPrice: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
            <Col sm={6}>
              <Form.Select
                required
                value={foodForm.category}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, category: e.target.value })
                }
                className="tasty-input text-capitalize"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col sm={6}>
              <Form.Control
                type="text"
                placeholder="Prep Time (e.g. 15-20 mins)"
                value={foodForm.prepTime}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, prepTime: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
          </Row>

          <Form.Control
            as="textarea"
            rows={2}
            required
            placeholder="Dish description *"
            value={foodForm.description}
            onChange={(e) =>
              setFoodForm({ ...foodForm, description: e.target.value })
            }
            className="tasty-input"
          />

          <Row className="g-3 align-items-end">
            <Col sm={6}>
              <label className="form-label-xs">Upload Image(s)</label>
              <Form.Control
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setFoodFiles(Array.from(e.target.files || []))}
                className="tasty-input tasty-input-sm"
              />
            </Col>
            <Col sm={6}>
              <Form.Control
                type="url"
                placeholder="Or Image URL"
                value={foodForm.imageUrl}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, imageUrl: e.target.value })
                }
                className="tasty-input"
              />
            </Col>
          </Row>

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div className="d-flex gap-4 small fw-bold">
              <Form.Check
                type="checkbox"
                id="veg-dish-check"
                label="Vegetarian Dish"
                checked={foodForm.isVeg}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, isVeg: e.target.checked })
                }
              />
              <Form.Check
                type="checkbox"
                id="avail-dish-check"
                label="Available Now"
                checked={foodForm.isAvailable}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, isAvailable: e.target.checked })
                }
              />
            </div>

            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={() => setShowFoodForm(false)}
                className="btn-tasty-secondary"
                style={{ fontSize: "0.75rem", padding: "0.45rem 1rem" }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-tasty-primary"
                style={{ fontSize: "0.75rem", padding: "0.45rem 1rem" }}
              >
                {editingFoodId ? "Update Dish" : "Save Dish"}
              </button>
            </div>
          </div>
        </Form>
      )}

      <Row className="g-3">
        {myFoods.map((f) => (
          <Col sm={6} key={f._id}>
            <div className="tasty-card p-3 d-flex gap-3">
              <img
                src={f.image?.[0]}
                alt={f.name}
                className="rounded-3 object-fit-cover flex-shrink-0"
                style={{ width: "5rem", height: "5rem" }}
              />
              <div className="flex-grow-1 min-w-0">
                <h4 className="h6 fw-bold text-truncate mb-1">{f.name}</h4>
                <p className="text-muted-xs mb-0">
                  {f.category?.name} • ₹{f.price}
                </p>
                <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => onToggleAvailability(f._id)}
                    className={`tasty-pill border-0 ${
                      f.isAvailable ? "tasty-pill-green" : "tasty-pill-slate"
                    }`}
                    style={{ fontSize: "0.6875rem", cursor: "pointer" }}
                  >
                    {f.isAvailable ? "In Stock" : "Out of Stock"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditFood(f)}
                    className="icon-action-btn neutral"
                    title="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteFood(f._id)}
                    className="icon-action-btn danger"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
}
