import { useState, useEffect } from 'react';
import { Reminder, Job, getReminders, createReminder, sendTestReminder } from './api';

export default function Reminders({ jobs }: { jobs: Job[] }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [jobId, setJobId] = useState('');
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const [testStatus, setTestStatus] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const load = () => {
    const params: { notified?: string; page: number; size: number } = { page, size: 9 };
    if (filter === 'pending') params.notified = 'false';
    if (filter === 'notified') params.notified = 'true';
    getReminders(params).then(r => {
      setReminders(r.data.content);
      setTotalPages(r.data.totalPages);
    }).catch(() => {});
  };

  useEffect(load, [page, filter]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await createReminder({ jobId: Number(jobId), reminderDate: date, message });
    setShowForm(false);
    setJobId(''); setDate(''); setMessage('');
    load();
  };

  const handleTestEmail = async () => {
    setTestStatus('Sending...');
    try {
      await sendTestReminder();
      setTestStatus('✓ Test email sent!');
    } catch {
      setTestStatus('✗ Failed to send');
    }
    setTimeout(() => setTestStatus(''), 3000);
  };

  return (
    <div className="reminders-section">
      <div className="reminders-header">
        <h2>Reminders</h2>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <select className="filter-select" value={filter} onChange={e => { setFilter(e.target.value); setPage(0); }}>
            <option value="">All</option>
            <option value="pending">⏳ Pending</option>
            <option value="notified">✓ Notified</option>
          </select>
          <button className="btn-test" onClick={handleTestEmail}>✉ Send Sample Reminder</button>
          {testStatus && <span className="test-status">{testStatus}</span>}
          <button className="btn-add btn-sm" onClick={() => setShowForm(!showForm)}>+ Add Reminder</button>
        </div>
      </div>

      {showForm && (
        <form className="reminder-form" onSubmit={handleAdd}>
          <select required value={jobId} onChange={e => setJobId(e.target.value)}>
            <option value="">Select a job...</option>
            {jobs.map(j => (
              <option key={j.id} value={j.id}>{j.companyName} — {j.role}</option>
            ))}
          </select>
          <input type="date" required value={date} onChange={e => setDate(e.target.value)} />
          <input placeholder="Reminder message" required value={message} onChange={e => setMessage(e.target.value)} />
          <button type="submit" className="btn-add btn-sm">Save</button>
        </form>
      )}

      {reminders.length === 0 ? (
        <p className="empty-text">No reminders found</p>
      ) : (
        <div className="reminder-list">
          {reminders.map(r => (
            <div key={r.id} className={`reminder-card ${r.notified ? 'notified' : ''}`}>
              <div className="reminder-top">
                <strong>{r.companyName}</strong>
                <span className={`reminder-badge ${r.notified ? 'done' : 'pending'}`}>
                  {r.notified ? '✓ Notified' : '⏳ Pending'}
                </span>
              </div>
              <p>{r.message}</p>
              <small>{r.reminderDate}</small>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span>Page {page + 1} of {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
