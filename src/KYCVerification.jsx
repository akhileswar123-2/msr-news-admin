import { useState } from 'react';
import AdminDataStatus from './AdminDataStatus.jsx';
import useAdminCollection from './useAdminCollection.js';
import './KYCVerification.css';

// KYC VERIFICATION MODULE
export default function KYCVerification() {
  const { items: records, loading, error, update } = useAdminCollection("kyc");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const updateStatus = async (id, status) => {
    try {
      await update(id, { status });
      setSelected(null);
    } catch {
      // The collection error is rendered above the records.
    }
  };

  const filteredRecords = records.filter((record) => {
    const term = search.toLowerCase();
    const matchesSearch =
      record.name.toLowerCase().includes(term) ||
      record.email.toLowerCase().includes(term);
    const matchesFilter = filter === "All" || record.status === filter;
    return matchesSearch && matchesFilter;
  });

  const pending = records.filter((r) => r.status === "Pending").length;
  const verified = records.filter((r) => r.status === "Verified").length;
  const rejected = records.filter((r) => r.status === "Rejected").length;

  return (
    <div className="kyc-content">
      <div className="kyc-heading">
        <div>
          <h2>KYC Verification</h2>
          <p>Review and manage reporter identity verification requests.</p>
        </div>
      </div>
      <AdminDataStatus loading={loading} error={error} />

      <div className="kyc-stats">
        <div className="kyc-stat-card"><span>Pending Requests</span><h2>{pending}</h2></div>
        <div className="kyc-stat-card"><span>Verified Reporters</span><h2>{verified}</h2></div>
        <div className="kyc-stat-card"><span>Rejected Requests</span><h2>{rejected}</h2></div>
      </div>

      <div className="kyc-panel">
        <div className="kyc-toolbar">
          <input type="text" placeholder="Search reporter name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="kyc-table-wrapper">
          <table className="kyc-table">
            <thead><tr><th>Reporter</th><th>Phone</th><th>Document Type</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id}>
                  <td><strong>{record.name}</strong><small>{record.email}</small></td>
                  <td>{record.phone}</td>
                  <td>{record.document}</td>
                  <td><span className={`kyc-status ${record.status.toLowerCase()}`}>{record.status}</span></td>
                  <td><button className="kyc-view-button" onClick={() => setSelected(record)}>View</button></td>
                </tr>
              ))}
              {filteredRecords.length === 0 && <tr><td colSpan="5" className="kyc-empty">No KYC records found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="kyc-modal-overlay">
          <div className="kyc-modal">
            <button className="kyc-close" onClick={() => setSelected(null)}>×</button>
            <h2>Reporter KYC Details</h2>
            <p><strong>Name:</strong> {selected.name}</p>
            <p><strong>Email:</strong> {selected.email}</p>
            <p><strong>Phone:</strong> {selected.phone}</p>
            <p><strong>Document:</strong> {selected.document}</p>
            <p><strong>Document Number:</strong> {selected.documentNumber}</p>
            <p><strong>Status:</strong> {selected.status}</p>

            <div className="kyc-document-preview">
              <span>Document Preview</span>
              <p>Document preview unavailable</p>
              <small>A document preview will appear here after a file is uploaded.</small>
            </div>

            {selected.status === "Pending" && (
              <div className="kyc-modal-actions">
                <button className="kyc-approve" onClick={() => updateStatus(selected.id, "Verified")}>Approve KYC</button>
                <button className="kyc-reject" onClick={() => updateStatus(selected.id, "Rejected")}>Reject KYC</button>
              </div>
            )}
            <button className="kyc-cancel" onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
