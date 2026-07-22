import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaHospital, FaLock, FaEnvelope, FaEye, FaEyeSlash, FaShieldAlt } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const { dark } = useTheme();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: dark ? '#0a0e1a' : '#f0f4ff' }}>

      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #6366f1, transparent)', top: '-10%', left: '-10%', animation: 'float1 8s ease-in-out infinite' }} />
        <div className="absolute w-80 h-80 rounded-full opacity-15 blur-3xl"
          style={{ background: 'radial-gradient(circle, #a855f7, transparent)', bottom: '-5%', right: '-5%', animation: 'float2 10s ease-in-out infinite' }} />
        <div className="absolute w-64 h-64 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #06b6d4, transparent)', top: '50%', left: '60%', animation: 'float3 12s ease-in-out infinite' }} />
      </div>

      <style>{`
        @keyframes float1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(30px,20px) scale(1.1)} }
        @keyframes float2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-20px,30px) scale(1.05)} }
        @keyframes float3 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(20px,-20px)} }
      `}</style>

      <div className="w-full max-w-md relative z-10 animate-scale-in">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-5 animate-pulse-glow"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', boxShadow: '0 20px 60px rgba(99,102,241,0.5)' }}>
            <FaHospital className="text-white text-3xl" />
          </div>
          <h1 className="text-4xl font-black text-white mb-2">
            Medi<span className="gradient-text">Care</span>
          </h1>
          <p className="text-sm font-medium" style={{ color: '#475569' }}>Hospital Management System 2026</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8"
          style={{
            background: dark ? 'rgba(255,255,255,0.04)' : '#ffffff',
            border: dark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(99,102,241,0.15)',
            backdropFilter: 'blur(30px)',
            boxShadow: dark ? '0 30px 80px rgba(0,0,0,0.5)' : '0 30px 80px rgba(99,102,241,0.12)',
          }}>

          <div className="flex items-center gap-2 mb-6">
            <FaShieldAlt style={{ color: '#6366f1' }} />
            <h2 className="text-lg font-bold" style={{ color: dark ? '#ffffff' : '#0f172a' }}>Secure Sign In</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs" style={{ color: '#475569' }} />
                <input
                  type="email" required
                  className="input pl-10"
                  placeholder="admin@hospital.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs" style={{ color: '#475569' }} />
                <input
                  type={showPass ? 'text' : 'password'} required
                  className="input pl-10 pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: '#475569' }}>
                  {showPass ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-white text-sm transition-all duration-300 mt-2"
              style={{
                background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)',
                boxShadow: loading ? 'none' : '0 8px 30px rgba(99,102,241,0.5)',
                transform: loading ? 'none' : undefined,
              }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 p-3 rounded-xl text-center"
            style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
            <p className="text-xs" style={{ color: dark ? '#64748b' : '#475569' }}>
              Default: <span style={{ color: '#6366f1' }}>admin@hospital.com</span> / <span style={{ color: '#6366f1' }}>admin123</span>
            </p>
          </div>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: dark ? '#334155' : '#94a3b8' }}>
          © 2026 MediCare HMS. All rights reserved.
        </p>
      </div>
    </div>
  );
}
