import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShield, FiLock, FiMail, FiArrowLeft, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';
import { Alert } from '../../components/common/UI';

export default function AdminLoginPage() {
  const { adminLogin, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = form.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid administrator Gmail / email address.');
      return;
    }
    if (!form.password || form.password.length < 6) {
      setError('Please enter your administrator password (minimum 6 characters).');
      return;
    }

    setBusy(true);
    try {
      await adminLogin({ email: cleanEmail, password: form.password });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid administrator credentials.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-cyan-900 px-4 py-12">
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-ocean-500/20 blur-3xl" />

      <div className="relative w-full max-w-md space-y-6 rounded-3xl border border-cyan-200/20 bg-white p-8 shadow-2xl transition-all duration-300 sm:p-10">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-900 to-cyan-700 text-cyan-300 shadow-lg">
            <FiShield className="h-8 w-8" />
          </div>
          <span className="inline-block rounded-full bg-cyan-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-800">
            SHIPMAN TOURISM
          </span>
          <h1 className="mt-2.5 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Admin Dashboard Login
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Sign in with your authorized administrator Gmail address and password.
          </p>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="admin-email" className="label-text">
              Gmail Address
            </label>
            <div className="relative">
              <FiMail className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" />
              <input
                id="admin-email"
                required
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field border-slate-300 pl-10 transition focus:border-cyan-600 focus:ring-cyan-500/25"
                placeholder="admin@gmail.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="label-text">
              Password
            </label>
            <div className="relative">
              <FiLock className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" />
              <input
                id="admin-password"
                required
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field border-slate-300 pl-10 pr-11 transition focus:border-cyan-600 focus:ring-cyan-500/25"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-navy-900"
              >
                {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-gradient-to-r from-navy-900 via-navy-800 to-cyan-700 px-5 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? 'Authenticating...' : 'Login to Admin Dashboard'}
          </button>
        </form>

        <div className="border-t border-slate-100 pt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-cyan-700"
          >
            <FiArrowLeft /> Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
