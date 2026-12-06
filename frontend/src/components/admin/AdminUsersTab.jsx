import { Table, Form } from "react-bootstrap";
import { ShieldCheck, Ban, Trash2 } from "lucide-react";

export default function AdminUsersTab({
  users,
  userSearch,
  setUserSearch,
  onSearch,
  onToggleVerify,
  onToggleBlock,
  onDelete,
}) {
  return (
    <div className="tasty-card p-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <h2 className="h5 fw-bold mb-0">User Management ({users.length})</h2>
        <div className="d-flex flex-column flex-sm-row gap-2 w-100 w-sm-auto">
          <Form.Control
            type="text"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Search e.g. Lucas Mitchell, email..."
            className="tasty-input tasty-input-sm"
            style={{ minWidth: "14rem" }}
          />
          <button
            type="button"
            onClick={onSearch}
            className="btn-tasty-primary flex-shrink-0"
            style={{ fontSize: "0.75rem", padding: "0.45rem 1rem" }}
          >
            Search
          </button>
        </div>
      </div>

      <div className="table-responsive mt-4">
        <Table className="tasty-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Mobile</th>
              <th>Status</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>
                  <p className="fw-bold mb-0">{u.name}</p>
                  <p className="text-muted-xs mb-0">{u.email}</p>
                </td>
                <td>
                  <span className="tasty-pill tasty-pill-slate text-uppercase">
                    {u.Role}
                  </span>
                </td>
                <td className="text-secondary">{u.MobileNumber}</td>
                <td>
                  <span
                    className={`tasty-pill ${
                      u.isBlocked
                        ? "tasty-pill-red"
                        : u.isVerified
                          ? "tasty-pill-green"
                          : "tasty-pill-amber"
                    }`}
                  >
                    {u.isBlocked ? "Blocked" : u.isVerified ? "Verified" : "Unverified"}
                  </span>
                </td>
                <td className="text-end">
                  <div className="d-inline-flex gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleVerify(u)}
                      title="Toggle verify"
                      className="icon-action-btn success"
                    >
                      <ShieldCheck size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBlock(u)}
                      title="Toggle block"
                      className="icon-action-btn warning"
                    >
                      <Ban size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(u._id)}
                      title="Delete user"
                      className="icon-action-btn danger"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  );
}
