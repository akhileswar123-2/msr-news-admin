import "./Dashboard.css";

const newsData = [
  { id: 1, title: "Hyderabad Roads to Get a Major Upgrade", category: "Local", reporter: "Ravi Kumar", time: "10 minutes ago", status: "Pending" },
  { id: 2, title: "Telangana District Development Projects", category: "District", reporter: "Priya Reddy", time: "35 minutes ago", status: "Reviewing" },
  { id: 3, title: "Today's Sports Highlights", category: "Sports", reporter: "Arjun Rao", time: "1 hour ago", status: "Published" },
  { id: 4, title: "Education News Bulletin", category: "Education", reporter: "S. Lakshmi", time: "2 hours ago", status: "Draft" },
];

const stats = [
  { label: "Total Users", value: "2,450", trend: "+12.5%", note: "Compared to last month", icon: "♧", color: "blue" },
  { label: "Total Reporters", value: "128", trend: "+8.2%", note: "Registered reporters", icon: "♙", color: "green" },
  { label: "Pending News", value: "24", trend: "Needs review", note: "Articles awaiting approval", icon: "▤", color: "orange" },
  { label: "Pending KYC", value: "08", trend: "Action required", note: "Reporter verification", icon: "⛨", color: "red" },
];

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

function Dashboard({ onNavigate, menuItems }) {
  return (
    <div className="dashboard-content">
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
          <div><h3>Recent News Submissions</h3><p>Latest articles submitted by reporters</p></div>
          <button onClick={() => onNavigate("News Queue")}>View All</button>
        </div>
        <div className="news-table-wrapper">
          <table className="news-table">
            <thead><tr><th>NEWS ARTICLE</th><th>REPORTER</th><th>TIME</th><th>STATUS</th></tr></thead>
            <tbody>{newsData.map((news) => (
              <tr key={news.id}>
                <td><strong>{news.title}</strong><small>{news.category}</small></td>
                <td>{news.reporter}</td>
                <td>{news.time}</td>
                <td><span className={`status ${news.status.toLowerCase()}`}>{news.status}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>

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
