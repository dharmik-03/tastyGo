import { Row, Col, Form } from "react-bootstrap";
import { Pencil } from "lucide-react";

export default function PartnerProfileTab({
  myRestaurants,
  editingRest,
  setEditingRest,
  onToggleOpen,
  onUpdateRestaurant,
}) {
  return (
    <div className="d-flex flex-column gap-4">
      {myRestaurants.map((r) => (
        <div key={r._id} className="tasty-card p-4">
          <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <img
                src={r.Image}
                alt={r.RestaurantName}
                className="rounded-3 object-fit-cover"
                style={{ width: "6rem", height: "5rem" }}
              />
              <div>
                <h3 className="h5 fw-bold mb-1">{r.RestaurantName}</h3>
                <p className="text-muted-xs mb-1">
                  {r.Location}, {r.City}, {r.State}
                </p>
                <p className="text-muted-xs text-dark mb-0">
                  {r.OpeningTime} – {r.ClosingTime} • {r.ContactNumber}
                </p>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={() => onToggleOpen(r._id)}
                className={`tasty-pill border-0 ${
                  r.isOpen ? "tasty-pill-green" : "tasty-pill-red"
                }`}
                style={{ cursor: "pointer", padding: "0.5rem 1rem" }}
              >
                {r.isOpen ? "Open (Click to Close)" : "Closed (Click to Open)"}
              </button>
              <button
                type="button"
                onClick={() => setEditingRest({ ...r })}
                className="btn-tasty-secondary"
                style={{ fontSize: "0.75rem", padding: "0.45rem 0.9rem" }}
              >
                <Pencil size={14} /> Edit
              </button>
            </div>
          </div>

          {editingRest?._id === r._id && (
            <Form onSubmit={onUpdateRestaurant} className="mt-4 pt-4 border-top">
              <Row className="g-3">
                <Col sm={6}>
                  <Form.Control
                    type="text"
                    required
                    value={editingRest.RestaurantName}
                    onChange={(e) =>
                      setEditingRest({
                        ...editingRest,
                        RestaurantName: e.target.value,
                      })
                    }
                    placeholder="Restaurant Name (e.g. The Harbor Bistro)"
                    className="tasty-input"
                  />
                </Col>
                <Col sm={6}>
                  <Form.Control
                    type="text"
                    required
                    value={editingRest.ContactNumber}
                    onChange={(e) =>
                      setEditingRest({
                        ...editingRest,
                        ContactNumber: e.target.value,
                      })
                    }
                    placeholder="Contact Number"
                    className="tasty-input"
                  />
                </Col>
                <Col sm={6}>
                  <Form.Control
                    type="text"
                    required
                    value={editingRest.OpeningTime}
                    onChange={(e) =>
                      setEditingRest({
                        ...editingRest,
                        OpeningTime: e.target.value,
                      })
                    }
                    placeholder="Opening Time"
                    className="tasty-input"
                  />
                </Col>
                <Col sm={6}>
                  <Form.Control
                    type="text"
                    required
                    value={editingRest.ClosingTime}
                    onChange={(e) =>
                      setEditingRest({
                        ...editingRest,
                        ClosingTime: e.target.value,
                      })
                    }
                    placeholder="Closing Time"
                    className="tasty-input"
                  />
                </Col>
                <Col sm={6}>
                  <Form.Control
                    type="text"
                    value={editingRest.deliveryTime}
                    onChange={(e) =>
                      setEditingRest({
                        ...editingRest,
                        deliveryTime: e.target.value,
                      })
                    }
                    placeholder="Delivery Time"
                    className="tasty-input"
                  />
                </Col>
                <Col sm={6}>
                  <Form.Control
                    type="number"
                    value={editingRest.minOrder}
                    onChange={(e) =>
                      setEditingRest({
                        ...editingRest,
                        minOrder: e.target.value,
                      })
                    }
                    placeholder="Min Order (₹)"
                    className="tasty-input"
                  />
                </Col>
                <Col xs={12}>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={editingRest.Description}
                    onChange={(e) =>
                      setEditingRest({
                        ...editingRest,
                        Description: e.target.value,
                      })
                    }
                    placeholder="Restaurant description..."
                    className="tasty-input"
                  />
                </Col>
                <Col xs={12} className="d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingRest(null)}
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
                    Save Changes
                  </button>
                </Col>
              </Row>
            </Form>
          )}
        </div>
      ))}
    </div>
  );
}
