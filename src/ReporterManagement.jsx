import { useState } from 'react';
import AdminDataStatus from './AdminDataStatus.jsx';
import { isValidEmail, isValidPhone } from './adminData.js';
import useAdminCollection from './useAdminCollection.js';
import './UserManagement.css';
import './ReporterManagement.css';

// REPORTER MANAGEMENT
export default function ReporterManagement() {
  const { items: reporters, loading, error, create, update, remove } = useAdminCollection("reporters");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [viewReporter, setViewReporter] = useState(null);
  const [editingReporter, setEditingReporter] = useState(null);
  const [formMessage, setFormMessage] = useState("");

  const emptyForm = {
    name: "", email: "", phone: "", location: "", category: "Local News",
    emailConsent: false, smsConsent: false, webPushConsent: false,
  };
  const [formData, setFormData] = useState(emptyForm);

  const approvedCount = reporters.filter((r) => r.status === "Approved").length;
  const pendingCount = reporters.filter((r) => r.status === "Pending").length;

  const filteredReporters = reporters.filter((reporter) => {
    const term = search.toLowerCase();
    const matchesSearch =
      reporter.name.toLowerCase().includes(term) ||
      reporter.email.toLowerCase().includes(term) ||
      reporter.phone.includes(term);
    return matchesSearch && (filter === "All" || reporter.status === filter);
  });

  const openAddForm = () => {
    setEditingReporter(null);
    setFormData(emptyForm);
    setFormMessage("");
    setShowForm(true);
  };

  const openEditForm = (reporter) => {
    setEditingReporter(reporter);
    setFormData({
      name: reporter.name,
      email: reporter.email,
      phone: reporter.phone,
      location: reporter.location,
      category: reporter.category,
      emailConsent: reporter.emailConsent === true,
      smsConsent: reporter.smsConsent === true,
      webPushConsent: reporter.webPushConsent === true,
    });
    setFormMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() ||
        !formData.phone.trim() || !formData.location.trim()) {
      setFormMessage("Please fill in all fields.");
      return;
    }
    if (!isValidEmail(formData.email)) {
      setFormMessage("Enter a valid email address.");
      return;
    }
    if (!isValidPhone(formData.phone)) {
      setFormMessage("Enter a 10-digit phone number or international E.164 number.");
      return;
    }

    try {
      if (editingReporter) {
        await update(editingReporter.id, formData);
      } else {
        await create({ ...formData, status: "Pending" });
      }
    } catch (requestError) {
      setFormMessage(requestError.message);
      return;
    }
    setShowForm(false);
    setFormData(emptyForm);
  };

  const updateStatus = async (id, status) => {
    try {
      const updated = await update(id, { status });
      setViewReporter((previous) => previous?.id === id ? updated : previous);
    } catch {
      // The collection error is rendered above the table.
    }
  };

  const deleteReporter = async (id) => {
    if (window.confirm("Are you sure you want to delete this reporter?")) {
      try {
        await remove(id);
        setViewReporter((previous) => previous?.id === id ? null : previous);
      } catch {
        // The collection error is rendered above the table.
      }
    }
  };

  return (
    <div className="users-content">
      <div className="users-page-heading">
        <div>
          <div className="users-breadcrumb"><span aria-hidden="true">♙</span> Administration / Reporter Management</div>
          <h1>Reporter Management</h1>
          <p>Manage registered MSR NEWS reporters.</p>
        </div>
        <button className="add-user-button" onClick={openAddForm}><span aria-hidden="true">＋</span> Add New</button>
      </div>
      <AdminDataStatus loading={loading} error={error} />

      <div className="user-stats-grid">
        <article className="user-stat-card"><p>Total Records</p><h2>{reporters.length}</h2></article>
        <article className="user-stat-card"><p>Active / Approved</p><h2>{approvedCount}</h2></article>
        <article className="user-stat-card"><p>Pending / Draft</p><h2>{pendingCount}</h2></article>
      </div>

      <section className="users-table-panel">
        <div className="users-toolbar">
          <div><h3>Records</h3><p>Search and manage reporter records.</p></div>
          <div className="users-filters">
            <div className="users-search">
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search reporters" placeholder="Search records..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <label className="users-filter-select">
              <span className="visually-hidden">Filter reporters by status</span>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Rejected">Rejected</option>
              </select>
              <span aria-hidden="true">▽</span>
            </label>
          </div>
        </div>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead><tr><th>REPORTER NAME</th><th>CONTACT DETAILS</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {filteredReporters.length ? filteredReporters.map((reporter) => (
                <tr key={reporter.id}>
                  <td><div className="user-name-cell"><button className="user-name-button" onClick={() => setViewReporter(reporter)}>{reporter.name}</button></div></td>
                  <td>{reporter.email}</td>
                  <td><span className={`reporter-status ${reporter.status.toLowerCase()}`}>{reporter.status}</span></td>
                  <td>
                    <div className="user-action-buttons">
                      <button className="user-row-action activate-action" aria-label={`Approve ${reporter.name}`} title="Approve reporter" onClick={() => updateStatus(reporter.id, "Approved")}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></svg>
                      </button>
                      <button className="user-row-action block-action" aria-label={`Reject ${reporter.name}`} title="Reject reporter" onClick={() => updateStatus(reporter.id, "Rejected")}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></svg>
                      </button>
                      <button className="user-row-action edit-action" aria-label={`Edit ${reporter.name}`} title="Edit reporter" onClick={() => openEditForm(reporter)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20h9" /><path d="m16.5 3.5 4 4L9 19l-5 1 1-5L16.5 3.5Z" /></svg>
                      </button>
                      <button className="user-row-action delete-action" aria-label={`Delete ${reporter.name}`} title="Delete reporter" onClick={() => deleteReporter(reporter.id)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : <tr><td colSpan="4" className="no-users">No reporters found.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="users-table-footer">Showing {filteredReporters.length} of {reporters.length} reporters</div>
      </section>

      {showForm && (
        <div className="user-modal-overlay">
          <div className="user-modal">
            <div className="user-modal-heading">
              <div><h2>{editingReporter ? "Edit Reporter" : "Add Reporter"}</h2><p>Enter reporter profile information.</p></div>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              {[
                ["name", "Full Name", "Enter reporter name"],
                ["email", "Email Address", "Enter email address"],
                ["phone", "Phone Number", "Enter 10-digit phone"],
                ["location", "Location", "Enter location"],
              ].map(([field, label, placeholder]) => (
                <div className="user-form-group" key={field}>
                  <label>{label}</label>
                  <input type="text" maxLength={field === "phone" ? 16 : undefined} placeholder={placeholder} value={formData[field]}
                    onChange={(e) => setFormData({ ...formData, [field]: field === "phone" ? e.target.value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "") : e.target.value })} />
                </div>
              ))}
              <div className="user-form-group">
                <label>News Category</label>
                <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                  <option>Local News</option><option>Politics</option><option>Education</option><option>Sports</option><option>Crime</option><option>Entertainment</option><option>Business</option>
                </select>
              </div>
              <fieldset className="notification-consent-fields">
                <legend>Optional delivery consent</legend>
                <label><input type="checkbox" checked={formData.emailConsent} onChange={(event) => setFormData({ ...formData, emailConsent: event.target.checked })} /> Email notifications</label>
                <label><input type="checkbox" checked={formData.smsConsent} onChange={(event) => setFormData({ ...formData, smsConsent: event.target.checked })} /> SMS notifications</label>
                <small>Only record consent you have verified. Email/SMS delivery will not be sent without it.</small>
              </fieldset>
              {formMessage && <p className="user-form-error">{formMessage}</p>}
              <div className="user-modal-actions">
                <button type="button" className="cancel-user-button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="save-user-button">{editingReporter ? "Save Changes" : "Add Reporter"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewReporter && (
        <div className="user-modal-overlay">
          <div className="user-modal view-user-modal">
            <div className="user-modal-heading"><div><h2>Reporter Profile</h2><p>Reporter account information.</p></div><button className="modal-close" onClick={() => setViewReporter(null)}>×</button></div>
            <div className="view-user-avatar">{viewReporter.name.charAt(0)}</div>
            <h3 className="view-user-name">{viewReporter.name}</h3>
            {[
              ["Email", viewReporter.email], ["Phone", viewReporter.phone],
              ["Location", viewReporter.location], ["Category", viewReporter.category],
              ["Status", viewReporter.status],
            ].map(([label, value]) => <div className="user-detail-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}
            <button className="save-user-button full-width-button" onClick={() => setViewReporter(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
