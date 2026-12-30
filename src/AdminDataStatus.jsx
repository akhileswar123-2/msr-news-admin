import "./AdminDataStatus.css";

export default function AdminDataStatus({ loading, error }) {
  if (error) {
    return <p className="admin-data-error" role="alert">{error}</p>;
  }
  if (loading) {
    return <p className="admin-data-loading" role="status">Loading saved records...</p>;
  }
  return null;
}
