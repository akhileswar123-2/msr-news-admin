import { useState } from "react";
import "./NewsQueue.css";

const statuses = [
  "Submitted",
  "Under Review",
  "Requires Correction",
  "Approved",
  "Published",
  "Rejected",
];

const editors = ["Unassigned", "Lakshmi", "Arjun"];

function NewsQueue({ submissions, onUpdateSubmission }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Submissions");
  const [reasonRequest, setReasonRequest] = useState(null);
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState("");

  const updateSubmission = (submission, updates, historyEntry) =>
    onUpdateSubmission(submission.id, {
      ...updates,
      history: historyEntry
        ? [...submission.history, historyEntry]
        : submission.history,
    });

  const moveToStatus = async (submission, status) => {
    try {
      await updateSubmission(submission, { status }, `${status} by Admin Editor`);
      setNotice(`${submission.title} moved to ${status}.`);
    } catch (error) {
      setNotice(error.message);
    }
  };

  const filteredSubmissions = submissions.filter((submission) => {
    const searchTerm = search.trim().toLowerCase();
    const matchesSearch = [
      submission.title,
      submission.reporter,
      submission.category,
      submission.location,
    ].some((value) => value.toLowerCase().includes(searchTerm));
    const matchesStatus =
      statusFilter === "All Submissions" || submission.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const counts = [
    { label: "Submitted", value: submissions.filter((item) => item.status === "Submitted").length, color: "orange" },
    { label: "Under Review", value: submissions.filter((item) => item.status === "Under Review").length, color: "blue" },
    { label: "Requires Correction", value: submissions.filter((item) => item.status === "Requires Correction").length, color: "red" },
    { label: "Approved to Publish", value: submissions.filter((item) => item.status === "Approved").length, color: "green" },
  ];

  const handleRefresh = () => {
    setSearch("");
    setStatusFilter("All Submissions");
    setNotice("");
  };

  const requestReason = (submission, status) => {
    setReasonRequest({ submission, status });
    setReason("");
  };

  const submitReason = async (event) => {
    event.preventDefault();
    const trimmedReason = reason.trim();
    if (!trimmedReason || !reasonRequest) return;

    try {
      await updateSubmission(
        reasonRequest.submission,
        { status: reasonRequest.status, reason: trimmedReason },
        `${reasonRequest.status} by Admin Editor: ${trimmedReason}`
      );
      setNotice(`${reasonRequest.submission.title} moved to ${reasonRequest.status}.`);
    } catch (error) {
      setNotice(error.message);
      return;
    }
    setReasonRequest(null);
    setReason("");
  };

  const renderActions = (submission) => {
    if (submission.status === "Submitted") {
      return (
        <button type="button" className="queue-action primary" onClick={() => moveToStatus(submission, "Under Review")}>
          Start review
        </button>
      );
    }

    if (submission.status === "Under Review") {
      return (
        <div className="queue-actions">
          {submission.requiresSeniorApproval && !submission.seniorApproved && (
            <button
              type="button"
              className="queue-action secondary"
              onClick={async () => {
                try {
                  await updateSubmission(submission, { seniorApproved: true }, "Senior review completed");
                  setNotice("Senior review recorded.");
                } catch (error) {
                  setNotice(error.message);
                }
              }}
            >
              Mark senior review complete
            </button>
          )}
          <button type="button" className="queue-action secondary" onClick={() => requestReason(submission, "Requires Correction")}>
            Request correction
          </button>
          <button
            type="button"
            className="queue-action primary"
            disabled={submission.requiresSeniorApproval && !submission.seniorApproved}
            title={submission.requiresSeniorApproval && !submission.seniorApproved ? "Complete senior review first" : undefined}
            onClick={() => moveToStatus(submission, "Approved")}
          >
            Approve
          </button>
          <button type="button" className="queue-action danger" onClick={() => requestReason(submission, "Rejected")}>
            Reject
          </button>
        </div>
      );
    }

    if (submission.status === "Requires Correction") {
      return (
        <button type="button" className="queue-action primary" onClick={() => moveToStatus(submission, "Under Review")}>
          Mark resubmitted
        </button>
      );
    }

    if (submission.status === "Approved") {
      return (
        <button type="button" className="queue-action primary" onClick={() => moveToStatus(submission, "Published")}>
          Publish
        </button>
      );
    }

    return <span className="queue-final-state">No further actions</span>;
  };

  return (
    <div className="news-queue-page">
      <div className="news-queue-heading">
        <div>
          <div className="news-queue-breadcrumb">Administration / News Queue</div>
          <h1>Editorial Review Queue</h1>
          <p>Process submissions in the admin workflow. Public-site publishing is not configured.</p>
        </div>
      </div>

      <div className="news-queue-stats">
        {counts.map((count) => (
          <article className={`news-queue-stat ${count.color}`} key={count.label}>
            <p>{count.label}</p>
            <h2>{count.value}</h2>
          </article>
        ))}
      </div>

      <section className="reporter-submissions">
        <div className="submissions-toolbar">
          <div className="submissions-heading">
            <h2>Reporter Submissions</h2>
            <p>Review saved submissions and update their editorial status.</p>
          </div>
          <div className="submissions-controls">
            <label className="submission-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                aria-label="Search news submissions"
                placeholder="Search title, reporter, or location"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <select
              aria-label="Filter submissions by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option>All Submissions</option>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
            <button type="button" className="submission-refresh" onClick={handleRefresh}>Reset filters</button>
          </div>
        </div>

        {notice && <p className="queue-notice" role="status">{notice}</p>}

        {filteredSubmissions.length === 0 ? (
          <div className="submissions-empty">
            <strong>No submissions found</strong>
            <p>Try changing the search text or status filter.</p>
          </div>
        ) : (
          <div className="submissions-table-wrapper">
            <table className="submissions-table">
              <thead>
                <tr>
                  <th>ARTICLE</th>
                  <th>REPORTER / LOCATION</th>
                  <th>STATUS</th>
                  <th>ASSIGNED EDITOR</th>
                  <th>WORKFLOW ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.map((submission) => (
                  <tr key={submission.id}>
                    <td className="queue-article">
                      <strong>{submission.title}</strong>
                      <small>{submission.category} · {submission.submittedAt}</small>
                      {submission.reason && <small className="queue-reason">Latest note: {submission.reason}</small>}
                      <details className="queue-history">
                        <summary>History ({submission.history.length})</summary>
                        <ul>{submission.history.map((entry, index) => <li key={`${submission.id}-${index}`}>{entry}</li>)}</ul>
                      </details>
                    </td>
                    <td>{submission.reporter}<small className="queue-location">{submission.location}</small></td>
                    <td><span className={`queue-status ${submission.status.toLowerCase().replace(/\s+/g, "-")}`}>{submission.status}</span></td>
                    <td>
                      <label className="visually-hidden" htmlFor={`editor-${submission.id}`}>Assign editor for {submission.title}</label>
                      <select
                        id={`editor-${submission.id}`}
                        className="queue-editor-select"
                        value={submission.assignedEditor}
                        onChange={(event) => {
                          const assignedEditor = event.target.value;
                          updateSubmission(submission, { assignedEditor }, `Assigned to ${assignedEditor}`)
                            .then(() => setNotice(`${submission.title} assigned to ${assignedEditor}.`))
                            .catch((error) => setNotice(error.message));
                        }}
                      >
                        {editors.map((editor) => <option key={editor}>{editor}</option>)}
                      </select>
                    </td>
                    <td>{renderActions(submission)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {reasonRequest && (
        <div className="queue-modal-overlay">
          <section className="queue-reason-modal" role="dialog" aria-modal="true" aria-labelledby="queue-reason-title">
            <h2 id="queue-reason-title">{reasonRequest.status === "Rejected" ? "Reject submission" : "Request correction"}</h2>
            <p>{reasonRequest.submission.title}</p>
            <form onSubmit={submitReason}>
              <label htmlFor="queue-reason">Reason (required)</label>
              <textarea id="queue-reason" rows="4" value={reason} onChange={(event) => setReason(event.target.value)} required />
              <div className="queue-reason-actions">
                <button type="button" className="queue-action secondary" onClick={() => setReasonRequest(null)}>Cancel</button>
                <button type="submit" className="queue-action danger" disabled={!reason.trim()}>
                  Confirm {reasonRequest.status === "Rejected" ? "rejection" : "correction request"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default NewsQueue;
