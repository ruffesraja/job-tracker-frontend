import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Job, getJobs, createJob, updateJob, deleteJob, uploadResume } from './api';
import AuthPage from './AuthPage';
import JobForm from './JobForm';
import Reminders from './Reminders';
import Dashboard from './Dashboard';
import './App.css';

const STATUSES = ['ALL', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'];
const PAGE_SIZE = 8;

function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [editing, setEditing] = useState<Job | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadJobId, setUploadJobId] = useState<number | null>(null);

  const load = () => {
    const params: { status?: string; page?: number; size?: number } = { page, size: PAGE_SIZE };
    if (filter !== 'ALL') params.status = filter;
    getJobs(params).then(r => { setJobs(r.data.content); setTotalPages(r.data.totalPages); }).catch(() => {});
  };

  useEffect(load, [filter, page]);

  const handleSave = async (job: Job) => {
    if (editing?.id) await updateJob(editing.id, job);
    else await createJob(job);
    setShowForm(false); setEditing(null); load();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this job?')) { await deleteJob(id); load(); }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadJobId) return;
    await uploadResume(uploadJobId, file);
    setUploadJobId(null); load();
  };

  const triggerUpload = (id: number) => { setUploadJobId(id); fileRef.current?.click(); };

  const statusColor = (s: string) => {
    const c: Record<string, string> = { APPLIED: '#3b82f6', INTERVIEW: '#f59e0b', OFFER: '#10b981', REJECTED: '#ef4444' };
    return c[s] || '#6b7280';
  };

  return (
    <>
      <div className="page-heading"><h2>Job Applications</h2></div>
      <div className="toolbar">
        <div className="filters">
          {STATUSES.map(s => (
            <button key={s} className={filter === s ? 'active' : ''} onClick={() => { setFilter(s); setPage(0); }}>{s}</button>
          ))}
        </div>
        <button className="btn-add" onClick={() => { setEditing(null); setShowForm(true); }}>+ Add Job</button>
      </div>

      {showForm && <JobForm initial={editing} onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null); }} />}

      <input type="file" accept=".pdf" ref={fileRef} style={{ display: 'none' }} onChange={handleResumeUpload} />

      <div className="job-table-wrap">
        <table className="job-table">
          <thead>
            <tr><th>Company</th><th>Role</th><th>Status</th><th>Applied</th><th>Description</th><th>Resume</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {jobs.map(j => (
              <tr key={j.id}>
                <td>{j.companyName}</td>
                <td>{j.role}</td>
                <td><span className="badge" style={{ background: statusColor(j.status) }}>{j.status}</span></td>
                <td>{j.appliedDate}</td>
                <td className="td-desc">{j.jobDescription ? j.jobDescription.substring(0, 60) + (j.jobDescription.length > 60 ? '...' : '') : '—'}</td>
                <td>
                  {j.resumeUrl
                    ? <a href={j.resumeUrl} target="_blank" rel="noreferrer" className="resume-link">📄 View</a>
                    : <button className="btn-upload" onClick={() => triggerUpload(j.id!)}>Upload</button>}
                </td>
                <td>
                  <button className="btn-edit" onClick={() => { setEditing(j); setShowForm(true); }}>Edit</button>
                  <button className="btn-del" onClick={() => handleDelete(j.id!)}>Delete</button>
                </td>
              </tr>
            ))}
            {jobs.length === 0 && <tr><td colSpan={7} className="empty">No jobs found</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="job-cards">
        {jobs.map(j => (
          <div key={j.id} className="job-card">
            <div className="job-card-header">
              <strong>{j.companyName}</strong>
              <span className="badge" style={{ background: statusColor(j.status) }}>{j.status}</span>
            </div>
            <p className="job-card-role">{j.role}</p>
            <small>{j.appliedDate}</small>
            {j.jobDescription && <p className="job-card-notes">{j.jobDescription.substring(0, 100)}</p>}
            <div className="job-card-actions">
              {j.resumeUrl
                ? <a href={j.resumeUrl} target="_blank" rel="noreferrer" className="btn-upload">📄 View</a>
                : <button className="btn-upload" onClick={() => triggerUpload(j.id!)}>Upload Resume</button>}
              <button className="btn-edit" onClick={() => { setEditing(j); setShowForm(true); }}>Edit</button>
              <button className="btn-del" onClick={() => handleDelete(j.id!)}>Delete</button>
            </div>
          </div>
        ))}
        {jobs.length === 0 && <p className="empty-text">No jobs found</p>}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span>Page {page + 1} of {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </>
  );
}

function RemindersPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  useEffect(() => { getJobs({ size: 100 }).then(r => setJobs(r.data.content)).catch(() => {}); }, []);
  return <Reminders jobs={jobs} />;
}

// ─── Routing wrapper that provides navigate to header via callback ───
function RoutedApp({ user, onLogout }: { user: string; onLogout: () => void }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <div className="container">
      {/* Header rendered as plain HTML — no react-router components */}
      <div className="header">
        <h1>Job Tracker</h1>
        <nav className="header-nav">
          {[
            { path: '/dashboard', label: 'Dashboard' },
            { path: '/jobs', label: 'Jobs' },
            { path: '/reminders', label: 'Reminders' },
          ].map(({ path, label }) => (
            <a key={path}
               className={`header-link ${pathname === path ? 'active' : ''}`}
               onClick={() => navigate(path)}>
              {label}
            </a>
          ))}
        </nav>
        <div className="user-info">
          <span>Hi, {user}</span>
          <button className="btn-logout" onClick={() => { onLogout(); navigate('/login', { replace: true }); }}>Logout</button>
        </div>
      </div>

      <div className="page-content" key={pathname}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/reminders" element={<RemindersPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function LoginPage({ onLogin }: { onLogin: (name: string) => void }) {
  const navigate = useNavigate();
  return <AuthPage onLogin={(name) => { onLogin(name); navigate('/dashboard', { replace: true }); }} />;
}

function App() {
  const [user, setUser] = useState<string | null>(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={setUser} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return <RoutedApp user={user} onLogout={handleLogout} />;
}

export default App;
