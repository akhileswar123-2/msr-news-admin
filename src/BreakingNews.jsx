import { useState } from "react";
import AdminDataStatus from "./AdminDataStatus.jsx";
import useAdminCollection from "./useAdminCollection.js";
import "./BreakingNews.css";

const emptyAlert = { headline: "", location: "", status: "Scheduled" };

function BreakingNews() {
  const { items: alerts, loading, error, create, update, remove } = useAdminCollection("alerts");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyAlert);
  const [formMessage, setFormMessage] = useState("");

  const filteredAlerts = alerts.filter((alert) => {
    const searchTerm = search.trim().toLowerCase();
    return alert.headline.toLowerCase().includes(searchTerm) ||
      alert.location.toLowerCase().includes(searchTerm);
  });

  const activeCount = alerts.filter((alert) => alert.status === "Active").length;
  const scheduledCount = alerts.filter((alert) => alert.status === "Scheduled").length;

  const openNewAlertForm = () => {
    setEditingId(null);
    setFormData(emptyAlert);
    setFormMessage("");
    setShowForm(true);
  };

  const openEditForm = (alert) => {
    setEditingId(alert.id);
    setFormData({
      headline: alert.headline,
      location: alert.location,
      status: alert.status,
    });
    setFormMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!formData.headline.trim() || !formData.location.trim()) {
      setFormMessage("Enter a headline and location.");
      return;
    }

    try {
      if (editingId === null) {
        await create(formData);
      } else {
        await update(editingId, formData);
      }
    } catch (requestError) {
      setFormMessage(requestError.message);
      return;
    }

    setShowForm(false);
    setFormData(emptyAlert);
    setFormMessage("");
  };

  const updateStatus = async (id, status) => {
    try {
      await update(id, { status });
    } catch {
      // The collection error is rendered above the records.
    }
  };

  const deleteAlert = async (id) => {
    if (window.confirm("Are you sure you want to delete this breaking news alert?")) {
      try {
        await remove(id);
      } catch {
        // The collection error is rendered above the records.
      }
    }
  };

  return (
    <div className="breaking-news-page">
      <div className="breaking-news-heading">
        <div>
          <div className="breaking-news-breadcrumb">Administration / Breaking News</div>
          <h1>Breaking News</h1>
          <p>Manage urgent headline records. Public-site alert delivery is not configured.</p>
        </div>
        <button className="breaking-news-add" onClick={openNewAlertForm}>
          <span aria-hidden="true">＋</span> Add New
        </button>
      </div>
      <AdminDataStatus loading={loading} error={error} />

      <div className="breaking-news-stats">
        <article className="breaking-news-stat">
          <p>Total Alerts</p><h2>{alerts.length}</h2>
        </article>
        <article className="breaking-news-stat active">
          <p>Active Alerts</p><h2>{activeCount}</h2>
        </article>
        <article className="breaking-news-stat scheduled">
          <p>Scheduled Alerts</p><h2>{scheduledCount}</h2>
        </article>
      </div>

      <section className="breaking-news-records">
        <div className="breaking-news-toolbar">
          <div>
            <h2>Breaking News Alerts</h2>
            <p>Create, update, and manage urgent headlines.</p>
          </div>
          <label className="breaking-news-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              aria-label="Search breaking news"
              placeholder="Search alerts..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <span aria-hidden="true" className="breaking-news-filter-icon">▽</span>
          </label>
        </div>

        <div className="breaking-news-table-wrap">
          <table className="breaking-news-table">
            <thead>
              <tr><th>HEADLINE</th><th>LOCATION</th><th>STATUS</th><th>ACTIONS</th></tr>
            </thead>
            <tbody>
              {filteredAlerts.length ? filteredAlerts.map((alert) => (
                <tr key={alert.id}>
                  <td className="breaking-news-headline">{alert.headline}</td>
                  <td>{alert.location}</td>
                  <td><span className={`breaking-news-status ${alert.status.toLowerCase()}`}>{alert.status}</span></td>
                  <td>
                    <div className="breaking-news-actions">
                      <button
                        className={alert.status === "Active" ? "pause" : "activate"}
                        aria-label={`${alert.status === "Active" ? "Pause" : "Activate"} ${alert.headline}`}
                        title={alert.status === "Active" ? "Pause alert" : "Activate alert"}
                        onClick={() => updateStatus(alert.id, alert.status === "Active" ? "Inactive" : "Active")}
                      >
                        {alert.status === "Active" ? "Ⅱ" : "▶"}
                      </button>
                      <button className="edit" aria-label={`Edit ${alert.headline}`} title="Edit alert" onClick={() => openEditForm(alert)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20h9" /><path d="m16.5 3.5 4 4L9 19l-5 1 1-5L16.5 3.5Z" /></svg>
                      </button>
                      <button className="delete" aria-label={`Delete ${alert.headline}`} title="Delete alert" onClick={() => deleteAlert(alert.id)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td className="breaking-news-empty" colSpan="4">No breaking news alerts found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="breaking-news-modal-overlay">
          <div className="breaking-news-modal" role="dialog" aria-modal="true" aria-labelledby="breaking-news-modal-title">
            <div className="breaking-news-modal-heading">
              <div>
                <h2 id="breaking-news-modal-title">{editingId === null ? "Add Breaking News" : "Edit Breaking News"}</h2>
                <p>Enter the headline and alert details.</p>
              </div>
              <button type="button" className="breaking-news-close" aria-label="Close dialog" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <label className="breaking-news-field">
                <span>Headline</span>
                <input value={formData.headline} onChange={(event) => setFormData({ ...formData, headline: event.target.value })} placeholder="Enter urgent headline" />
              </label>
              <label className="breaking-news-field">
                <span>Location</span>
                <input value={formData.location} onChange={(event) => setFormData({ ...formData, location: event.target.value })} placeholder="Enter location" />
              </label>
              <label className="breaking-news-field">
                <span>Status</span>
                <select value={formData.status} onChange={(event) => setFormData({ ...formData, status: event.target.value })}>
                  <option>Scheduled</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
              {formMessage && <p className="breaking-news-message">{formMessage}</p>}
              <div className="breaking-news-form-actions">
                <button type="button" className="breaking-news-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="breaking-news-save">{editingId === null ? "Add Alert" : "Save Changes"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BreakingNews;
