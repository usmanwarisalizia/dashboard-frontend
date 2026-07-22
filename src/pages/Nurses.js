import React, { useState, useEffect, useCallback } from 'react';
import API from '../api';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaTimes } from 'react-icons/fa';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const DEPARTMENTS = ['Cardiology','Neurology','Orthopedics','Pediatrics','Gynecology','Dermatology','ENT','Ophthalmology','Psychiatry','General Medicine','Emergency','Radiology','Oncology','Urology'];

const emptyForm = {
  name:'', email:'', phone:'', department:'', qualification:'', experience:'',
  shift:'morning', status:'active', assignedWard:'', salary:'',
  schedule: DAYS.map(day => ({ day, startTime:'08:00', endTime:'16:00', enabled:false }))
};

const shiftStyle = {
  morning: { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
  evening: { bg: 'rgba(249,115,22,0.15)', color: '#fb923c', border: 'rgba(249,115,22,0.3)' },
  night: { bg: 'rgba(99,102,241,0.15)', color: '#a5b4fc', border: 'rgba(99,102,241,0.3)' },
};

const avatarGradients = [
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#06b6d4,#0891b2)',
  'linear-gradient(135deg,#a855f7,#9333ea)',
  'linear-gradient(135deg,#f59e0b,#d97706)',
  'linear-gradient(135deg,#6366f1,#4f46e5)',
  'linear-gradient(135deg,#ef4444,#dc2626)',
];

export default function Nurses() {
  const [nurses, setNurses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterShift, setFilterShift] = useState('');

  const fetchNurses = useCallback(async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (filterDept) params.department = filterDept;
      if (filterShift) params.shift = filterShift;
      const { data } = await API.get('/nurses', { params });
      setNurses(data);
    } catch { toast.error('Failed to fetch nurses'); }
    finally { setLoading(false); }
  }, [search, filterDept, filterShift]);

  useEffect(() => { fetchNurses(); }, [fetchNurses]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModal(true); };
  const openEdit = (n) => {
    setEditing(n._id);
    const schedule = DAYS.map(day => {
      const ex = n.schedule?.find(s => s.day === day);
      return ex ? { ...ex, enabled:true } : { day, startTime:'08:00', endTime:'16:00', enabled:false };
    });
    setForm({ ...n, schedule });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, schedule: form.schedule.filter(s => s.enabled).map(({ enabled, ...s }) => s) };
      if (editing) { await API.put(`/nurses/${editing}`, payload); toast.success('Nurse updated!'); }
      else { await API.post('/nurses', payload); toast.success('Nurse added!'); }
      setModal(false); fetchNurses();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this nurse?')) return;
    try { await API.delete(`/nurses/${id}`); toast.success('Deleted'); fetchNurses(); }
    catch { toast.error('Failed to delete'); }
  };

  const toggleDay = (i) => { const s = [...form.schedule]; s[i].enabled = !s[i].enabled; setForm({ ...form, schedule: s }); };
  const updateSchedule = (i, field, val) => { const s = [...form.schedule]; s[i][field] = val; setForm({ ...form, schedule: s }); };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Nurses</h1>
          <p className="page-subtitle">{nurses.length} nurses registered</p>
        </div>
        <button onClick={openAdd} className="btn-primary self-start sm:self-auto">
          <FaPlus className="text-xs" /> Add Nurse
        </button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="search-bar">
          <FaSearch className="search-icon" />
          <input className="search-input" placeholder="Search nurses..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-full sm:w-48" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className="input w-full sm:w-36" value={filterShift} onChange={e => setFilterShift(e.target.value)}>
          <option value="">All Shifts</option>
          <option value="morning">Morning</option>
          <option value="evening">Evening</option>
          <option value="night">Night</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'rgba(16,185,129,0.3)', borderTopColor: '#10b981' }} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {nurses.map((n, idx) => (
            <div key={n._id} className="card" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-black"
                  style={{ background: avatarGradients[idx % avatarGradients.length], boxShadow: '0 4px 15px rgba(16,185,129,0.3)' }}>
                  {n.name.charAt(0)}
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold"
                  style={{ background: shiftStyle[n.shift]?.bg, color: shiftStyle[n.shift]?.color, border: `1px solid ${shiftStyle[n.shift]?.border}` }}>
                  {n.shift}
                </span>
              </div>
              <h3 className="font-bold text-white">{n.name}</h3>
              <p className="text-sm font-semibold mt-0.5" style={{ color: '#34d399' }}>{n.department}</p>
              <p className="text-xs mt-1" style={{ color: '#475569' }}>{n.qualification} • {n.experience} yrs</p>
              <p className="text-xs mt-1" style={{ color: '#475569' }}>Ward: {n.assignedWard || 'Unassigned'}</p>
              <span className={`mt-2 inline-block ${n.status === 'active' ? 'badge-active' : n.status === 'on-leave' ? 'badge-leave' : 'badge-inactive'}`}>
                {n.status}
              </span>
              <div className="flex gap-2 mt-4">
                <button onClick={() => openEdit(n)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold"
                  style={{ background: 'rgba(99,102,241,0.15)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>
                  <FaEdit /> Edit
                </button>
                <button onClick={() => handleDelete(n._id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold"
                  style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          ))}
          {nurses.length === 0 && (
            <div className="col-span-4 text-center py-20" style={{ color: '#334155' }}>No nurses found</div>
          )}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box w-full max-w-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="text-lg font-bold text-white">{editing ? 'Edit Nurse' : 'Add New Nurse'}</h2>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.06)', color: '#64748b' }}>
                <FaTimes className="text-sm" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="label">Full Name</label><input className="input" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
                <div><label className="label">Email</label><input type="email" className="input" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
                <div><label className="label">Phone</label><input className="input" required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
                <div>
                  <label className="label">Department</label>
                  <select className="input" required value={form.department} onChange={e => setForm({...form, department: e.target.value})}>
                    <option value="">Select</option>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div><label className="label">Qualification</label><input className="input" required value={form.qualification} onChange={e => setForm({...form, qualification: e.target.value})} /></div>
                <div><label className="label">Experience (years)</label><input type="number" className="input" required value={form.experience} onChange={e => setForm({...form, experience: e.target.value})} /></div>
                <div>
                  <label className="label">Shift</label>
                  <select className="input" value={form.shift} onChange={e => setForm({...form, shift: e.target.value})}>
                    <option value="morning">Morning</option>
                    <option value="evening">Evening</option>
                    <option value="night">Night</option>
                  </select>
                </div>
                <div><label className="label">Assigned Ward</label><input className="input" value={form.assignedWard} onChange={e => setForm({...form, assignedWard: e.target.value})} /></div>
                <div><label className="label">Salary (₹)</label><input type="number" className="input" value={form.salary} onChange={e => setForm({...form, salary: e.target.value})} /></div>
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on-leave">On Leave</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label mb-3">Weekly Schedule</label>
                <div className="space-y-2">
                  {form.schedule.map((s, i) => (
                    <div key={s.day} className="flex flex-wrap items-center gap-2 p-3 rounded-xl transition-all"
                      style={{ background: s.enabled ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${s.enabled ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.06)'}` }}>
                      <input type="checkbox" checked={s.enabled} onChange={() => toggleDay(i)} className="w-4 h-4 accent-emerald-500" />
                      <span className="w-20 text-sm font-medium text-white">{s.day}</span>
                      {s.enabled && (
                        <>
                          <input type="time" className="input w-28 text-xs" value={s.startTime} onChange={e => updateSchedule(i, 'startTime', e.target.value)} />
                          <span className="text-xs" style={{ color: '#475569' }}>to</span>
                          <input type="time" className="input w-28 text-xs" value={s.endTime} onChange={e => updateSchedule(i, 'endTime', e.target.value)} />
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1 justify-center">{editing ? 'Update' : 'Add Nurse'}</button>
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
