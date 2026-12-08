import { useState } from "react";
import "./NewsQueue.css";

const submissions = [];

function NewsQueue() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Submissions");

  const filteredSubmissions = submissions.filter((submission) => {
    const searchTerm = search.trim().toLowerCase();
    const matchesSearch =
      submission.title.toLowerCase().includes(searchTerm) ||
      submission.reporter.toLowerCase().includes(searchTerm);
    const matchesStatus =
      statusFilter === "All Submissions" || submission.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const counts = [
    { label: "Pending Approval", value: submissions.filter((item) => item.status === "Pending").length, color: "orange" },
    { label: "Published News", value: submissions.filter((item) => item.status === "Published" && !item.isBreaking).length, color: "green" },
    { label: "Rejected News", value: submissions.filter((item) => item.status === "Rejected").length, color: "red" },
    { label: "Published Breaking News", value: submissions.filter((item) => item.status === "Published" && item.isBreaking).length, color: "blue" },
  ];

  const handleRefresh = () => {
    setSearch("");
    setStatusFilter("All Submissions");
  };

  return (
    <div className="news-queue-page">
      <div className="news-queue-heading">
        <div>
          <div className="news-queue-breadcrumb">Administration / News Queue</div>
          <h1>News Queue</h1>
          <p>Review and manage news submitted by reporters.</p>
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
            <p>These records come directly from the reporter dashboard.</p>
          </div>
          <div className="submissions-controls">
            <label className="submission-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                aria-label="Search news submissions"
                placeholder="Search news..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <span className="submission-filter-icon" aria-hidden="true">▽</span>
            </label>
            <select
              aria-label="Filter submissions by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option>All Submissions</option>
              <option>Pending</option>
              <option>Published</option>
              <option>Rejected</option>
            </select>
            <button type="button" className="submission-refresh" onClick={handleRefresh}>Refresh</button>
          </div>
        </div>

        {filteredSubmissions.length === 0 ? (
          <div className="submissions-empty">
            <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path d="M7 17.5 11.5 8h17L33 17.5v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-13Z" />
              <path d="M7.5 18h8l2.5 4h4l2.5-4h8" />
            </svg>
            <strong>No submissions found</strong>
            <p>Reporter submissions will appear here.</p>
          </div>
        ) : (
          <div className="submissions-table-wrapper">
            <table className="submissions-table">
              <thead>
                <tr><th>NEWS ARTICLE</th><th>REPORTER</th><th>STATUS</th></tr>
              </thead>
              <tbody>
                {filteredSubmissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>{submission.title}</td>
                    <td>{submission.reporter}</td>
                    <td>{submission.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default NewsQueue;
