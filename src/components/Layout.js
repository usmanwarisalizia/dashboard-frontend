import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ChatBot from './ChatBot';
import { Building, Calendar, Hospital, LayoutDashboard, LogOut, Menu, Moon, Stethoscope, Sun, Syringe, Users, X, UserCircle, Bell } from 'lucide-react';

const navItems = [
  { to: '/',             icon: LayoutDashboard, label: 'Dashboard',    color: '#22D3EE' },
  { to: '/doctors',      icon: Stethoscope,     label: 'Doctors',      color: '#2DD4BF' },
  { to: '/nurses',       icon: Syringe,         label: 'Nurses',       color: '#34D399' },
  { to: '/patients',     icon: Users,           label: 'Patients',     color: '#8B5CF6' },
  { to: '/appointments', icon: Calendar,        label: 'Appointments', color: '#FBBF24' },
  { to: '/departments',  icon: Building,        label: 'Departments',  color: '#FB7185' },
];

const routeLabels = {
  '/': 'Dashboard', '/doctors': 'Doctors', '/nurses': 'Nurses',
  '/patients': 'Patients', '/appointments': 'Appointments', '/departments': 'Departments',
};

const SidebarContent = ({
  collapsed,
  sidebarBorder,
  nameColor,
  roleColor,
  userCardBg,
  dark,
  admin,
  handleLogout,
  setMobileOpen,
}) => (
  <div className="flex flex-col h-full">
    {/* Logo */}
    <div className="flex items-center gap-3 px-4 py-5 flex-shrink-0"
      style={{ borderBottom: `1px solid ${sidebarBorder}` }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 animate-pulse-glow"
        style={{ background: 'linear-gradient(135deg,#22D3EE,#8B5CF6)' }}>
        <Hospital className="text-white text-lg" />
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <span className="font-bold text-base block truncate" style={{ color: nameColor }}>MediCare</span>
          <p className="text-xs" style={{ color: roleColor }}>HMS 2026</p>
        </div>
      )}
    </div>

    {/* Nav */}
    <nav className="flex-1 p-3 space-y-1 overflow-y-auto mt-2">
      {navItems.map(({ to, icon: Icon, label, color }) => (
        <NavLink key={to} to={to} end={to === '/'}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) => isActive ? 'sidebar-link-active' : 'sidebar-link'}>
          {({ isActive }) => (
            <>
              <span className="text-base flex-shrink-0"
                style={{ color: isActive ? '#22D3EE' : color }}>
                <Icon />
              </span>
              {!collapsed && <span className="truncate">{label}</span>}
            </>
          )}
        </NavLink>
      ))}
    </nav>

    {/* User + Logout */}
    <div className="p-3 space-y-2 flex-shrink-0" style={{ borderTop: `1px solid ${sidebarBorder}` }}>
      {!collapsed && (
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl" style={{ background: userCardBg }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#22D3EE,#8B5CF6)' }}>
            <UserCircle className="text-white text-sm" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: nameColor }}>{admin?.name}</p>
            <p className="text-xs capitalize truncate" style={{ color: roleColor }}>{admin?.role}</p>
          </div>
        </div>
      )}
      <button onClick={handleLogout} className="sidebar-link w-full text-left" style={{ color: '#FB7185' }}>
        <LogOut className="text-base flex-shrink-0" />
        {!collapsed && <span className="truncate">Logout</span>}
      </button>
    </div>
  </div>
);

