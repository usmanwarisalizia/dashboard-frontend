import React, { useEffect, useState } from 'react';
import API from '../api';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { ArrowUp, Bed, Building, Calendar, Stethoscope, Syringe, Users } from 'lucide-react';

/* ── Color tokens ─────────────────────────────────────────── */
const C = {
  primary:   '#22D3EE',   // Electric Cyan
  secondary: '#8B5CF6',   // Neon Violet
  accent:    '#2DD4BF',   // Mint
  success:   '#34D399',   // Emerald
  warning:   '#FBBF24',   // Amber
  error:     '#FB7185',   // Coral Red
  surface:   '#151B28',   // Soft Dark
  elevated:  '#1C2433',   // Elevated Navy
  border:    '#263244',   // Subtle
  text:      '#F8FAFC',   // White
  slate:     '#94A3B8',   // Slate
  muted:     '#64748B',   // Dark Slate
};

const statCards = (stats) => [
  {
    icon: <Stethoscope />, label: 'Total Doctors', value: stats?.totalDoctors || 0,
    sub: `${stats?.activeDoctors || 0} active`, trend: '+12%',
    gradient: `linear-gradient(135deg, ${C.primary}, ${C.accent})`,
    glow: 'rgba(34,211,238,0.4)', bg: 'rgba(34,211,238,0.08)',
  },
  {
    icon: <Syringe />, label: 'Total Nurses', value: stats?.totalNurses || 0,
    sub: 'On duty', trend: '+8%',
    gradient: `linear-gradient(135deg, ${C.secondary}, #7c3aed)`,
    glow: 'rgba(139,92,246,0.4)', bg: 'rgba(139,92,246,0.08)',
  },
  {
    icon: <Users />, label: 'Total Patients', value: stats?.totalPatients || 0,
    sub: `${stats?.admittedPatients || 0} admitted`, trend: '+5%',
    gradient: `linear-gradient(135deg, ${C.accent}, ${C.primary})`,
    glow: 'rgba(45,212,191,0.4)', bg: 'rgba(45,212,191,0.08)',
  },
  {
    icon: <Calendar />, label: 'Appointments', value: stats?.totalAppointments || 0,
    sub: `${stats?.todayAppointments || 0} today`, trend: '+18%',
    gradient: `linear-gradient(135deg, ${C.warning}, #f97316)`,
    glow: 'rgba(251,191,36,0.4)', bg: 'rgba(251,191,36,0.08)',
  },
  {
    icon: <Bed />, label: 'Admitted', value: stats?.admittedPatients || 0,
    sub: 'In wards', trend: '+3%',
    gradient: `linear-gradient(135deg, ${C.error}, #f43f5e)`,
    glow: 'rgba(251,113,133,0.4)', bg: 'rgba(251,113,133,0.08)',
  },
  {
    icon: <Building />, label: 'Departments', value: stats?.departments || 0,
    sub: 'All active', trend: '0%',
    gradient: `linear-gradient(135deg, ${C.success}, #059669)`,
    glow: 'rgba(52,211,153,0.4)', bg: 'rgba(52,211,153,0.08)',
  },
];

