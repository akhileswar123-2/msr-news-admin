import "./Dashboard.css";
import { dashboardCoverage, dashboardTopNews, initialKYCRecords, initialUsers } from "./adminData.js";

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

function Dashboard({ onNavigate, menuItems, submissions }) {
  const pendingStatuses = ["Submitted", "Under Review", "Requires Correction", "Approved"];
  const stats = [
    {
      label: "Today's Submissions",
      value: submissions.filter((submission) => submission.submittedAt.startsWith("Today")).length,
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
      value: initialUsers.filter((user) => user.status === "Active").length,
      note: "Registered reader accounts",
      icon: "♙",
      color: "green",
    },
    {
      label: "Pending KYC",
      value: initialKYCRecords.filter((record) => record.status === "Pending").length,
      note: "Reporter verification requests",
      icon: "⛨",
      color: "red",
    },
  ];

  return (
    <div className="dashboard-content">
      <div className="dashboard-demo-notice" role="status">
        Demo data only. Dashboard values reset when the page is refreshed.
      </div>
      <div className="dashboard-welcome">
        <div className="welcome-copy">
          <span className="welcome-badge">ADMIN DASHBOARD</span>
          <h1>Welcome back, Administrator!</h1>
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
            <div><h3>Top News</h3><p>Most-read stories in the demo dataset</p></div>
            <span className="insight-period">Today</span>
          </div>
          <ol className="top-news-list">
            {dashboardTopNews.map((news, index) => (
              <li key={news.id}>
                <span className="top-news-rank">{index + 1}</span>
                <div><strong>{news.title}</strong><small>{news.location}</small></div>
                <span className="top-news-views">{news.views.toLocaleString()} views</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="dashboard-panel insight-panel">
          <div className="panel-heading">
            <div><h3>Mandal Coverage</h3><p>Reporter coverage and gaps to address</p></div>
            <button type="button" onClick={() => onNavigate("Location Management")}>Manage</button>
          </div>
          <div className="coverage-table-wrapper">
            <table className="coverage-table">
              <thead><tr><th>MANDAL</th><th>DISTRICT</th><th>REPORTERS</th><th>COVERAGE</th></tr></thead>
              <tbody>{dashboardCoverage.map((area) => (
                <tr key={area.mandal}>
                  <td>{area.mandal}</td>
                  <td>{area.district}</td>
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
          <div><h3>Recent Activity</h3><p>Latest updates across the platform</p></div>
          <span className="activity-clock" aria-hidden="true">◷</span>
        </div>
        <div className="activity-item">
          <span className="activity-icon blue">♙</span>
          <div><strong>New reporter registration</strong><p>A new reporter submitted an application.</p><small>5 minutes ago</small></div>
        </div>
        <div className="activity-item">
          <span className="activity-icon red">▤</span>
          <div><strong>News article submitted</strong><p>A new article entered the news queue.</p><small>20 minutes ago</small></div>
        </div>
        <div className="activity-item">
          <span className="activity-icon orange">⛨</span>
          <div><strong>KYC verification pending</strong><p>A reporter uploaded identity documents.</p><small>45 minutes ago</small></div>
        </div>
        <div className="platform-activity">
          <strong>↗ &nbsp; Platform Activity</strong>
          <p>Monitor news submissions, reporter registrations and platform activities from your administration panel.</p>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
