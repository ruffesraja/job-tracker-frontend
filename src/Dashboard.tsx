import { useState, useEffect } from 'react';
import { Analytics, getAnalytics } from './api';

const STATUS_COLORS: Record<string, string> = {
  APPLIED: '#3b82f6', INTERVIEW: '#f59e0b', OFFER: '#10b981', REJECTED: '#ef4444',
};

export default function Dashboard() {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => { getAnalytics().then(r => setData(r.data)).catch(() => {}); }, []);

  if (!data) return <p className="empty-text">Loading dashboard...</p>;

  const maxMonthly = Math.max(...Object.values(data.monthlyTrends), 1);

  return (
    <div className="dashboard">
      <div className="page-heading"><h2>Dashboard</h2></div>
      <div className="dash-cards">
        <div className="dash-card total">
          <span className="dash-card-value">{data.totalApplications}</span>
          <span className="dash-card-label">Total Applications</span>
        </div>
        {Object.entries(data.countByStatus).map(([status, count]) => (
          <div className="dash-card" key={status}>
            <span className="dash-card-value" style={{ color: STATUS_COLORS[status] }}>{count}</span>
            <span className="dash-card-label">{status}</span>
          </div>
        ))}
      </div>

      {/* Monthly trends */}
      <div className="dash-section">
        <h3>Monthly Trends</h3>
        {Object.keys(data.monthlyTrends).length === 0 ? (
          <p className="empty-text">No data yet — start adding jobs!</p>
        ) : (
          <div className="dash-bars">
            {Object.entries(data.monthlyTrends).map(([month, count]) => (
              <div className="dash-bar-row" key={month}>
                <span className="dash-bar-label">{month}</span>
                <div className="dash-bar-track">
                  <div className="dash-bar-fill" style={{ width: `${(count / maxMonthly) * 100}%` }} />
                </div>
                <span className="dash-bar-count">{count}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
