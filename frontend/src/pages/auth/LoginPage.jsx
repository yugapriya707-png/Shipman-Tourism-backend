import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FiSmartphone,
  FiArrowRight,
  FiRefreshCw,
  FiCheckCircle,
  FiUser,
  FiArrowLeft,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';
import { Alert } from '../../components/common/UI';

const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+60', label: 'Malaysia (+60)' },
  { code: '+1', label: 'USA/Canada (+1)' },
  { code: '+44', label: 'UK (+44)' },
];

export default function LoginPage() {
  const { sendOtp, verifyOtp, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [otpStep, setOtpStep] = useState('phone'); // 'phone' | 'verify'
  const [otp, setOtp] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const validatePhone = () => {
    const digits = mobileNumber.replace(/\D/g, '');
    if (countryCode === '+91') {
      if (!/^[6-9]\d{9}$/.test(digits)) {
        setError('Please enter a valid 10-digit Indian mobile number starting with 6-9.');
        return false;
      }
    } else if (!/^\d{6,15}$/.test(digits)) {
      setError('Please enter a valid mobile number (6 to 15 digits).');
      return false;
    }
    return true;
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setInfo('');
    if (!validatePhone()) return;

    setBusy(true);
    try {
      const res = await sendOtp({
        countryCode,
        mobileNumber: mobileNumber.replace(/\D/g, ''),
      });
      setOtpStep('verify');
      setIsNewUser(Boolean(res.isNewUser));
      setCountdown(res.resendCooldownSeconds || 30);
      setDevOtpHint(res.devOtp || '');
      setInfo(
        `A 6-digit OTP has been sent to ${res.fullPhone}.${
          res.isNewUser ? ' New number detected — your account will be created automatically.' : ''
        }`
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit OTP sent to your mobile.');
      return;
    }
    setBusy(true);
    try {
      await verifyOtp({
        countryCode,
        mobileNumber: mobileNumber.replace(/\D/g, ''),
        otp: otp.trim(),
        fullName: isNewUser ? fullName.trim() : undefined,
      });
      const redirectTo = location.state?.from || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[82vh] items-center justify-center bg-gradient-to-br from-slate-50 via-cyan-50/40 to-slate-100 px-4 py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-elevated md:grid-cols-5">
        {/* Left Brand Panel */}
        <div className="relative hidden flex-col justify-between bg-navy-950 p-8 text-white md:col-span-2 md:flex">
          <img
            src="/images/buses/hero-bus.jpg"
            alt="Shipman Tourism Coach"
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/90 via-navy-900/85 to-cyan-950/90" />

          <div className="relative">
            <img
              src="/logo.jpg"
              alt="Shipman Tourism"
              className="h-14 w-auto rounded-xl bg-white p-1.5 shadow"
            />
            <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              Instant Mobile OTP Login
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold leading-snug">
              Book Tourist Buses in Minutes
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Log in securely with your mobile number &amp; 6-digit OTP. New travellers are
              registered automatically on first login.
            </p>
          </div>

          <div className="relative space-y-1 border-t border-white/15 pt-4 text-xs text-slate-300">
            <p className="font-semibold text-white">SHIPMAN TOURISM</p>
            <p>Sempatti Bus Stand, Dindigul, Tamil Nadu</p>
            <p className="text-cyan-300">Helpline: 8608898610 / 9840775651</p>
          </div>
        </div>

        {/* Right Customer OTP Form */}
        <div className="p-7 sm:p-10 md:col-span-3">
          {error && <Alert type="error" message={error} onClose={() => setError('')} className="mb-4" />}
          {info && <Alert type="info" message={info} onClose={() => setInfo('')} className="mb-4" />}

          {otpStep === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-navy-900">
                  Customer Sign In
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Enter your mobile number to receive a 6-digit one-time verification code.
                </p>
              </div>

              <div>
                <label className="label-text">Mobile Number *</label>
                <div className="flex gap-2">
                  <select
                    aria-label="Country Code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="input-field w-36 shrink-0 font-semibold"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <div className="relative flex-1">
                    <FiSmartphone className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      maxLength={countryCode === '+91' ? 10 : 15}
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                      className="input-field pl-10 font-mono text-base tracking-wide"
                      placeholder={countryCode === '+91' ? '9840775651' : 'Mobile number'}
                    />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={busy} className="btn-primary w-full py-3 text-base">
                {busy ? 'Sending OTP...' : 'Send 6-Digit OTP'} <FiArrowRight />
              </button>

              <div className="rounded-xl border border-cyan-100 bg-cyan-50/70 p-3.5 text-xs text-navy-900">
                <p className="font-semibold text-cyan-800">Quick &amp; Passwordless</p>
                <p className="mt-0.5 text-slate-600">
                  First-time travellers are registered automatically upon OTP verification.
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-navy-900">
                    Verify 6-Digit OTP
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Sent to{' '}
                    <strong className="font-mono text-navy-900">
                      {countryCode} {mobileNumber}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep('phone');
                    setOtp('');
                    setDevOtpHint('');
                    setError('');
                    setInfo('');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
                >
                  <FiArrowLeft /> Change Number
                </button>
              </div>

              {devOtpHint && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <strong>Dev/Test SMS Mode:</strong> Your 6-digit OTP is{' '}
                  <span className="rounded bg-white px-2 py-0.5 font-mono text-sm font-extrabold text-navy-900 shadow-sm">
                    {devOtpHint}
                  </span>
                </div>
              )}

              {isNewUser && (
                <div>
                  <label className="label-text">Your Full Name (New Account)</label>
                  <div className="relative">
                    <FiUser className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="input-field pl-10"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="label-text">Enter 6-Digit OTP *</label>
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="input-field text-center font-mono text-2xl font-bold tracking-[0.5em]"
                  placeholder="••••••"
                  autoFocus
                />
              </div>

              <button type="submit" disabled={busy} className="btn-primary w-full py-3 text-base">
                <FiCheckCircle /> {busy ? 'Verifying OTP...' : 'Verify & Continue'}
              </button>

              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Didn&apos;t receive the code?</span>
                {countdown > 0 ? (
                  <span className="font-semibold text-slate-400">Resend OTP in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSendOtp()}
                    className="inline-flex items-center gap-1 font-bold text-cyan-700 hover:underline"
                  >
                    <FiRefreshCw className="h-3.5 w-3.5" /> Resend OTP
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
