import { useState } from 'react';
import AdminDataStatus from './AdminDataStatus.jsx';
import { isValidEmail, isValidPhone } from './adminData.js';
import useAdminCollection from './useAdminCollection.js';
import './UserManagement.css';

// REUSABLE STATUS BADGE
function StatusBadge({ status }) {
  return (
    <span className={`user-status ${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

// USER MANAGEMENT
export default function UserManagement() {
  const { items: users, loading, error, create, update, remove } = useAdminCollection("users");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [viewUser, setViewUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [formMessage, setFormMessage] = useState("");

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    location: "",
    emailConsent: false,
    smsConsent: false,
    webPushConsent: false,
  };
  const [formData, setFormData] = useState(emptyForm);

  const activeCount = users.filter((u) => u.status === "Active").length;
  const blockedCount = users.filter((user) => user.status === "Blocked").length;

  const filteredUsers = users.filter((user) => {
    const term = search.toLowerCase();
    const matchesSearch =
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.phone.includes(term);

    return matchesSearch && (filter === "All" || user.status === filter);
  });

  const openAddForm = () => {
    setEditingUser(null);
    setFormData(emptyForm);
    setFormMessage("");
    setShowForm(true);
  };

  const openEditForm = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      location: user.location,
      emailConsent: user.emailConsent === true,
      smsConsent: user.smsConsent === true,
      webPushConsent: user.webPushConsent === true,
    });
    setFormMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if ([formData.name, formData.email, formData.phone, formData.location].some((value) => !value.trim())) {
      setFormMessage("Please fill in all fields.");
      return;
    }

    if (!isValidEmail(formData.email)) {
      setFormMessage("Please enter a valid email address.");
      return;
    }

    if (!isValidPhone(formData.phone)) {
      setFormMessage("Enter a 10-digit phone number or international E.164 number.");
      return;
    }

    try {
      if (editingUser) {
        await update(editingUser.id, formData);
      } else {
        await create({ ...formData, status: "Active" });
      }
    } catch (requestError) {
      setFormMessage(requestError.message);
      return;
    }

    setShowForm(false);
    setFormData(emptyForm);
  };

  const setUserStatus = async (id, status) => {
    try {
      await update(id, { status });
    } catch {
      // The collection error is rendered above the table.
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await remove(id);
        setViewUser(null);
      } catch {
        // The collection error is rendered above the table.
      }
    }
  };

  return (
    <div className="users-content">
      <div className="users-page-heading">
        <div>
          <div className="users-breadcrumb"><span aria-hidden="true">♙</span> Administration / User Management</div>
          <h1>User Management</h1>
          <p>Manage registered MSR NEWS readers.</p>
        </div>
        <button className="add-user-button" onClick={openAddForm}>
          <span aria-hidden="true">＋</span> Add New
        </button>
      </div>
      <AdminDataStatus loading={loading} error={error} />

      <div className="user-stats-grid">
        <article className="user-stat-card">
          <p>Total Records</p><h2>{users.length}</h2>
        </article>
        <article className="user-stat-card">
          <p>Active / Approved</p><h2>{activeCount}</h2>
        </article>
        <article className="user-stat-card">
          <p>Blocked</p><h2>{blockedCount}</h2>
        </article>
      </div>

      <section className="users-table-panel">
        <div className="users-toolbar">
          <div>
            <h3>Records</h3>
            <p>Search and manage registered users.</p>
          </div>
          <div className="users-filters">
            <div className="users-search">
              <span aria-hidden="true">⌕</span>
              <input
                aria-label="Search users"
                placeholder="Search records..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <label className="users-filter-select">
              <span className="visually-hidden">Filter users by status</span>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Blocked">Blocked</option>
              </select>
              <span aria-hidden="true">▽</span>
            </label>
          </div>
        </div>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>USER NAME</th><th>EMAIL / DETAILS</th>
                <th>STATUS</th><th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length ? filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="user-name-cell">
                      <button className="user-name-button" onClick={() => setViewUser(user)}>{user.name}</button>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td><StatusBadge status={user.status} /></td>
                  <td>
                    <div className="user-action-buttons">
                      <button className="user-row-action activate-action" aria-label={`Activate ${user.name}`} title="Activate user" onClick={() => setUserStatus(user.id, "Active")}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></svg>
                      </button>
                      <button className="user-row-action block-action" aria-label={`Block ${user.name}`} title="Block user" onClick={() => setUserStatus(user.id, "Blocked")}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></svg>
                      </button>
                      <button className="user-row-action edit-action" aria-label={`Edit ${user.name}`} title="Edit user" onClick={() => openEditForm(user)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20h9" /><path d="m16.5 3.5 4 4L9 19l-5 1 1-5L16.5 3.5Z" /></svg>
                      </button>
                      <button className="user-row-action delete-action" aria-label={`Delete ${user.name}`} title="Delete user" onClick={() => deleteUser(user.id)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="4" className="no-users">No users found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="users-table-footer">
          Showing {filteredUsers.length} of {users.length} users
        </div>
      </section>

      {showForm && (
        <div className="user-modal-overlay">
          <div className="user-modal">
            <div className="user-modal-heading">
              <div>
                <h2>{editingUser ? "Edit User" : "Add New User"}</h2>
                <p>Enter the user's information.</p>
              </div>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              {[
                ["name", "Full Name", "Enter full name"],
                ["email", "Email Address", "Enter email address"],
                ["phone", "Phone Number", "Enter 10-digit phone number"],
                ["location", "Location", "Enter location"],
              ].map(([field, label, placeholder]) => (
                <div className="user-form-group" key={field}>
                  <label>{label}</label>
                  <input
                    type="text"
                    maxLength={field === "phone" ? 16 : undefined}
                    placeholder={placeholder}
                    value={formData[field]}
                    onChange={(e) => setFormData({
                      ...formData,
                      [field]: field === "phone"
                        ? e.target.value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "")
                        : e.target.value,
                    })}
                  />
                </div>
              ))}
              <fieldset className="notification-consent-fields">
                <legend>Optional delivery consent</legend>
                <label><input type="checkbox" checked={formData.emailConsent} onChange={(event) => setFormData({ ...formData, emailConsent: event.target.checked })} /> Email notifications</label>
                <label><input type="checkbox" checked={formData.smsConsent} onChange={(event) => setFormData({ ...formData, smsConsent: event.target.checked })} /> SMS notifications</label>
                <small>Only record consent you have verified. Email/SMS delivery will not be sent without it.</small>
              </fieldset>
              {formMessage && <p className="user-form-error">{formMessage}</p>}
              <div className="user-modal-actions">
                <button type="button" className="cancel-user-button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="save-user-button">
                  {editingUser ? "Save Changes" : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewUser && (
        <div className="user-modal-overlay">
          <div className="user-modal view-user-modal">
            <div className="user-modal-heading">
              <div><h2>User Details</h2><p>Registered reader information.</p></div>
              <button className="modal-close" onClick={() => setViewUser(null)}>×</button>
            </div>
            <div className="view-user-avatar">{viewUser.name.charAt(0)}</div>
            <h3 className="view-user-name">{viewUser.name}</h3>
            {[
              ["Email Address", viewUser.email],
              ["Phone Number", viewUser.phone],
              ["Location", viewUser.location],
              ["Account Status", viewUser.status],
            ].map(([label, value]) => (
              <div className="user-detail-row" key={label}>
                <span>{label}</span><strong>{value}</strong>
              </div>
            ))}
            <button className="save-user-button full-width-button" onClick={() => setViewUser(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
