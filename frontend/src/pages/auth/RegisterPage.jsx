import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';
import { Alert } from '../../components/common/UI';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    address: '',
    city: 'Dindigul',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-slate-50 px-4 py-12">
      <form onSubmit={handleSubmit} className="card w-full max-w-xl space-y-4 p-8 sm:p-10">
        <div className="text-center">
          <img src="/logo.jpg" alt="Shipman Tourism" className="mx-auto h-14 w-auto object-contain" />
          <h1 className="mt-3 font-display text-2xl font-extrabold text-navy-900">
            Create Customer Account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Register to book tourist buses &amp; track your rentals online.
          </p>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Full Name *</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="input-field"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="label-text">Mobile Number *</label>
            <input
              required
              pattern="[6-9][0-9]{9}"
              title="10-digit Indian mobile number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
              placeholder="e.g. 9840775651"
            />
          </div>
        </div>

        <div>
          <label className="label-text">Email Address *</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input-field"
            placeholder="you@example.com"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Password *</label>
            <input
              required
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-field"
              placeholder="Min 6 characters"
            />
          </div>
          <div>
            <label className="label-text">City</label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="label-text">Address (Optional)</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="input-field"
            placeholder="Street address"
          />
        </div>

        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? 'Creating Account...' : 'Create Account'}
        </button>

        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-ocean-600 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
