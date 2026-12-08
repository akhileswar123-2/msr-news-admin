import { useState } from "react";
import "./Analytics.css";

const activityData = {
  "7 days": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    submissions: [12, 18, 14, 23, 19, 28, 22],
    readers: [34, 41, 38, 55, 49, 64, 59],
  },
  "30 days": {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    submissions: [62, 78, 71, 94],
    readers: [190, 224, 216, 278],
  },
  "12 months": {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    submissions: [56, 61, 67, 63, 74, 81, 77, 89, 84, 96, 102, 110],
    readers: [175, 188, 201, 196, 220, 236, 229, 248, 241, 267, 281, 302],
  },
};

const metrics = [
  { label: "Total Users", value: "2,450", change: "+12.5%", note: "vs previous period", color: "blue" },
  { label: "Registered Reporters", value: "128", change: "+8.2%", note: "vs previous period", color: "green" },
  { label: "Published Stories", value: "1,284", change: "+6.4%", note: "vs previous period", color: "purple" },
  { label: "Pending Review", value: "24", change: "Needs attention", note: "articles awaiting review", color: "orange" },
];

function Analytics() {
  const [period, setPeriod] = useState("7 days");
  const currentData = activityData[period];
  const maxSubmissions = Math.max(...currentData.submissions);
  const maxReaders = Math.max(...currentData.readers);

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

      <div className="analytics-metrics">
        {metrics.map((metric) => (
          <article className={`analytics-metric ${metric.color}`} key={metric.label}>
            <p>{metric.label}</p>
            <div className="analytics-metric-value">
              <h2>{metric.value}</h2><span>{metric.change}</span>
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
                  <div className="analytics-bar" style={{ height: `${Math.max(5, currentData.submissions[index] / maxSubmissions * 100)}%` }} title={`${currentData.submissions[index]} submissions`} />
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
                  <div className="analytics-bar readers" style={{ height: `${Math.max(5, currentData.readers[index] / maxReaders * 100)}%` }} title={`${currentData.readers[index]} new readers`} />
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <p className="analytics-data-note">Figures shown are local preview values. Connect your platform analytics source to display live data.</p>
    </div>
  );
}

export default Analytics;
