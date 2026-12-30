import { useEffect, useState } from "react";
import AdminDataStatus from "./AdminDataStatus.jsx";
import { getAnalytics } from "./adminApi.js";
import "./Analytics.css";

function Analytics() {
  const [period, setPeriod] = useState("7 days");
  const [result, setResult] = useState({ period: "", report: null, error: "" });

  useEffect(() => {
    let active = true;
    getAnalytics(period)
      .then((result) => {
        if (active) setResult({ period, report: result, error: "" });
      })
      .catch((requestError) => {
        if (active) setResult({ period, report: null, error: requestError.message });
      });
    return () => {
      active = false;
    };
  }, [period]);

  const loading = result.period !== period;
  const error = loading ? "" : result.error;
  const report = loading ? null : result.report;
  const currentData = report?.activity ?? { labels: [], submissions: [], readers: [] };
  const maxSubmissions = Math.max(0, ...currentData.submissions);
  const maxReaders = Math.max(0, ...currentData.readers);
  const metrics = [
    { label: "Total Users", value: report?.metrics.users ?? 0, note: "saved user records", color: "blue" },
    { label: "Registered Reporters", value: report?.metrics.reporters ?? 0, note: "saved reporter records", color: "green" },
    { label: "Published Stories", value: report?.metrics.published ?? 0, note: "published submissions and articles", color: "purple" },
    { label: "Pending Review", value: report?.metrics.pending ?? 0, note: "submissions awaiting editorial action", color: "orange" },
  ];

  return (
    <div className="analytics-page">
      <div className="analytics-heading">
        <div>
          <div className="analytics-breadcrumb">Administration / Analytics</div>
          <h1>Analytics</h1>
          <p>Track platform activity and audience growth.</p>
        </div>
        <label className="analytics-period">
          <span>Reporting period</span>
          <select value={period} onChange={(event) => setPeriod(event.target.value)}>
            <option>7 days</option><option>30 days</option><option>12 months</option>
          </select>
        </label>
      </div>
      <AdminDataStatus loading={loading} error={error} />

      <div className="analytics-metrics">
        {metrics.map((metric) => (
          <article className={`analytics-metric ${metric.color}`} key={metric.label}>
            <p>{metric.label}</p>
            <div className="analytics-metric-value">
              <h2>{metric.value.toLocaleString()}</h2>
            </div>
            <small>{metric.note}</small>
          </article>
        ))}
      </div>

      <section className="analytics-chart-card">
        <div className="analytics-card-heading">
          <div><h2>News Activity</h2><p>Articles submitted during the selected period</p></div>
          <span className="analytics-chart-legend"><i /> Submissions</span>
        </div>
        <div className="analytics-chart" role="img" aria-label={`News submissions for ${period}`}>
          <div className="analytics-y-labels"><span>{maxSubmissions}</span><span>{Math.round(maxSubmissions * 0.66)}</span><span>{Math.round(maxSubmissions * 0.33)}</span><span>0</span></div>
          <div className="analytics-bars">
            {currentData.labels.map((label, index) => (
              <div className="analytics-bar-group" key={label}>
                <div className="analytics-bar-track">
                  <div className="analytics-bar" style={{ height: `${Math.max(5, maxSubmissions ? currentData.submissions[index] / maxSubmissions * 100 : 0)}%` }} title={`${currentData.submissions[index]} submissions`} />
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="analytics-chart-card audience-card">
        <div className="analytics-card-heading">
          <div><h2>Audience Growth</h2><p>New readers during the selected period</p></div>
          <span className="analytics-chart-legend audience"><i /> New readers</span>
        </div>
        <div className="analytics-chart audience-chart" role="img" aria-label={`Audience growth for ${period}`}>
          <div className="analytics-y-labels"><span>{maxReaders}</span><span>{Math.round(maxReaders * 0.66)}</span><span>{Math.round(maxReaders * 0.33)}</span><span>0</span></div>
          <div className="analytics-bars">
            {currentData.labels.map((label, index) => (
              <div className="analytics-bar-group" key={label}>
                <div className="analytics-bar-track">
                  <div className="analytics-bar readers" style={{ height: `${Math.max(5, maxReaders ? currentData.readers[index] / maxReaders * 100 : 0)}%` }} title={`${currentData.readers[index]} new readers`} />
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <p className="analytics-data-note">Counts reflect records currently saved in the local database.</p>
    </div>
  );
}

export default Analytics;
