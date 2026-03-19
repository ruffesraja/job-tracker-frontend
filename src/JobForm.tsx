import { useState } from 'react';
import { Job } from './api';

const STATUSES = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'];

const empty: Job = { companyName: '', role: '', status: 'APPLIED', appliedDate: '', jobDescription: '', notes: '' };

export default function JobForm({ initial, onSave, onCancel }: {
  initial: Job | null;
  onSave: (j: Job) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<Job>(initial ?? empty);
  const set = (k: keyof Job, v: string) => setForm({ ...form, [k]: v });

  return (
    <div className="form-overlay">
      <form className="job-form" onSubmit={e => { e.preventDefault(); onSave(form); }}>
        <h2>{initial?.id ? 'Edit Job' : 'Add Job'}</h2>
        <input required placeholder="Company Name" value={form.companyName} onChange={e => set('companyName', e.target.value)} />
        <input required placeholder="Role" value={form.role} onChange={e => set('role', e.target.value)} />
        <select value={form.status} onChange={e => set('status', e.target.value)}>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <input type="date" required value={form.appliedDate} onChange={e => set('appliedDate', e.target.value)} />
        <textarea placeholder="Job Description" rows={3} value={form.jobDescription} onChange={e => set('jobDescription', e.target.value)} />
        <textarea placeholder="Notes" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} />
        <div className="form-actions">
          <button type="submit" className="btn-add">Save</button>
          <button type="button" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
