import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../../services/api';
import { Alert } from '../../components/common/UI';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-slate-50 px-4 py-12">
      <form onSubmit={handleSubmit} className="card w-full max-w-md space-y-4 p-8">
        <h1 className="font-display text-2xl font-extrabold text-navy-900">Reset Password</h1>
        {msg && <Alert type={msg.type} message={msg.text} />}
        <div>
          <label className="label-text">Reset Token</label>
          <input required value={token} onChange={(e) => setToken(e.target.value)} className="input-field font-mono text-xs" />
        </div>
        <div>
          <label className="label-text">New Password</label>
          <input
            required
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
            placeholder="Min 6 characters"
          />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? 'Updating...' : 'Update Password'}
        </button>
        <Link to="/login" className="block text-center text-sm font-semibold text-ocean-600 hover:underline">
          Proceed to Login
        </Link>
      </form>
    </div>
  );
}
