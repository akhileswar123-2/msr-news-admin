import "./ModulePlaceholder.css";

function ModulePlaceholder({ title, icon, onBack }) {
  return (
    <div className="module-placeholder">
      <div className="placeholder-icon">{icon}</div>
      <h2>{title}</h2>
      <p>The {title} module is ready for frontend development.</p>
      <button onClick={onBack}>Back to Dashboard</button>
    </div>
  );
}

export default ModulePlaceholder;
