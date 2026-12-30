import { useEffect, useState } from "react";
import AdminDataStatus from "./AdminDataStatus.jsx";
import { getAuditEvents } from "./adminApi.js";
import "./AuditLog.css";

function AuditLog() {
  const [auditEvents, setAuditEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All Modules");

  useEffect(() => {
    let active = true;
    getAuditEvents()
      .then((events) => {
        if (active) setAuditEvents(events);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = auditEvents.filter((event) => {
    const term = search.trim().toLowerCase();
    const matchesSearch =
      event.action.toLowerCase().includes(term) ||
      event.actor.toLowerCase().includes(term) ||
      event.module.toLowerCase().includes(term);
    return matchesSearch && (moduleFilter === "All Modules" || event.module === moduleFilter);
  });
  const todayCount = auditEvents.filter((event) =>
    new Date(event.createdAt).toDateString() === new Date().toDateString()
  ).length;
  const successCount = auditEvents.filter((event) => event.result === "Success").length;

  return (
    <div className="audit-log-page">
      <div className="audit-log-heading">
        <div>
          <div className="audit-log-breadcrumb">Administration / Audit Log</div>
          <h1>Audit Log</h1>
          <p>Review administrative activity across the platform.</p>
        </div>
      </div>
      <AdminDataStatus loading={loading} error={error} />

      <div className="audit-log-stats">
        <article><p>Total Events</p><h2>{auditEvents.length}</h2></article>
        <article className="today"><p>Events Today</p><h2>{todayCount}</h2></article>
        <article className="success"><p>Successful Actions</p><h2>{successCount}</h2></article>
      </div>

      <section className="audit-log-records">
        <div className="audit-log-toolbar">
          <div><h2>Activity History</h2><p>Search events or filter by administration module.</p></div>
          <div className="audit-log-filters">
            <label className="audit-log-search">
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search audit events" placeholder="Search activity..." value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <select aria-label="Filter by module" value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
              <option>All Modules</option>
              <option>Editor Workspace</option>
              <option>Reporter Management</option>
              <option>KYC Verification</option>
              <option>Breaking News</option>
              <option>Categories</option>
              <option>User Management</option>
              <option>News Queue</option>
              <option>Location Management</option>
              <option>Notifications</option>
              <option>Settings</option>
            </select>
            <button type="button" onClick={() => { setSearch(""); setModuleFilter("All Modules"); }}>Reset</button>
          </div>
        </div>

        <div className="audit-log-table-wrap">
          <table className="audit-log-table">
            <thead><tr><th>ACTIVITY</th><th>ADMIN</th><th>MODULE</th><th>RESULT</th><th>TIME</th></tr></thead>
            <tbody>
              {filteredEvents.length ? filteredEvents.map((event) => (
                <tr key={event.id}>
                  <td className="audit-action">{event.action}</td>
                  <td>{event.actor}</td>
                  <td>{event.module}</td>
                  <td><span className="audit-result">{event.result}</span></td>
                  <td>{event.time}</td>
                </tr>
              )) : <tr><td className="audit-empty" colSpan="5">No audit events found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <p className="audit-log-note">Audit entries are read-only and cannot be changed from this page.</p>
    </div>
  );
}

export default AuditLog;
