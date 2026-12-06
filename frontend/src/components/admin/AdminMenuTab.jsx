import { Row, Col, Form } from "react-bootstrap";
import { Plus, Trash2 } from "lucide-react";

export default function AdminMenuTab({
  mode,
  foods,
  categories,
  catForm,
  setCatForm,
  setCatFile,
  onToggleFood,
  onDeleteFood,
  onAddCategory,
  onDeleteCategory,
}) {
  if (mode === "foods") {
    return (
      <div className="tasty-card p-4">
        <h2 className="h5 fw-bold mb-3">All Menu Items ({foods.length})</h2>
        <div className="d-flex flex-column gap-3">
          {foods.map((f) => (
            <div
              key={f._id}
              className="d-flex flex-wrap align-items-center justify-content-between gap-3 rounded-3 border p-3 small"
            >
              <div className="d-flex align-items-center gap-3">
                <img
                  src={f.image?.[0]}
                  alt={f.name}
                  className="rounded-3 object-fit-cover"
                  style={{ width: "3rem", height: "3rem" }}
                />
                <div>
                  <p className="fw-bold mb-0">{f.name}</p>
                  <p className="text-muted-xs mb-0">
                    {f.restaurantName?.RestaurantName} • ₹{f.price}
                  </p>
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFood(f._id)}
                  className={`tasty-pill border-0 ${
                    f.isAvailable ? "tasty-pill-green" : "tasty-pill-slate"
                  }`}
                  style={{ cursor: "pointer" }}
                >
                  {f.isAvailable ? "Available" : "Unavailable"}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteFood(f._id)}
                  className="icon-action-btn danger"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      <Form onSubmit={onAddCategory} className="tasty-card p-4">
        <h2 className="h5 fw-bold mb-3">Add Category</h2>
        <Row className="g-3">
          <Col sm={4}>
            <Form.Control
              type="text"
              required
              placeholder="Category name (e.g. Wood-Fired Pizza)"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="tasty-input"
            />
          </Col>
          <Col sm={4}>
            <Form.Control
              type="text"
              placeholder="Description"
              value={catForm.description}
              onChange={(e) =>
                setCatForm({ ...catForm, description: e.target.value })
              }
              className="tasty-input"
            />
          </Col>
          <Col sm={4}>
            <Form.Control
              type="url"
              placeholder="Image URL (or upload below)"
              value={catForm.image}
              onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
              className="tasty-input"
            />
          </Col>
        </Row>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-3">
          <Form.Control
            type="file"
            accept="image/*"
            onChange={(e) => setCatFile(e.target.files?.[0] || null)}
            className="tasty-input tasty-input-sm"
            style={{ maxWidth: "18rem" }}
          />
          <button
            type="submit"
            className="btn-tasty-primary"
            style={{ fontSize: "0.75rem", padding: "0.5rem 1rem" }}
          >
            <Plus size={16} /> Create Category
          </button>
        </div>
      </Form>

      <Row className="g-3">
        {categories.map((cat) => (
          <Col sm={6} md={4} key={cat._id}>
            <div className="tasty-card p-3 d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-3">
                <img
                  src={
                    cat.image ||
                    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200"
                  }
                  alt={cat.name}
                  className="rounded-3 object-fit-cover"
                  style={{ width: "3rem", height: "3rem" }}
                />
                <div>
                  <p className="fw-bold text-capitalize mb-0 small">
                    {cat.name}
                  </p>
                  <p className="text-muted-xs mb-0">
                    {cat.foodCount || 0} dishes
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDeleteCategory(cat._id)}
                className="icon-action-btn danger"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
}
