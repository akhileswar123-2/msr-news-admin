import { useEffect, useState } from "react";
import "./Dashboard.css";
import AdminDataStatus from "./AdminDataStatus.jsx";
import { getAuditEvents } from "./adminApi.js";
import useAdminCollection from "./useAdminCollection.js";

const modules = [
  { name: "User Management", description: "Manage registered users", color: "blue" },
  { name: "Reporter Management", description: "Manage reporter accounts", color: "green" },
  { name: "KYC Verification", description: "Review reporter documents", color: "red" },
  { name: "News Queue", description: "Review submitted articles", color: "orange" },
  { name: "Editor Workspace", description: "Edit and prepare news", color: "purple" },
  { name: "Breaking News", description: "Manage breaking headlines", color: "red" },
  { name: "Categories", description: "Manage news categories", color: "blue" },
  { name: "Location Management", description: "Manage news locations", color: "green" },
  { name: "Notifications", description: "Manage platform alerts", color: "orange" },
  { name: "Analytics", description: "View platform statistics", color: "purple" },
  { name: "Audit Log", description: "Track admin activities", color: "blue" },
];

function Dashboard({ adminName, onNavigate, menuItems, submissions, submissionsLoading, submissionsError }) {
  const { items: users, loading: usersLoading, error: usersError } = useAdminCollection("users");
  const { items: kycRecords, loading: kycLoading, error: kycError } = useAdminCollection("kyc");
  const { items: reporters, loading: reportersLoading, error: reportersError } = useAdminCollection("reporters");
  const { items: locations, loading: locationsLoading, error: locationsError } = useAdminCollection("locations");
  const [today] = useState(() => new Date().toDateString());
  const [auditEvents, setAuditEvents] = useState([]);
  const [auditLoading, setAuditLoading] = useState(true);
  const [auditError, setAuditError] = useState("");

  useEffect(() => {
    let active = true;
    getAuditEvents()
      .then((events) => {
        if (active) setAuditEvents(events);
      })
      .catch((requestError) => {
        if (active) setAuditError(requestError.message);
      })
      .finally(() => {
        if (active) setAuditLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const pendingStatuses = ["Submitted", "Under Review", "Requires Correction", "Approved"];
  const publishedSubmissions = submissions.filter((submission) => submission.status === "Published");
  const coverage = locations.map((location) => {
    const reporterCount = reporters.filter((reporter) =>
      reporter.location.toLowerCase() === location.name.toLowerCase()
    ).length;
    return {
      location: location.name,
      type: location.type,
      reporters: reporterCount,
      status: reporterCount ? "Covered" : "Coverage gap",
    };
  });
  const stats = [
    {
      label: "Today's Submissions",
      value: submissions.filter((submission) => new Date(submission.createdAt).toDateString() === today).length,
      note: "Articles received today",
      icon: "▤",
      color: "blue",
    },
    {
      label: "Pending Queue",
      value: submissions.filter((submission) => pendingStatuses.includes(submission.status)).length,
      note: "Awaiting editorial action",
      icon: "◷",
      color: "orange",
    },
    {
      label: "Active Users",
      value: users.filter((user) => user.status === "Active").length,
      note: "Registered reader accounts",
      icon: "♙",
      color: "green",
    },
    {
      label: "Pending KYC",
      value: kycRecords.filter((record) => record.status === "Pending").length,
      note: "Reporter verification requests",
      icon: "⛨",
      color: "red",
    },
  ];

  return (
    <div className="dashboard-content">
      <AdminDataStatus
        loading={submissionsLoading || usersLoading || kycLoading || reportersLoading || locationsLoading || auditLoading}
        error={submissionsError || usersError || kycError || reportersError || locationsError || auditError}
      />
      <div className="dashboard-welcome">
        <div className="welcome-copy">
          <span className="welcome-badge">ADMIN DASHBOARD</span>
          <h1>Welcome back, {adminName}!</h1>
          <p>Here's what's happening across your MSR NEWS platform. Manage news, reporters and your audience from one place.</p>
          <div className="welcome-actions">
            <button type="button" className="review-news-button" onClick={() => onNavigate("News Queue")}>▤ &nbsp; Review News <span>↗</span></button>
            <button type="button" className="view-analytics-button" onClick={() => onNavigate("Analytics")}>⌁ &nbsp; View Analytics</button>
          </div>
        </div>
        <span className="welcome-icon" aria-hidden="true">▤</span>
      </div>

      <div className="dashboard-section-title">
        <div>
          <h2>Platform Overview</h2>
          <p>Your platform at a glance</p>
        </div>
        <span>Platform metrics</span>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <div className="stat-card-top">
              <span className={`stat-icon ${stat.color}`} aria-hidden="true">{stat.icon}</span>
              <span className="stat-link-icon" aria-hidden="true">↗</span>
            </div>
            <div className="stat-card-info">
              <span className="stat-label">{stat.label}</span>
              <div className="stat-value-row">
                <h3>{stat.value}</h3>
                <span className={`stat-trend ${stat.color}`}>{stat.trend}</span>
              </div>
              <p>{stat.note}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="dashboard-section-title modules-title">
        <div>
          <h2>Administration Modules</h2>
          <p>Access and manage all MSR NEWS sections</p>
        </div>
        <span className="module-count">11 Modules</span>
      </div>

      <div className="module-grid">
        {modules.map((module) => {
          const menuItem = menuItems.find((item) => item.name === module.name);
          return (
            <button className="module-card" key={module.name} onClick={() => onNavigate(module.name)}>
              <span className={`module-icon ${module.color}`} aria-hidden="true">{menuItem?.icon}</span>
              <span className="module-copy"><strong>{module.name}</strong><small>{module.description}</small></span>
              <span className="module-arrow" aria-hidden="true">›</span>
            </button>
          );
        })}
      </div>

      <section className="dashboard-panel recent-news-panel">
        <div className="panel-heading">
          <div><h3>Recent News Submissions</h3><p>Latest reporter submissions and editorial status</p></div>
          <button type="button" onClick={() => onNavigate("News Queue")}>View All</button>
        </div>
        <div className="news-table-wrapper">
          <table className="news-table">
            <thead><tr><th>NEWS ARTICLE</th><th>REPORTER</th><th>LOCATION</th><th>STATUS</th></tr></thead>
            <tbody>{submissions.slice(0, 5).map((submission) => (
              <tr key={submission.id}>
                <td><strong>{submission.title}</strong><small>{submission.category}</small></td>
                <td>{submission.reporter}</td>
                <td>{submission.location}</td>
                <td><span className={`status ${submission.status.toLowerCase().replace(/\s+/g, "-")}`}>{submission.status}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      <div className="dashboard-insights-grid">
        <section className="dashboard-panel insight-panel">
          <div className="panel-heading">
            <div><h3>Recently Published</h3><p>Published stories from the news queue</p></div>
            <button type="button" onClick={() => onNavigate("News Queue")}>View All</button>
          </div>
          <ol className="top-news-list">
            {publishedSubmissions.slice(0, 3).map((news, index) => (
              <li key={news.id}>
                <span className="top-news-rank">{index + 1}</span>
                <div><strong>{news.title}</strong><small>{news.location}</small></div>
              </li>
            ))}
            {publishedSubmissions.length === 0 && <li><div><strong>No published stories yet</strong></div></li>}
          </ol>
        </section>

        <section className="dashboard-panel insight-panel">
          <div className="panel-heading">
            <div><h3>Location Coverage</h3><p>Active locations and registered reporters</p></div>
            <button type="button" onClick={() => onNavigate("Location Management")}>Manage</button>
          </div>
          <div className="coverage-table-wrapper">
            <table className="coverage-table">
              <thead><tr><th>LOCATION</th><th>TYPE</th><th>REPORTERS</th><th>COVERAGE</th></tr></thead>
              <tbody>{coverage.slice(0, 5).map((area) => (
                <tr key={area.location}>
                  <td>{area.location}</td>
                  <td>{area.type}</td>
                  <td>{area.reporters}</td>
                  <td><span className={`coverage-status ${area.status === "Covered" ? "covered" : "gap"}`}>{area.status}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="dashboard-panel activity-panel">
        <div className="panel-heading">
          <div><h3>Recent Activity</h3><p>Latest recorded administration actions</p></div>
          <span className="activity-clock" aria-hidden="true">◷</span>
        </div>
        {auditEvents.slice(0, 3).map((event) => (
          <div className="activity-item" key={event.id}>
            <span className="activity-icon blue">▤</span>
            <div><strong>{event.action}</strong><p>{event.module} · {event.actor}</p><small>{event.time}</small></div>
          </div>
        ))}
        {auditEvents.length === 0 && !auditLoading && <p>No recorded activity yet.</p>}
        <div className="platform-activity">
          <strong>↗ &nbsp; Platform Activity</strong>
          <p>Monitor news submissions, reporter registrations and platform activities from your administration panel.</p>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