export default function Layout({ children }) {
  const { admin, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };
  const currentLabel = routeLabels[location.pathname] || 'Dashboard';

  /* ── theme-aware inline styles ── */
  const sidebarBg     = dark ? '#0F1420'                  : '#ffffff';
  const sidebarBorder = dark ? '#263244'                  : 'rgba(34,211,238,0.15)';
  const headerBg      = dark ? 'rgba(8,11,18,0.85)'       : 'rgba(255,255,255,0.92)';
  const headerBorder  = dark ? '#263244'                  : 'rgba(34,211,238,0.15)';
  const iconBtnBg     = dark ? 'rgba(34,211,238,0.06)'    : 'rgba(34,211,238,0.07)';
  const iconBtnBorder = dark ? 'rgba(34,211,238,0.15)'    : 'rgba(34,211,238,0.2)';
  const iconBtnColor  = dark ? '#22D3EE'                  : '#0891b2';
  const userCardBg    = dark ? 'rgba(34,211,238,0.05)'    : 'rgba(34,211,238,0.06)';
  const nameColor     = dark ? '#F8FAFC'                  : '#0f172a';
  const roleColor     = dark ? '#64748B'                  : '#64748b';

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-base)' }}>

      {/* Mobile Overlay */}
      {mobileOpen && <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col flex-shrink-0 transition-all duration-300"
        style={{ width: sidebarOpen ? '240px' : '72px', background: sidebarBg, borderRight: `1px solid ${sidebarBorder}` }}>
        <SidebarContent
          collapsed={!sidebarOpen}
          sidebarBorder={sidebarBorder}
          nameColor={nameColor}
          roleColor={roleColor}
          userCardBg={userCardBg}
          dark={dark}
          admin={admin}
          handleLogout={handleLogout}
          setMobileOpen={setMobileOpen}
        />
      </aside>

      {/* Mobile Sidebar */}
      <aside className={`lg:hidden fixed left-0 top-0 h-full z-40 flex flex-col transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{
          width: '240px',
          background: dark ? '#0F1420' : '#ffffff',
          borderRight: `1px solid ${sidebarBorder}`,
          boxShadow: '4px 0 30px rgba(0,0,0,0.4)',
        }}>
        <SidebarContent
          collapsed={false}
          sidebarBorder={sidebarBorder}
          nameColor={nameColor}
          roleColor={roleColor}
          userCardBg={userCardBg}
          dark={dark}
          admin={admin}
          handleLogout={handleLogout}
          setMobileOpen={setMobileOpen}
        />
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Header */}
        <header className="flex items-center justify-between px-4 sm:px-6 py-4 flex-shrink-0"
          style={{ background: headerBg, borderBottom: `1px solid ${headerBorder}`, backdropFilter: 'blur(20px)' }}>

          <div className="flex items-center gap-3">
            {/* Desktop sidebar toggle */}
            <button onClick={() => setSidebarOpen(p => !p)}
              className="hidden lg:flex items-center justify-center w-9 h-9 rounded-xl transition-all"
              style={{ background: iconBtnBg, border: `1px solid ${iconBtnBorder}`, color: iconBtnColor }}>
              <Menu className="text-sm" />
            </button>
            {/* Mobile toggle */}
            <button onClick={() => setMobileOpen(p => !p)}
              className="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl transition-all"
              style={{ background: iconBtnBg, border: `1px solid ${iconBtnBorder}`, color: iconBtnColor }}>
              {mobileOpen ? <X className="text-sm" /> : <Menu className="text-sm" />}
            </button>
            <div>
              <h2 className="font-bold text-base sm:text-lg" style={{ color: nameColor }}>{currentLabel}</h2>
              <p className="text-xs hidden sm:block" style={{ color: roleColor }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">

            {/* Theme Toggle */}
            <button onClick={toggle}
              className="flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-300"
              style={{ background: iconBtnBg, border: `1px solid ${iconBtnBorder}` }}
              title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              {dark
                ? <Sun  style={{ color: '#FBBF24', fontSize: '14px' }} />
                : <Moon style={{ color: '#22D3EE', fontSize: '14px' }} />}
            </button>

            {/* Notification */}
            <button className="relative flex items-center justify-center w-9 h-9 rounded-xl transition-all"
              style={{ background: iconBtnBg, border: `1px solid ${iconBtnBorder}` }}>
              <Bell style={{ color: iconBtnColor, fontSize: '13px' }} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                style={{ background: 'linear-gradient(135deg,#22D3EE,#8B5CF6)' }} />
            </button>

            {/* Avatar */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl cursor-pointer transition-all"
              style={{ background: iconBtnBg, border: `1px solid ${iconBtnBorder}` }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#22D3EE,#8B5CF6)' }}>
                <UserCircle className="text-white text-sm" />
              </div>
              <span className="text-xs font-semibold hidden sm:block" style={{ color: nameColor }}>
                {admin?.name?.split(' ')[0]}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6">
          {children}
        </main>
      </div>

      {/* AI ChatBot */}
      <ChatBot />
    </div>
  );
}
