import { useEffect, useState } from "react";
import AdminDataStatus from "./AdminDataStatus.jsx";
import { getNotificationDeliveryStatus, sendAdminNotification } from "./adminApi.js";
import useAdminCollection from "./useAdminCollection.js";
import "./Notifications.css";

const emptyNotification = { title: "", message: "", audience: "All Users", channels: ["in-app"], status: "Draft" };

function Notifications() {
  const { items: notifications, loading, error, create, update, remove, replace } = useAdminCollection("notifications");
  const [deliveryStatus, setDeliveryStatus] = useState(null);
  const [deliveryError, setDeliveryError] = useState("");
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [sendingId, setSendingId] = useState(null);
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

  const readyCount = notifications.filter((item) => item.status === "Ready").length;
  const draftCount = notifications.filter((item) => item.status === "Draft").length;

  useEffect(() => {
    let active = true;
    getNotificationDeliveryStatus()
      .then((status) => {
        if (active) setDeliveryStatus(status);
      })
      .catch((requestError) => {
        if (active) setDeliveryError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, []);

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
      channels: notification.channels || ["in-app"],
      status: notification.status === "Ready" ? "Ready" : "Draft",
    });
    setFormMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const title = formData.title.trim();
    const message = formData.message.trim();
    if (!title || !message) {
      setFormMessage("Enter a notification title and message.");
      return;
    }

    const time = formData.status === "Ready" ? "Ready for delivery" : "Draft";
    const updatedNotification = { ...formData, title, message, time };
    try {
      if (editingId === null) {
        await create(updatedNotification);
      } else {
        await update(editingId, updatedNotification);
      }
    } catch (requestError) {
      setFormMessage(requestError.message);
      return;
    }
    setShowForm(false);
    setFormData(emptyNotification);
    setFormMessage("");
  };

  const sendNotification = async (notification) => {
    if (!window.confirm(`Send "${notification.title}" through the selected channels to recipients who have explicitly opted in?`)) return;
    setSendingId(notification.id);
    setDeliveryMessage("");
    setDeliveryError("");
    try {
      const result = await sendAdminNotification(notification.id);
      replace(result.item);
      setDeliveryMessage(result.outcomes.map((outcome) =>
        `${outcome.channel}: ${outcome.sent} sent, ${outcome.failed} failed, ${outcome.skipped} skipped`
      ).join(" · "));
    } catch (requestError) {
      setDeliveryError(requestError.message);
    } finally {
      setSendingId(null);
    }
  };

  const deleteNotification = async (id) => {
    if (window.confirm("Are you sure you want to delete this notification?")) {
      try {
        await remove(id);
      } catch {
        // The collection error is rendered above the records.
      }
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
      <AdminDataStatus loading={loading} error={error || deliveryError} />
      {deliveryStatus && (
        <section className="notification-provider-status" aria-label="Notification provider status">
          <strong>Delivery providers</strong>
          <span>Email: {deliveryStatus.channels.email.enabled ? "Enabled" : deliveryStatus.channels.email.configured ? "Configured; live sends off" : "Needs setup"}</span>
          <span>Web push: {deliveryStatus.channels["web-push"].enabled ? "Enabled" : deliveryStatus.channels["web-push"].configured ? "Configured; live sends off" : "Needs setup"}</span>
          <span>SMS: {deliveryStatus.channels.sms.enabled ? "Enabled" : deliveryStatus.channels.sms.configured ? "Configured; live sends off" : "Needs setup"}</span>
        </section>
      )}
      {deliveryMessage && <p className="notification-delivery-result" role="status">{deliveryMessage}</p>}

      <div className="notifications-stats">
        <article><p>Total Notifications</p><h2>{notifications.length}</h2></article>
        <article className="scheduled"><p>Ready for Delivery</p><h2>{readyCount}</h2></article>
        <article className="draft"><p>Drafts</p><h2>{draftCount}</h2></article>
        <article><p>Delivery</p><h2>{deliveryStatus?.liveSendingEnabled ? "Enabled" : "Disabled"}</h2></article>
      </div>

      <section className="notifications-records">
        <div className="notifications-toolbar">
          <div><h2>Saved Notifications</h2><p>Prepare messages and track delivery readiness.</p></div>
          <div className="notifications-filters">
            <label className="notifications-search">
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search notifications" placeholder="Search notifications..." value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <select aria-label="Filter notifications by status" value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option>All</option><option>Ready</option><option>Draft</option><option>Sent</option><option>Partially Sent</option><option>Failed</option>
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
                    {(notification.status === "Ready" || notification.status === "Failed" || notification.status === "Partially Sent") &&
                      notification.channels?.some((channel) => deliveryStatus?.channels[channel]?.enabled) && (
                        <button
                          className="send"
                          aria-label={`Send ${notification.title}`}
                          title="Send to opted-in recipients"
                          disabled={sendingId === notification.id}
                          onClick={() => sendNotification(notification)}
                        >
                          {sendingId === notification.id ? "…" : "➤"}
                        </button>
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
      <p className="notifications-delivery-note">Live delivery is opt-in and disabled until provider credentials are configured and NOTIFICATIONS_LIVE_SENDS is explicitly enabled. Email and SMS require saved recipient consent; web push also requires tokens from a connected user app.</p>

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
                    <option>Draft</option><option>Ready</option>
                  </select>
                </label>
              </div>
              <fieldset className="notification-channel-fields">
                <legend>Delivery channels</legend>
                {[
                  ["in-app", "In-app record (saved only)"],
                  ["email", "Email"],
                  ["web-push", "Web push"],
                  ["sms", "SMS"],
                ].map(([channel, label]) => (
                  <label key={channel}>
                    <input
                      type="checkbox"
                      checked={formData.channels.includes(channel)}
                      onChange={(event) => setFormData({
                        ...formData,
                        channels: event.target.checked
                          ? [...formData.channels, channel]
                          : formData.channels.filter((current) => current !== channel),
                      })}
                    />
                    {label}
                  </label>
                ))}
                <small>External sends require configured providers, verified addresses, and explicit recipient consent. Web push also needs tokens from a connected user app.</small>
              </fieldset>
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
