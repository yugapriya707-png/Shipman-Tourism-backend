import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../../services/api';
import { Alert } from '../../components/common/UI';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState(null);
  const [devLink, setDevLink] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    setDevLink('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMsg({ type: 'success', text: data.message });
      if (data.devResetToken) {
        setDevLink(`/reset-password?token=${data.devResetToken}`);
      }
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-slate-50 px-4 py-12">
      <form onSubmit={handleSubmit} className="card w-full max-w-md space-y-4 p-8">
        <h1 className="font-display text-2xl font-extrabold text-navy-900">Forgot Password</h1>
        <p className="text-sm text-slate-500">
          Enter your registered email address to receive a password reset link.
        </p>
        {msg && <Alert type={msg.type} message={msg.text} />}
        {devLink && (
          <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            <strong>Dev Mode Reset Link:</strong>{' '}
            <Link to={devLink} className="font-bold text-ocean-700 underline">
              Click here to reset password
            </Link>
          </div>
        )}
        <div>
          <label className="label-text">Email Address</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder="you@example.com"
          />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? 'Sending...' : 'Send Reset Link'}
        </button>
        <Link to="/login" className="block text-center text-sm font-semibold text-ocean-600 hover:underline">
          Back to Login
        </Link>
      </form>
    </div>
  );
}
