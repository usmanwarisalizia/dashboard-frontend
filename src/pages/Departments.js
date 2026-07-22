import React, { useState, useEffect } from 'react';
import API from '../api';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaBed, FaTimes } from 'react-icons/fa';

const emptyForm = { name:'', description:'', totalBeds:0, availableBeds:0, status:'active', icon:'fa-hospital', head:'' };

const deptGradients = [
  'linear-gradient(135deg,#6366f1,#4f46e5)',
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#a855f7,#9333ea)',
  'linear-gradient(135deg,#f59e0b,#d97706)',
  'linear-gradient(135deg,#ef4444,#dc2626)',
  'linear-gradient(135deg,#06b6d4,#0891b2)',
  'linear-gradient(135deg,#ec4899,#db2777)',
  'linear-gradient(135deg,#8b5cf6,#7c3aed)',
  'linear-gradient(135deg,#f97316,#ea580c)',
  'linear-gradient(135deg,#14b8a6,#0d9488)',
];

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchAll = async () => {
    try {
      const [deptRes, docRes] = await Promise.all([API.get('/departments'), API.get('/doctors')]);
      setDepartments(deptRes.data); setDoctors(docRes.data);
    } catch { toast.error('Failed to fetch'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []); // eslint-disable-line

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModal(true); };
  const openEdit = (d) => { setEditing(d._id); setForm({ ...d, head: d.head?._id || '' }); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.head) delete payload.head;
      if (editing) { await API.put(`/departments/${editing}`, payload); toast.success('Updated!'); }
      else { await API.post('/departments', payload); toast.success('Department added!'); }
      setModal(false); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    try { await API.delete(`/departments/${id}`); toast.success('Deleted'); fetchAll(); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">{departments.length} departments</p>
        </div>
        <button onClick={openAdd} className="btn-primary self-start sm:self-auto">
          <FaPlus className="text-xs" /> Add Department
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'rgba(99,102,241,0.3)', borderTopColor: '#6366f1' }} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept, idx) => {
            const occupancy = dept.totalBeds > 0 ? Math.round(((dept.totalBeds - dept.availableBeds) / dept.totalBeds) * 100) : 0;
            const gradient = deptGradients[idx % deptGradients.length];
            return (
              <div key={dept._id} className="card" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl flex-shrink-0"
                    style={{ background: gradient, boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
                    <FaBed />
                  </div>
                  <span className={dept.status === 'active' ? 'badge-active' : 'badge-inactive'}>{dept.status}</span>
                </div>

                <h3 className="font-bold text-white text-lg">{dept.name}</h3>
                <p className="text-sm mt-1 line-clamp-2" style={{ color: '#475569' }}>{dept.description || 'No description'}</p>
                {dept.head && (
                  <p className="text-sm mt-2 font-semibold" style={{ color: '#818cf8' }}>Head: Dr. {dept.head.name}</p>
                )}

                {/* Bed Stats */}
                <div className="flex items-center gap-3 mt-4 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex-1 text-center">
                    <p className="text-xs mb-0.5" style={{ color: '#475569' }}>Total</p>
                    <p className="font-black text-white text-lg">{dept.totalBeds}</p>
                  </div>
                  <div className="w-px h-8" style={{ background: 'rgba(255,255,255,0.08)' }} />
                  <div className="flex-1 text-center">
                    <p className="text-xs mb-0.5" style={{ color: '#475569' }}>Available</p>
                    <p className="font-black text-lg" style={{ color: '#34d399' }}>{dept.availableBeds}</p>
                  </div>
                  <div className="w-px h-8" style={{ background: 'rgba(255,255,255,0.08)' }} />
                  <div className="flex-1 text-center">
                    <p className="text-xs mb-0.5" style={{ color: '#475569' }}>Occupied</p>
                    <p className="font-black text-lg" style={{ color: '#f87171' }}>{dept.totalBeds - dept.availableBeds}</p>
                  </div>
                </div>

                {/* Occupancy Bar */}
                {dept.totalBeds > 0 && (
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1.5" style={{ color: '#475569' }}>
                      <span>Bed Occupancy</span>
                      <span style={{ color: occupancy > 80 ? '#f87171' : occupancy > 50 ? '#fbbf24' : '#34d399' }}>{occupancy}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <div className="h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${occupancy}%`,
                          background: occupancy > 80 ? 'linear-gradient(90deg,#ef4444,#dc2626)' :
                            occupancy > 50 ? 'linear-gradient(90deg,#f59e0b,#d97706)' :
                            'linear-gradient(90deg,#10b981,#059669)',
                          boxShadow: `0 0 8px ${occupancy > 80 ? 'rgba(239,68,68,0.5)' : occupancy > 50 ? 'rgba(245,158,11,0.5)' : 'rgba(16,185,129,0.5)'}`,
                        }} />
                    </div>
                  </div>
                )}

                <div className="flex gap-2 mt-4">
                  <button onClick={() => openEdit(dept)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold"
                    style={{ background: 'rgba(99,102,241,0.15)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>
                    <FaEdit /> Edit
                  </button>
                  <button onClick={() => handleDelete(dept._id)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold"
                    style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            );
          })}
          {departments.length === 0 && (
            <div className="col-span-3 text-center py-20" style={{ color: '#334155' }}>No departments found</div>
          )}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box w-full max-w-lg animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="text-lg font-bold text-white">{editing ? 'Edit Department' : 'Add Department'}</h2>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.06)', color: '#64748b' }}>
                <FaTimes className="text-sm" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="label">Department Name</label><input className="input" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
              <div><label className="label">Description</label><textarea className="input" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Total Beds</label><input type="number" className="input" value={form.totalBeds} onChange={e => setForm({...form, totalBeds: e.target.value})} /></div>
                <div><label className="label">Available Beds</label><input type="number" className="input" value={form.availableBeds} onChange={e => setForm({...form, availableBeds: e.target.value})} /></div>
              </div>
              <div>
                <label className="label">Department Head</label>
                <select className="input" value={form.head} onChange={e => setForm({...form, head: e.target.value})}>
                  <option value="">None</option>
                  {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.name} - {d.specialization}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1 justify-center">{editing ? 'Update' : 'Add Department'}</button>
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
