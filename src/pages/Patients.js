import React, { useState, useEffect, useCallback } from 'react';
import API from '../api';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaTint, FaTimes } from 'react-icons/fa';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const emptyForm = { name:'', email:'', phone:'', age:'', gender:'male', bloodGroup:'', address:'', emergencyContact:'', status:'active', ward:'', assignedDoctor:'' };

const statusBadge = { active:'badge-active', admitted:'badge-admitted', discharged:'badge-inactive', critical:'badge-critical' };

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [viewPatient, setViewPatient] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (filterStatus) params.status = filterStatus;
      const [pRes, dRes] = await Promise.all([API.get('/patients', { params }), API.get('/doctors')]);
      setPatients(pRes.data); setDoctors(dRes.data);
    } catch { toast.error('Failed to fetch'); }
    finally { setLoading(false); }
  }, [search, filterStatus]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModal(true); };
  const openEdit = (p) => { setEditing(p._id); setForm({ ...p, assignedDoctor: p.assignedDoctor?._id || '' }); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.assignedDoctor) delete payload.assignedDoctor;
      if (editing) { await API.put(`/patients/${editing}`, payload); toast.success('Patient updated!'); }
      else { await API.post('/patients', payload); toast.success('Patient added!'); }
      setModal(false); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient?')) return;
    try { await API.delete(`/patients/${id}`); toast.success('Deleted'); fetchAll(); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Patients</h1>
          <p className="page-subtitle">{patients.length} patients registered</p>
        </div>
        <button onClick={openAdd} className="btn-primary self-start sm:self-auto">
          <FaPlus className="text-xs" /> Add Patient
        </button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="search-bar">
          <FaSearch className="search-icon" />
          <input className="search-input" placeholder="Search by name, email, phone..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-full sm:w-40" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="admitted">Admitted</option>
          <option value="discharged">Discharged</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'rgba(99,102,241,0.3)', borderTopColor: '#6366f1' }} />
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Patient','Age / Gender','Blood','Contact','Doctor','Status','Actions'].map(h => (
                    <th key={h} className="table-th">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {patients.map(p => (
                  <tr key={p._id} className="table-row cursor-pointer" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                    onClick={() => setViewPatient(p)}>
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, #a855f7, #7c3aed)' }}>
                          {p.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{p.name}</p>
                          <p className="text-xs" style={{ color: '#475569' }}>{p.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-td">{p.age} yrs / <span className="capitalize">{p.gender}</span></td>
                    <td className="table-td">
                      {p.bloodGroup && (
                        <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold w-fit"
                          style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
                          <FaTint className="text-xs" />{p.bloodGroup}
                        </span>
                      )}
                    </td>
                    <td className="table-td">{p.phone}</td>
                    <td className="table-td">
                      {p.assignedDoctor
                        ? <span style={{ color: '#818cf8' }}>Dr. {p.assignedDoctor.name}</span>
                        : <span style={{ color: '#334155' }}>—</span>}
                    </td>
                    <td className="table-td">
                      <span className={statusBadge[p.status] || 'badge-inactive'}>{p.status}</span>
                    </td>
                    <td className="table-td" onClick={e => e.stopPropagation()}>
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(p)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                          style={{ background: 'rgba(99,102,241,0.15)', color: '#a5b4fc' }}>
                          <FaEdit className="text-xs" />
                        </button>
                        <button onClick={() => handleDelete(p._id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                          style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}>
                          <FaTrash className="text-xs" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {patients.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-16" style={{ color: '#334155' }}>No patients found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box w-full max-w-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="text-lg font-bold text-white">{editing ? 'Edit Patient' : 'Add New Patient'}</h2>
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
                <div><label className="label">Age</label><input type="number" className="input" required value={form.age} onChange={e => setForm({...form, age: e.target.value})} /></div>
                <div>
                  <label className="label">Gender</label>
                  <select className="input" value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="label">Blood Group</label>
                  <select className="input" value={form.bloodGroup} onChange={e => setForm({...form, bloodGroup: e.target.value})}>
                    <option value="">Select</option>
                    {BLOOD_GROUPS.map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                    <option value="active">Active</option>
                    <option value="admitted">Admitted</option>
                    <option value="discharged">Discharged</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="label">Assigned Doctor</label>
                  <select className="input" value={form.assignedDoctor} onChange={e => setForm({...form, assignedDoctor: e.target.value})}>
                    <option value="">None</option>
                    {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.name} ({d.specialization})</option>)}
                  </select>
                </div>
                <div><label className="label">Ward</label><input className="input" value={form.ward} onChange={e => setForm({...form, ward: e.target.value})} /></div>
                <div><label className="label">Emergency Contact</label><input className="input" value={form.emergencyContact} onChange={e => setForm({...form, emergencyContact: e.target.value})} /></div>
              </div>
              <div><label className="label">Address</label><textarea className="input" rows={2} value={form.address} onChange={e => setForm({...form, address: e.target.value})} /></div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1 justify-center">{editing ? 'Update' : 'Add Patient'}</button>
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewPatient && (
        <div className="modal-overlay" onClick={() => setViewPatient(null)}>
          <div className="modal-box w-full max-w-lg animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="text-lg font-bold text-white">Patient Details</h2>
              <button onClick={() => setViewPatient(null)} className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.06)', color: '#64748b' }}>
                <FaTimes className="text-sm" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl font-black"
                  style={{ background: 'linear-gradient(135deg, #a855f7, #7c3aed)', boxShadow: '0 8px 25px rgba(168,85,247,0.4)' }}>
                  {viewPatient.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">{viewPatient.name}</h3>
                  <p style={{ color: '#94a3b8' }}>{viewPatient.age} yrs • {viewPatient.gender}</p>
                  <span className={statusBadge[viewPatient.status] || 'badge-inactive'}>{viewPatient.status}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[['Phone', viewPatient.phone],['Email', viewPatient.email],['Blood Group', viewPatient.bloodGroup || '—'],['Ward', viewPatient.ward || '—'],['Emergency', viewPatient.emergencyContact || '—'],['Doctor', viewPatient.assignedDoctor ? `Dr. ${viewPatient.assignedDoctor.name}` : '—']].map(([k,v]) => (
                  <div key={k} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <p className="text-xs mb-1" style={{ color: '#475569' }}>{k}</p>
                    <p className="font-semibold text-sm text-white">{v}</p>
                  </div>
                ))}
              </div>
              {viewPatient.address && (
                <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-xs mb-1" style={{ color: '#475569' }}>Address</p>
                  <p className="font-semibold text-sm text-white">{viewPatient.address}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
