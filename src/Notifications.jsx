import { useState } from "react";
import "./Notifications.css";

const initialNotifications = [
  { id: 1, title: "Heavy rainfall warning in Hyderabad", message: "Stay informed about local weather updates.", audience: "All Users", status: "Sent", time: "Today, 9:20 AM" },
  { id: 2, title: "New local news stories are available", message: "Read the latest updates from your area.", audience: "All Users", status: "Sent", time: "Today, 8:05 AM" },
  { id: 3, title: "Weekly reporter briefing", message: "Review this week's editorial announcements.", audience: "Reporters", status: "Scheduled", time: "Tomorrow, 9:00 AM" },
];

const emptyNotification = { title: "", message: "", audience: "All Users", status: "Draft" };

function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyNotification);
  const [formMessage, setFormMessage] = useState("");

  const filteredNotifications = notifications.filter((notification) => {
    const term = search.trim().toLowerCase();
    const matchesSearch = notification.title.toLowerCase().includes(term) ||
      notification.message.toLowerCase().includes(term);
    return matchesSearch && (filter === "All" || notification.status === filter);
  });

  const sentCount = notifications.filter((item) => item.status === "Sent").length;
  const scheduledCount = notifications.filter((item) => item.status === "Scheduled").length;
  const draftCount = notifications.filter((item) => item.status === "Draft").length;

  const openNewForm = () => {
    setEditingId(null);
    setFormData(emptyNotification);
    setFormMessage("");
    setShowForm(true);
  };

  const openEditForm = (notification) => {
    setEditingId(notification.id);
    setFormData({
      title: notification.title,
      message: notification.message,
      audience: notification.audience,
      status: notification.status,
    });
    setFormMessage("");
    setShowForm(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const title = formData.title.trim();
    const message = formData.message.trim();
    if (!title || !message) {
      setFormMessage("Enter a notification title and message.");
      return;
    }

    const time = formData.status === "Sent" ? "Just now" : "Not sent";
    const updatedNotification = { ...formData, title, message, time };
    if (editingId === null) {
      setNotifications((current) => [{ id: Date.now(), ...updatedNotification }, ...current]);
    } else {
      setNotifications((current) =>
        current.map((item) => item.id === editingId ? { ...item, ...updatedNotification } : item)
      );
    }
    setShowForm(false);
    setFormData(emptyNotification);
    setFormMessage("");
  };

  const sendNotification = (id) => {
    setNotifications((current) => current.map((item) =>
      item.id === id ? { ...item, status: "Sent", time: "Just now" } : item
    ));
  };

  const deleteNotification = (id) => {
    if (window.confirm("Are you sure you want to delete this notification?")) {
      setNotifications((current) => current.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="notifications-page">
      <div className="notifications-heading">
        <div>
          <div className="notifications-breadcrumb">Administration / Notifications</div>
          <h1>Notifications</h1>
          <p>Prepare and manage updates for users and reporters.</p>
        </div>
        <button className="notifications-add" onClick={openNewForm}>＋ Create Notification</button>
      </div>

      <div className="notifications-stats">
        <article><p>Total Notifications</p><h2>{notifications.length}</h2></article>
        <article className="sent"><p>Sent</p><h2>{sentCount}</h2></article>
        <article className="scheduled"><p>Scheduled</p><h2>{scheduledCount}</h2></article>
        <article className="draft"><p>Drafts</p><h2>{draftCount}</h2></article>
      </div>

      <section className="notifications-records">
        <div className="notifications-toolbar">
          <div><h2>Notification History</h2><p>Search and manage messages sent from the administration panel.</p></div>
          <div className="notifications-filters">
            <label className="notifications-search">
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search notifications" placeholder="Search notifications..." value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <select aria-label="Filter notifications by status" value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option>All</option><option>Sent</option><option>Scheduled</option><option>Draft</option>
            </select>
          </div>
        </div>

        <div className="notifications-table-wrap">
          <table className="notifications-table">
            <thead><tr><th>NOTIFICATION</th><th>AUDIENCE</th><th>STATUS</th><th>TIME</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {filteredNotifications.length ? filteredNotifications.map((notification) => (
                <tr key={notification.id}>
                  <td className="notification-title"><strong>{notification.title}</strong><small>{notification.message}</small></td>
                  <td>{notification.audience}</td>
                  <td><span className={`notification-status ${notification.status.toLowerCase()}`}>{notification.status}</span></td>
                  <td>{notification.time}</td>
                  <td>
                    <div className="notification-actions">
                      {notification.status !== "Sent" && (
                        <button className="send" aria-label={`Send ${notification.title}`} title="Send now" onClick={() => sendNotification(notification.id)}>➤</button>
                      )}
                      <button className="edit" aria-label={`Edit ${notification.title}`} title="Edit notification" onClick={() => openEditForm(notification)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20h9" /><path d="m16.5 3.5 4 4L9 19l-5 1 1-5L16.5 3.5Z" /></svg>
                      </button>
                      <button className="delete" aria-label={`Delete ${notification.title}`} title="Delete notification" onClick={() => deleteNotification(notification.id)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : <tr><td className="notifications-empty" colSpan="5">No notifications found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="notifications-modal-overlay">
          <div className="notifications-modal" role="dialog" aria-modal="true" aria-labelledby="notification-modal-title">
            <div className="notifications-modal-heading">
              <div><h2 id="notification-modal-title">{editingId === null ? "Create Notification" : "Edit Notification"}</h2><p>Compose a message for your audience.</p></div>
              <button type="button" className="notifications-close" aria-label="Close dialog" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <label className="notification-field">
                <span>Title</span>
                <input value={formData.title} onChange={(event) => setFormData({ ...formData, title: event.target.value })} placeholder="Enter notification title" />
              </label>
              <label className="notification-field">
                <span>Message</span>
                <textarea rows="4" value={formData.message} onChange={(event) => setFormData({ ...formData, message: event.target.value })} placeholder="Write the notification message" />
              </label>
              <div className="notification-form-row">
                <label className="notification-field">
                  <span>Audience</span>
                  <select value={formData.audience} onChange={(event) => setFormData({ ...formData, audience: event.target.value })}>
                    <option>All Users</option><option>Reporters</option><option>Editors</option>
                  </select>
                </label>
                <label className="notification-field">
                  <span>Status</span>
                  <select value={formData.status} onChange={(event) => setFormData({ ...formData, status: event.target.value })}>
                    <option>Draft</option><option>Scheduled</option><option>Sent</option>
                  </select>
                </label>
              </div>
              {formMessage && <p className="notification-message">{formMessage}</p>}
              <div className="notification-form-actions">
                <button type="button" className="notification-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="notification-save">{editingId === null ? "Save Notification" : "Save Changes"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Notifications;
