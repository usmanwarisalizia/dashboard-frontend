import React, { useState, useEffect, useCallback } from 'react';
import API from '../api';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaCalendarAlt, FaTimes } from 'react-icons/fa';

const emptyForm = { patient:'', doctor:'', date:'', timeSlot:'', type:'consultation', status:'scheduled', symptoms:'', diagnosis:'', prescription:'', notes:'', fee:'', paymentStatus:'pending' };
const TIME_SLOTS = ['08:00 AM','08:30 AM','09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','12:30 PM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','04:30 PM','05:00 PM'];

const statusStyle = {
  scheduled: { bg: 'rgba(99,102,241,0.15)', color: '#a5b4fc', border: 'rgba(99,102,241,0.3)' },
  completed: { bg: 'rgba(16,185,129,0.15)', color: '#34d399', border: 'rgba(16,185,129,0.3)' },
  cancelled: { bg: 'rgba(239,68,68,0.15)', color: '#f87171', border: 'rgba(239,68,68,0.3)' },
  'no-show': { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8', border: 'rgba(100,116,139,0.3)' },
};
const typeStyle = {
  consultation: { bg: 'rgba(168,85,247,0.15)', color: '#c084fc' },
  'follow-up': { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24' },
  emergency: { bg: 'rgba(239,68,68,0.15)', color: '#f87171' },
  checkup: { bg: 'rgba(6,182,212,0.15)', color: '#22d3ee' },
};

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [search, setSearch] = useState('');

  const fetchAll = useCallback(async () => {
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterDate) params.date = filterDate;
      const [aRes, dRes, pRes] = await Promise.all([
        API.get('/appointments', { params }), API.get('/doctors'), API.get('/patients')
      ]);
      setAppointments(aRes.data); setDoctors(dRes.data); setPatients(pRes.data);
    } catch { toast.error('Failed to fetch'); }
    finally { setLoading(false); }
  }, [filterStatus, filterDate]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModal(true); };
  const openEdit = (a) => {
    setEditing(a._id);
    setForm({ ...a, patient: a.patient?._id || '', doctor: a.doctor?._id || '', date: a.date?.split('T')[0] || '' });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await API.put(`/appointments/${editing}`, form); toast.success('Updated!'); }
      else { await API.post('/appointments', form); toast.success('Appointment booked!'); }
      setModal(false); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment?')) return;
    try { await API.delete(`/appointments/${id}`); toast.success('Deleted'); fetchAll(); }
    catch { toast.error('Failed to delete'); }
  };

  const filtered = appointments.filter(a =>
    !search || a.patient?.name?.toLowerCase().includes(search.toLowerCase()) || a.doctor?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const Badge = ({ text, style }) => (
    <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold"
      style={{ background: style?.bg, color: style?.color, border: `1px solid ${style?.border || style?.bg}` }}>
      {text}
    </span>
  );

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">{appointments.length} total appointments</p>
        </div>
        <button onClick={openAdd} className="btn-primary self-start sm:self-auto">
          <FaPlus className="text-xs" /> Book Appointment
        </button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="search-bar">
          <FaSearch className="search-icon" />
          <input className="search-input" placeholder="Search patient or doctor..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <input type="date" className="input w-full sm:w-44" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
        <select className="input w-full sm:w-40" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="no-show">No Show</option>
        </select>
        {(filterDate || filterStatus) && (
          <button onClick={() => { setFilterDate(''); setFilterStatus(''); }} className="btn-secondary text-sm">Clear</button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'rgba(99,102,241,0.3)', borderTopColor: '#6366f1' }} />
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Patient','Doctor','Date & Time','Type','Status','Payment','Actions'].map(h => (
                    <th key={h} className="table-th">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(a => (
                  <tr key={a._id} className="table-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td className="table-td">
                      <p className="font-semibold text-white">{a.patient?.name}</p>
                      <p className="text-xs" style={{ color: '#475569' }}>{a.patient?.phone}</p>
                    </td>
                    <td className="table-td">
                      <p className="font-semibold text-white">Dr. {a.doctor?.name}</p>
                      <p className="text-xs" style={{ color: '#475569' }}>{a.doctor?.specialization}</p>
                    </td>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt style={{ color: '#6366f1', fontSize: '11px' }} />
                        <div>
                          <p className="text-sm text-white">{new Date(a.date).toLocaleDateString()}</p>
                          <p className="text-xs" style={{ color: '#475569' }}>{a.timeSlot}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-td"><Badge text={a.type} style={typeStyle[a.type]} /></td>
                    <td className="table-td"><Badge text={a.status} style={statusStyle[a.status]} /></td>
                    <td className="table-td">
                      <p className="font-semibold text-white text-sm">₹{a.fee}</p>
                      <p className="text-xs" style={{ color: a.paymentStatus === 'paid' ? '#34d399' : '#fbbf24' }}>{a.paymentStatus}</p>
                    </td>
                    <td className="table-td">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(a)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ background: 'rgba(99,102,241,0.15)', color: '#a5b4fc' }}>
                          <FaEdit className="text-xs" />
                        </button>
                        <button onClick={() => handleDelete(a._id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}>
                          <FaTrash className="text-xs" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-16" style={{ color: '#334155' }}>No appointments found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box w-full max-w-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="text-lg font-bold text-white">{editing ? 'Edit Appointment' : 'Book Appointment'}</h2>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.06)', color: '#64748b' }}>
                <FaTimes className="text-sm" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Patient</label>
                  <select className="input" required value={form.patient} onChange={e => setForm({...form, patient: e.target.value})}>
                    <option value="">Select Patient</option>
                    {patients.map(p => <option key={p._id} value={p._id}>{p.name} ({p.phone})</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Doctor</label>
                  <select className="input" required value={form.doctor} onChange={e => setForm({...form, doctor: e.target.value})}>
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.name} - {d.specialization}</option>)}
                  </select>
                </div>
                <div><label className="label">Date</label><input type="date" className="input" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} /></div>
                <div>
                  <label className="label">Time Slot</label>
                  <select className="input" required value={form.timeSlot} onChange={e => setForm({...form, timeSlot: e.target.value})}>
                    <option value="">Select Time</option>
                    {TIME_SLOTS.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Type</label>
                  <select className="input" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                    <option value="consultation">Consultation</option>
                    <option value="follow-up">Follow-up</option>
                    <option value="emergency">Emergency</option>
                    <option value="checkup">Checkup</option>
                  </select>
                </div>
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="no-show">No Show</option>
                  </select>
                </div>
                <div><label className="label">Fee (₹)</label><input type="number" className="input" value={form.fee} onChange={e => setForm({...form, fee: e.target.value})} /></div>
                <div>
                  <label className="label">Payment</label>
                  <select className="input" value={form.paymentStatus} onChange={e => setForm({...form, paymentStatus: e.target.value})}>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>
              <div><label className="label">Symptoms</label><textarea className="input" rows={2} value={form.symptoms} onChange={e => setForm({...form, symptoms: e.target.value})} /></div>
              <div><label className="label">Diagnosis</label><textarea className="input" rows={2} value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})} /></div>
              <div><label className="label">Prescription</label><textarea className="input" rows={2} value={form.prescription} onChange={e => setForm({...form, prescription: e.target.value})} /></div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1 justify-center">{editing ? 'Update' : 'Book Appointment'}</button>
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
