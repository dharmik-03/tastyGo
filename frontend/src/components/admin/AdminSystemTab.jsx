import { Row, Col, Table, Form } from "react-bootstrap";
import { Trash2, Download } from "lucide-react";

export default function AdminSystemTab({
  mode,
  reviews,
  reports,
  settings,
  setSettings,
  onDeleteReview,
  onExportCsv,
  onSaveSettings,
}) {
  if (mode === "reviews") {
    return (
      <div className="tasty-card p-4">
        <h2 className="h5 fw-bold mb-3">
          All Customer Reviews ({reviews.length})
        </h2>
        <div className="d-flex flex-column gap-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="d-flex align-items-start justify-content-between gap-3 rounded-3 border p-3 small"
            >
              <div>
                <p className="fw-bold mb-1">
                  {rev.user?.name} • {rev.restaurant?.RestaurantName} •{" "}
                  <span className="text-warning">{rev.rating} ★</span>
                </p>
                <p className="text-secondary mb-0">{rev.comment}</p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteReview(rev._id)}
                className="icon-action-btn danger"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "reports") {
    return (
      <div className="tasty-card p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h5 fw-bold mb-0">Monthly Performance Reports</h2>
          <button
            type="button"
            onClick={onExportCsv}
            className="btn-tasty-primary"
            style={{ fontSize: "0.75rem", padding: "0.5rem 1rem" }}
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
        <div className="table-responsive">
          <Table className="tasty-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Orders</th>
                <th>Delivered</th>
                <th>Cancelled</th>
                <th>Discounts</th>
                <th className="text-end">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.month}>
                  <td className="fw-bold">{r.month}</td>
                  <td>{r.totalOrders}</td>
                  <td className="text-brand-green fw-semibold">
                    {r.deliveredOrders}
                  </td>
                  <td className="text-danger">{r.cancelledOrders}</td>
                  <td>₹{r.discounts}</td>
                  <td className="text-end fw-bold">₹{r.revenue}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </div>
    );
  }

  if (!settings) {
    return null;
  }

  return (
    <Form
      onSubmit={onSaveSettings}
      className="tasty-card p-4 d-flex flex-column gap-4"
    >
      <h2 className="h5 fw-bold mb-0">Platform Settings</h2>
      <Row className="g-3">
        <Col sm={6}>
          <label className="form-label-xs">Platform Name</label>
          <Form.Control
            type="text"
            value={settings.platformName}
            onChange={(e) =>
              setSettings({ ...settings, platformName: e.target.value })
            }
            className="tasty-input"
          />
        </Col>
        <Col sm={6}>
          <label className="form-label-xs">Default Delivery Fee (₹)</label>
          <Form.Control
            type="number"
            value={settings.deliveryFee}
            onChange={(e) =>
              setSettings({ ...settings, deliveryFee: Number(e.target.value) })
            }
            className="tasty-input"
          />
        </Col>
        <Col sm={6}>
          <label className="form-label-xs">Free Delivery Above (₹)</label>
          <Form.Control
            type="number"
            value={settings.freeDeliveryAbove}
            onChange={(e) =>
              setSettings({
                ...settings,
                freeDeliveryAbove: Number(e.target.value),
              })
            }
            className="tasty-input"
          />
        </Col>
        <Col sm={6}>
          <label className="form-label-xs">GST / Tax (%)</label>
          <Form.Control
            type="number"
            value={settings.taxPercentage}
            onChange={(e) =>
              setSettings({
                ...settings,
                taxPercentage: Number(e.target.value),
              })
            }
            className="tasty-input"
          />
        </Col>
        <Col sm={6}>
          <label className="form-label-xs">Support Email</label>
          <Form.Control
            type="email"
            value={settings.supportEmail}
            onChange={(e) =>
              setSettings({ ...settings, supportEmail: e.target.value })
            }
            className="tasty-input"
          />
        </Col>
        <Col sm={6}>
          <label className="form-label-xs">Support Phone</label>
          <Form.Control
            type="text"
            value={settings.supportPhone}
            onChange={(e) =>
              setSettings({ ...settings, supportPhone: e.target.value })
            }
            className="tasty-input"
          />
        </Col>
      </Row>

      <div className="d-flex flex-wrap gap-4 small fw-bold">
        <Form.Check
          type="checkbox"
          id="allow-reg-check"
          label="Allow New User Registrations"
          checked={settings.allowNewRegistrations}
          onChange={(e) =>
            setSettings({
              ...settings,
              allowNewRegistrations: e.target.checked,
            })
          }
        />
        <Form.Check
          type="checkbox"
          id="maint-mode-check"
          label="Maintenance Mode"
          checked={settings.maintenanceMode}
          onChange={(e) =>
            setSettings({ ...settings, maintenanceMode: e.target.checked })
          }
        />
      </div>

      <div>
        <button type="submit" className="btn-tasty-primary">
          Save Settings
        </button>
      </div>
    </Form>
  );
}
