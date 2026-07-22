import React, { useState, useEffect, useCallback } from 'react';
import API from '../api';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaClock, FaStar, FaTimes } from 'react-icons/fa';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const DEPARTMENTS = ['Cardiology','Neurology','Orthopedics','Pediatrics','Gynecology','Dermatology','ENT','Ophthalmology','Psychiatry','General Medicine','Emergency','Radiology','Oncology','Urology'];

const emptyForm = {
  name:'', email:'', phone:'', specialization:'', department:'', qualification:'',
  experience:'', consultationFee:'', status:'active', image:'',
  schedule: DAYS.map(day => ({ day, startTime:'09:00', endTime:'17:00', maxPatients:20, enabled:false }))
};

const avatarGradients = [
  'linear-gradient(135deg,#6366f1,#4f46e5)',
  'linear-gradient(135deg,#06b6d4,#0891b2)',
  'linear-gradient(135deg,#a855f7,#9333ea)',
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#f59e0b,#d97706)',
  'linear-gradient(135deg,#ef4444,#dc2626)',
];

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [viewDoc, setViewDoc] = useState(null);

  const fetchDoctors = useCallback(async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (filterDept) params.department = filterDept;
      if (filterStatus) params.status = filterStatus;
      const { data } = await API.get('/doctors', { params });
      setDoctors(data);
    } catch { toast.error('Failed to fetch doctors'); }
    finally { setLoading(false); }
  }, [search, filterDept, filterStatus]);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModal(true); };
  const openEdit = (doc) => {
    setEditing(doc._id);
    const schedule = DAYS.map(day => {
      const ex = doc.schedule?.find(s => s.day === day);
      return ex ? { ...ex, enabled:true } : { day, startTime:'09:00', endTime:'17:00', maxPatients:20, enabled:false };
    });
    setForm({ ...doc, schedule });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, schedule: form.schedule.filter(s => s.enabled).map(({ enabled, ...s }) => s) };
      if (editing) { await API.put(`/doctors/${editing}`, payload); toast.success('Doctor updated!'); }
      else { await API.post('/doctors', payload); toast.success('Doctor added!'); }
      setModal(false); setLoading(true); fetchDoctors();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving doctor'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;
    try { await API.delete(`/doctors/${id}`); toast.success('Doctor deleted'); setLoading(true); fetchDoctors(); }
    catch { toast.error('Failed to delete'); }
  };

  const toggleDay = (i) => { const s = [...form.schedule]; s[i].enabled = !s[i].enabled; setForm({ ...form, schedule: s }); };
  const updateSchedule = (i, field, val) => { const s = [...form.schedule]; s[i][field] = val; setForm({ ...form, schedule: s }); };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Doctors</h1>
          <p className="page-subtitle">{doctors.length} doctors registered</p>
        </div>
        <button onClick={openAdd} className="btn-primary self-start sm:self-auto">
          <FaPlus className="text-xs" /> Add Doctor
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3">
        <div className="search-bar">
          <FaSearch className="search-icon" />
          <input className="search-input" placeholder="Search doctors..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-full sm:w-48" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className="input w-full sm:w-36" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="on-leave">On Leave</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'rgba(99,102,241,0.3)', borderTopColor: '#6366f1' }} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {doctors.map((doc, idx) => (
            <div key={doc._id} className="card cursor-pointer group"
              style={{ background: 'rgba(255,255,255,0.03)' }}
              onClick={() => setViewDoc(doc)}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-black flex-shrink-0"
                  style={{ background: avatarGradients[idx % avatarGradients.length], boxShadow: '0 4px 15px rgba(99,102,241,0.3)' }}>
                  {doc.name.charAt(0)}
                </div>
                <span className={doc.status === 'active' ? 'badge-active' : doc.status === 'on-leave' ? 'badge-leave' : 'badge-inactive'}>
                  {doc.status}
                </span>
              </div>
              <h3 className="font-bold text-white">Dr. {doc.name}</h3>
              <p className="text-sm font-semibold mt-0.5" style={{ color: '#818cf8' }}>{doc.specialization}</p>
              <p className="text-xs mt-1" style={{ color: '#475569' }}>{doc.department}</p>
              <div className="flex items-center gap-3 mt-3">
                <span className="flex items-center gap-1 text-xs" style={{ color: '#64748b' }}>
                  <FaStar style={{ color: '#f59e0b' }} />{doc.experience} yrs
                </span>
                <span className="flex items-center gap-1 text-xs" style={{ color: '#64748b' }}>
                  <FaClock style={{ color: '#06b6d4' }} />{doc.schedule?.length || 0} days
                </span>
              </div>
              <p className="text-sm font-bold mt-2" style={{ color: '#34d399' }}>₹{doc.consultationFee}</p>
              <div className="flex gap-2 mt-4" onClick={e => e.stopPropagation()}>
                <button onClick={() => openEdit(doc)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200"
                  style={{ background: 'rgba(99,102,241,0.15)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>
                  <FaEdit /> Edit
                </button>
                <button onClick={() => handleDelete(doc._id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200"
                  style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          ))}
          {doctors.length === 0 && (
            <div className="col-span-4 text-center py-20" style={{ color: '#334155' }}>
              <FaSearch className="text-4xl mx-auto mb-3 opacity-30" />
              <p>No doctors found</p>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box w-full max-w-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="text-lg font-bold text-white">{editing ? 'Edit Doctor' : 'Add New Doctor'}</h2>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
                style={{ background: 'rgba(255,255,255,0.06)', color: '#64748b' }}>
                <FaTimes className="text-sm" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[['Full Name','text','name'],['Email','email','email'],['Phone','text','phone'],['Specialization','text','specialization'],['Qualification','text','qualification']].map(([lbl,type,key]) => (
                  <div key={key}>
                    <label className="label">{lbl}</label>
                    <input type={type} className="input" required value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})} />
                  </div>
                ))}
                <div>
                  <label className="label">Department</label>
                  <select className="input" required value={form.department} onChange={e => setForm({...form, department: e.target.value})}>
                    <option value="">Select</option>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Experience (years)</label>
                  <input type="number" className="input" required value={form.experience} onChange={e => setForm({...form, experience: e.target.value})} />
                </div>
                <div>
                  <label className="label">Consultation Fee (₹)</label>
                  <input type="number" className="input" value={form.consultationFee} onChange={e => setForm({...form, consultationFee: e.target.value})} />
                </div>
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
                      style={{ background: s.enabled ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${s.enabled ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.06)'}` }}>
                      <input type="checkbox" checked={s.enabled} onChange={() => toggleDay(i)} className="w-4 h-4 accent-indigo-500" />
                      <span className="w-20 text-sm font-medium text-white">{s.day}</span>
                      {s.enabled && (
                        <>
                          <input type="time" className="input w-28 text-xs" value={s.startTime} onChange={e => updateSchedule(i, 'startTime', e.target.value)} />
                          <span className="text-xs" style={{ color: '#475569' }}>to</span>
                          <input type="time" className="input w-28 text-xs" value={s.endTime} onChange={e => updateSchedule(i, 'endTime', e.target.value)} />
                          <input type="number" className="input w-16 text-xs" placeholder="Max" value={s.maxPatients} onChange={e => updateSchedule(i, 'maxPatients', e.target.value)} />
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1 justify-center">
                  {editing ? 'Update Doctor' : 'Add Doctor'}
                </button>
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewDoc && (
        <div className="modal-overlay" onClick={() => setViewDoc(null)}>
          <div className="modal-box w-full max-w-lg animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="text-lg font-bold text-white">Doctor Details</h2>
              <button onClick={() => setViewDoc(null)} className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.06)', color: '#64748b' }}>
                <FaTimes className="text-sm" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl font-black"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', boxShadow: '0 8px 25px rgba(99,102,241,0.4)' }}>
                  {viewDoc.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">Dr. {viewDoc.name}</h3>
                  <p className="font-semibold" style={{ color: '#818cf8' }}>{viewDoc.specialization}</p>
                  <span className={viewDoc.status === 'active' ? 'badge-active' : viewDoc.status === 'on-leave' ? 'badge-leave' : 'badge-inactive'}>
                    {viewDoc.status}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[['Department', viewDoc.department],['Qualification', viewDoc.qualification],['Experience', `${viewDoc.experience} years`],['Phone', viewDoc.phone],['Email', viewDoc.email],['Fee', `₹${viewDoc.consultationFee}`]].map(([k,v]) => (
                  <div key={k} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <p className="text-xs mb-1" style={{ color: '#475569' }}>{k}</p>
                    <p className="font-semibold text-sm text-white">{v}</p>
                  </div>
                ))}
              </div>
              {viewDoc.schedule?.length > 0 && (
                <div>
                  <p className="font-bold text-white mb-2">Schedule</p>
                  <div className="space-y-2">
                    {viewDoc.schedule.map(s => (
                      <div key={s.day} className="flex items-center justify-between px-4 py-2.5 rounded-xl"
                        style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                        <span className="font-semibold text-sm" style={{ color: '#a5b4fc' }}>{s.day}</span>
                        <span className="text-sm" style={{ color: '#94a3b8' }}>{s.startTime} – {s.endTime}</span>
                        <span className="text-xs" style={{ color: '#64748b' }}>{s.maxPatients} pts</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
