 
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Analytics from "./Analytics.jsx";
import AuditLog from "./AuditLog.jsx";
import BreakingNews from "./BreakingNews.jsx";
import CategoryManagement from "./CategoryManagement.jsx";
import Dashboard from "./Dashboard.jsx";
import EditorWorkspace from "./EditorWorkspace.jsx";
import KYCVerification from "./KYCVerification.jsx";
import LoginPage from "./LoginPage.jsx";
import LocationManagement from "./LocationManagement.jsx";
import ModulePlaceholder from "./ModulePlaceholder.jsx";
import NewsQueue from "./NewsQueue.jsx";
import Notifications from "./Notifications.jsx";
import ReporterManagement from "./ReporterManagement.jsx";
import Settings from "./Settings.jsx";
import UserManagement from "./UserManagement.jsx";
import { initialSubmissions } from "./adminData.js";
import "./App.css";

// SIDEBAR MENU
const menuItems = [
  { name: "Dashboard", icon: "▦", color: "blue" },
  { name: "User Management", icon: "👥", color: "green" },
  { name: "Reporter Management", icon: "📰", color: "purple" },
  { name: "KYC Verification", icon: "🛡️", color: "orange" },
  { name: "News Queue", icon: "📋", color: "blue" },
  { name: "Editor Workspace", icon: "📝", color: "purple" },
  { name: "Breaking News", icon: "⚡", color: "red" },
  { name: "Categories", icon: "📁", color: "green" },
  { name: "Location Management", icon: "📍", color: "orange" },
  { name: "Notifications", icon: "🔔", color: "purple" },
  { name: "Analytics", icon: "📊", color: "green" },
  { name: "Audit Log", icon: "📜", color: "gray" },
  { name: "Settings", icon: "⚙️", color: "blue" },
];

const menuRoutes = {
  Dashboard: "/admin/dashboard",
  "User Management": "/admin/users",
  "Reporter Management": "/admin/reporters",
  "KYC Verification": "/admin/kyc",
  "News Queue": "/admin/news-queue",
  "Editor Workspace": "/admin/editor-workspace",
  "Breaking News": "/admin/breaking-news",
  Categories: "/admin/categories",
  "Location Management": "/admin/location-management",
  Notifications: "/admin/notifications",
  Analytics: "/admin/analytics",
  "Audit Log": "/admin/audit-log",
  Settings: "/admin/settings",
};

const getMenuRoute = (name) =>
  menuRoutes[name] ?? `/admin/${name.toLowerCase().replace(/\s+/g, "-")}`;

// MAIN APPLICATION
function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const currentPath = location.pathname.replace(/\/+$/, "") || "/";
  const activeMenu = menuItems.find((item) => getMenuRoute(item.name) === currentPath)?.name ?? "Dashboard";
  const navigateToMenu = (name) => navigate(getMenuRoute(name));
  const updateSubmission = (id, updates) => {
    setSubmissions((current) =>
      current.map((submission) =>
        submission.id === id ? { ...submission, ...updates } : submission
      )
    );
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
    if (currentPath === "/" || currentPath === "/admin-login") {
      navigate(getMenuRoute("Dashboard"), { replace: true });
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    navigate("/admin-login", { replace: true });
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-logo sidebar-logo">▤</div>
          <div><h2>MSR NEWS</h2><span>ADMINISTRATION</span></div>
        </div>
        <div className="sidebar-section-title">MAIN MENU</div>
        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <button key={item.name} className={`menu-item ${activeMenu === item.name ? "active" : ""}`} onClick={() => navigateToMenu(item.name)}>
              <span className={`menu-icon ${item.color}`}>{item.icon}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="admin-user">
            <div className="admin-avatar">A</div>
            <div><strong>Administrator</strong><span>Super Admin</span></div>
          </div>
          <button className="logout-button" onClick={handleLogout}><span aria-hidden="true">↪</span> Logout</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="header-title">
            <p>MSR NEWS / ADMINISTRATION</p>
            <h2>Admin Control Panel</h2>
          </div>
        </header>

        {activeMenu === "Dashboard" ? (
          <Dashboard onNavigate={navigateToMenu} menuItems={menuItems} submissions={submissions} />
        ) : activeMenu === "User Management" ? (
          <UserManagement />
        ) : activeMenu === "Reporter Management" ? (
          <ReporterManagement />
        ) : activeMenu === "KYC Verification" ? (
          <KYCVerification />
        ) : activeMenu === "News Queue" ? (
          <NewsQueue submissions={submissions} onUpdateSubmission={updateSubmission} />
        ) : activeMenu === "Editor Workspace" ? (
          <EditorWorkspace />
        ) : activeMenu === "Breaking News" ? (
          <BreakingNews />
        ) : activeMenu === "Categories" ? (
          <CategoryManagement />
        ) : activeMenu === "Location Management" ? (
          <LocationManagement />
        ) : activeMenu === "Notifications" ? (
          <Notifications />
        ) : activeMenu === "Analytics" ? (
          <Analytics />
        ) : activeMenu === "Audit Log" ? (
          <AuditLog />
        ) : activeMenu === "Settings" ? (
          <Settings />
        ) : (
          <ModulePlaceholder
            title={activeMenu}
            icon={menuItems.find((item) => item.name === activeMenu)?.icon}
            onBack={() => navigateToMenu("Dashboard")}
          />
        )}
      </main>
    </div>
  );
}

export default App;