const CHART_COLORS = [C.primary, C.secondary, C.accent, C.warning, C.error, C.success];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-4 py-3 text-sm"
      style={{ background: '#0F1420', border: `1px solid ${C.border}`, boxShadow: '0 10px 30px rgba(0,0,0,0.6)' }}>
      <p className="font-semibold mb-1" style={{ color: C.text }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: <span className="font-bold">{p.value}</span></p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/dashboard/stats')
      .then(r => { setStats(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-12 h-12 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-3"
          style={{ borderColor: `${C.border}`, borderTopColor: C.primary }} />
        <p className="text-sm" style={{ color: C.muted }}>Loading dashboard...</p>
      </div>
    </div>
  );

  const pieData = [
    { name: 'Doctors',  value: stats?.totalDoctors  || 0 },
    { name: 'Nurses',   value: stats?.totalNurses   || 0 },
    { name: 'Patients', value: stats?.totalPatients || 0 },
  ];

  const barData = [
    { name: 'Doctors',  Total: stats?.totalDoctors      || 0, Active: stats?.activeDoctors    || 0 },
    { name: 'Patients', Total: stats?.totalPatients     || 0, Active: stats?.admittedPatients || 0 },
    { name: 'Appts',    Total: stats?.totalAppointments || 0, Active: stats?.todayAppointments|| 0 },
  ];

  const areaData = [
    { name: 'Mon', patients: 12, appointments: 8  },
    { name: 'Tue', patients: 19, appointments: 14 },
    { name: 'Wed', patients: 15, appointments: 11 },
    { name: 'Thu', patients: 22, appointments: 18 },
    { name: 'Fri', patients: 28, appointments: 22 },
    { name: 'Sat', patients: 16, appointments: 10 },
    { name: 'Sun', patients: 9,  appointments: 6  },
  ];

  const cards = statCards(stats);

  return (
    <div className="space-y-6 animate-fade-in w-full overflow-x-hidden">

      {/* Welcome Banner */}
      <div className="rounded-2xl p-6 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, rgba(34,211,238,0.12), rgba(45,212,191,0.08), rgba(139,92,246,0.1))`,
          border: `1px solid rgba(34,211,238,0.18)`,
        }}>
        <div className="absolute right-0 top-0 w-64 h-full opacity-10 pointer-events-none"
          style={{ background: `radial-gradient(circle at right, ${C.primary}, transparent)` }} />
        <h1 className="text-2xl sm:text-3xl font-black mb-1" style={{ color: C.text }}>
          Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'} 👋
        </h1>
        <p className="text-sm" style={{ color: C.slate }}>
          Here's what's happening at MediCare today —{' '}
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {cards.map((card, i) => (
          <div key={i} className="stat-card min-w-0"
            style={{ background: card.bg, border: `1px solid ${card.glow.replace('0.4', '0.2')}` }}>
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base flex-shrink-0"
                style={{ background: card.gradient, boxShadow: `0 4px 15px ${card.glow}` }}>
                {card.icon}
              </div>
              <span className="text-xs font-semibold flex items-center gap-0.5" style={{ color: C.success }}>
                <ArrowUp className="text-xs" />{card.trend}
              </span>
            </div>
            <p className="text-2xl font-black truncate" style={{ color: C.text }}>{card.value}</p>
            <p className="text-xs font-semibold mt-0.5 truncate" style={{ color: C.muted }}>{card.label}</p>
            <p className="text-xs mt-0.5 truncate" style={{ color: C.muted }}>{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">

        {/* Area Chart */}
        <div className="card lg:col-span-2 min-w-0 overflow-hidden">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold" style={{ color: C.text }}>Weekly Activity</h3>
              <p className="text-xs mt-0.5" style={{ color: C.muted }}>Patients & appointments this week</p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full font-semibold"
              style={{ background: 'rgba(34,211,238,0.1)', color: C.primary, border: `1px solid rgba(34,211,238,0.2)` }}>
              This Week
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={areaData}>
              <defs>
                <linearGradient id="gPatients" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={C.primary} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={C.primary} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gAppts" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={C.secondary} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={C.secondary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="patients"     stroke={C.primary}   strokeWidth={2} fill="url(#gPatients)" name="Patients" />
              <Area type="monotone" dataKey="appointments" stroke={C.secondary} strokeWidth={2} fill="url(#gAppts)"    name="Appointments" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card min-w-0 overflow-hidden">
          <div className="mb-5">
            <h3 className="font-bold" style={{ color: C.text }}>Staff Distribution</h3>
            <p className="text-xs mt-0.5" style={{ color: C.muted }}>Doctors, nurses & patients</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="45%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i]}
                    style={{ filter: `drop-shadow(0 0 6px ${CHART_COLORS[i]}60)` }} />
                ))}
              </Pie>
              <Legend iconType="circle" iconSize={8}
                formatter={(v) => <span style={{ color: C.slate, fontSize: '12px' }}>{v}</span>} />
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar Chart + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">

        {/* Bar Chart */}
        <div className="card min-w-0 overflow-hidden">
          <div className="mb-5">
            <h3 className="font-bold" style={{ color: C.text }}>Overview Stats</h3>
            <p className="text-xs mt-0.5" style={{ color: C.muted }}>Total vs active comparison</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Total"  fill={C.primary}  radius={[4,4,0,0]} style={{ filter: `drop-shadow(0 0 4px rgba(34,211,238,0.5))` }} />
              <Bar dataKey="Active" fill={C.success}  radius={[4,4,0,0]} style={{ filter: `drop-shadow(0 0 4px rgba(52,211,153,0.5))` }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Appointments */}
        <div className="card min-w-0 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold" style={{ color: C.text }}>Recent Appointments</h3>
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(251,191,36,0.12)', color: C.warning }}>
              {stats?.todayAppointments || 0} today
            </span>
          </div>
          <div className="space-y-2.5">
            {!stats?.recentAppointments?.length && (
              <p className="text-sm text-center py-8" style={{ color: C.muted }}>No appointments yet</p>
            )}
            {stats?.recentAppointments?.map(a => (
              <div key={a._id} className="flex items-center justify-between p-3 rounded-xl transition-all duration-200"
                style={{ background: C.surface, border: `1px solid ${C.border}` }}>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate" style={{ color: C.text }}>{a.patient?.name}</p>
                  <p className="text-xs truncate" style={{ color: C.muted }}>Dr. {a.doctor?.name}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ml-2 flex-shrink-0 ${
                  a.status === 'scheduled' ? 'badge-admitted' :
                  a.status === 'completed' ? 'badge-active'   : 'badge-critical'}`}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Patients */}
        <div className="card min-w-0 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold" style={{ color: C.text }}>Recent Patients</h3>
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(139,92,246,0.12)', color: C.secondary }}>
              {stats?.totalPatients || 0} total
            </span>
          </div>
          <div className="space-y-2.5">
            {!stats?.recentPatients?.length && (
              <p className="text-sm text-center py-8" style={{ color: C.muted }}>No patients yet</p>
            )}
            {stats?.recentPatients?.map(p => (
              <div key={p._id} className="flex items-center gap-3 p-3 rounded-xl transition-all duration-200"
                style={{ background: C.surface, border: `1px solid ${C.border}` }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${C.secondary}, #7c3aed)` }}>
                  {p.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate" style={{ color: C.text }}>{p.name}</p>
                  <p className="text-xs" style={{ color: C.muted }}>{p.age} yrs • {p.bloodGroup}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ${
                  p.status === 'admitted'  ? 'badge-admitted' :
                  p.status === 'critical'  ? 'badge-critical' : 'badge-active'}`}>
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
