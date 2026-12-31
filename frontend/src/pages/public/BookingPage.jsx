import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiUser,
  FiPhone,
  FiClock,
  FiUpload,
  FiShield,
  FiCheckCircle,
  FiFileText,
  FiChevronDown,
} from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Spinner, Alert } from '../../components/common/UI';
import { formatINR } from '../../utils/format';

const DURATION_OPTIONS = [
  { label: '1 Day', days: 1 },
  { label: '2 Days', days: 2 },
  { label: '3 Days', days: 3 },
  { label: '4 Days', days: 4 },
  { label: '5 Days', days: 5 },
  { label: 'Other Durations', days: 'custom' },
];

export default function BookingPage() {
  const { busId: vehicleParamId } = useParams();
  const { user, isAuthenticated } = useAuth();

  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState(vehicleParamId || '');
  const [qrInfo, setQrInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [durationChoice, setDurationChoice] = useState('1');
  const [customDays, setCustomDays] = useState(6);
  const [documentType, setDocumentType] = useState('aadhaar_card');
  const [identityFile, setIdentityFile] = useState(null);
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);

  const [quote, setQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedResult, setSubmittedResult] = useState(null);

  const effectiveDays =
    durationChoice === 'custom' ? Math.max(1, Number(customDays) || 1) : Number(durationChoice);

  useEffect(() => {
    Promise.all([api.get('/vehicles?limit=50'), api.get('/payments/qr-code')])
      .then(([vRes, qRes]) => {
        const list = vRes.data?.data || [];
        setVehicles(list);
        if (!selectedVehicleId && list.length) setSelectedVehicleId(String(list[0].id));
        setQrInfo(qRes.data?.data || null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (
      user &&
      user.role === 'customer' &&
      user.fullName &&
      !/shipman|admin|guest/i.test(user.fullName)
    ) {
      setCustomerName((prev) => prev || user.fullName);
      setMobileNumber((prev) => prev || user.phone || '');
    }
  }, [user]);

  const selectedVehicle = vehicles.find((v) => String(v.id) === String(selectedVehicleId));

  useEffect(() => {
    if (!selectedVehicleId || !effectiveDays) return;
    let active = true;
    setQuoteLoading(true);
    api
      .post('/pricing/calculate', {
        vehicleId: Number(selectedVehicleId),
        rentalDays: effectiveDays,
      })
      .then((res) => active && setQuote(res.data?.data || null))
      .catch(() => active && setQuote(null))
      .finally(() => active && setQuoteLoading(false));
    return () => {
      active = false;
    };
  }, [selectedVehicleId, effectiveDays]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanName = customerName.trim();
    const cleanPhone = mobileNumber.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setError('Please enter your Customer Name.');
      return;
    }
    if (!/^\d{10,15}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Mobile Number.');
      return;
    }
    if (!identityFile) {
      setError('Please upload your Aadhaar Card or Driving Licence (mandatory).');
      return;
    }
    if (!paymentScreenshot) {
      setError('Please scan the QR code to complete payment and upload your Payment Screenshot.');
      return;
    }

    setSubmitting(true);
    try {
      const bookingFd = new FormData();
      bookingFd.append('vehicleId', String(selectedVehicleId));
      bookingFd.append('customerName', cleanName);
      bookingFd.append('mobileNumber', cleanPhone);
      bookingFd.append('rentalDays', String(effectiveDays));
      bookingFd.append('documentType', documentType);
      bookingFd.append('identityDocument', identityFile);

      const { data: bookData } = await api.post('/bookings', bookingFd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const booking = bookData.data.booking;

      const payFd = new FormData();
      payFd.append('bookingId', String(booking.id));
      payFd.append('paymentFor', 'full');
      payFd.append('amount', String(booking.totalRentalPrice));
      payFd.append('screenshot', paymentScreenshot);

      const { data: payData } = await api.post('/payments/submit-proof', payFd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSubmittedResult({
        booking,
        payment: payData.data,
        quote: bookData.data.quote,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner size="lg" text="Loading booking page..." />;

  if (submittedResult) {
    const { booking, payment } = submittedResult;
    return (
      <div className="bg-slate-50 py-8">
        <div className="container-page max-w-2xl space-y-5">
          <div className="card border-amber-200 bg-amber-50/70 p-5">
            <div className="flex items-start gap-3">
              <FiClock className="mt-1 h-6 w-6 shrink-0 text-amber-600" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  Pending Admin Verification
                </p>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-navy-900">
                  Booking &amp; Payment Submitted!
                </h1>
                <p className="mt-1 text-sm text-slate-700">
                  Your Booking ID is{' '}
                  <strong className="font-mono text-navy-900">{booking.bookingCode}</strong>. Your
                  booking will be <strong>Confirmed</strong> and your payment receipt will be
                  generated once the administrator verifies your payment.
                </p>
              </div>
            </div>
          </div>

          <div className="card space-y-2.5 p-5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Customer Name</span>
              <span className="font-bold text-navy-900">{booking.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Mobile Number</span>
              <span className="font-mono font-bold text-navy-900">{booking.mobileNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Vehicle</span>
              <span className="font-bold text-navy-900">{booking.vehicle?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Booking Duration</span>
              <span className="font-bold text-navy-900">{booking.rentalDays} Day(s)</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2">
              <span className="text-slate-500">Total Amount</span>
              <span className="text-lg font-extrabold text-cyan-700">
                {formatINR(booking.totalRentalPrice)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Status</span>
              <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-bold text-cyan-800">
                {payment?.verificationStatus || 'Payment Submitted'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3">
            <Link to="/vehicles" className="btn-outline">
              <FiArrowLeft /> Back to Vehicles
            </Link>
            <Link to={isAuthenticated ? '/dashboard/payments' : '/login'} className="btn-primary">
              {isAuthenticated ? 'View Status & Receipts' : 'Login with Mobile OTP to Track'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const perDayAmount = Number(quote?.pricePerDay || 0);
  const totalAmount = Number(quote?.totalRentalPrice || 0);

  return (
    <div className="bg-slate-50 py-6">
      <div className="container-page max-w-3xl">
        <Link
          to="/vehicles"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-700 hover:underline"
        >
          <FiArrowLeft /> Back to Bikes &amp; Cars
        </Link>

        <div className="card overflow-hidden">
          <div className="bg-gradient-to-r from-navy-900 to-cyan-800 px-6 py-4 text-white">
            <h1 className="font-display text-xl font-extrabold sm:text-2xl">
              Book Your Bike or Car
            </h1>
            <p className="mt-0.5 text-xs text-cyan-100">
              Select vehicle &amp; duration, upload your ID, scan QR to pay, and submit for
              verification.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
            {error && <Alert type="error" message={error} onClose={() => setError('')} />}

            {/* Vehicle Selection */}
            <div className="grid gap-3 sm:grid-cols-5 sm:items-center">
              <div className="sm:col-span-3">
                <label className="label-text">Selected Vehicle *</label>
                <div className="relative">
                  <select
                    required
                    value={selectedVehicleId}
                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                    className="input-field appearance-none pr-9 font-semibold"
                  >
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        [{v.vehicleType}] {v.name} — {formatINR(v.dailyOfferPrice)}/day
                      </option>
                    ))}
                  </select>
                  <FiChevronDown className="pointer-events-none absolute right-3 top-3.5 text-slate-500" />
                </div>
              </div>

              {selectedVehicle && (
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2 sm:col-span-2 sm:mt-5">
                  <img
                    src={selectedVehicle.mainImageUrl}
                    alt={selectedVehicle.name}
                    className="h-11 w-16 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 text-xs">
                    <p className="truncate font-bold text-navy-900">{selectedVehicle.name}</p>
                    <p className="truncate text-slate-500">
                      {selectedVehicle.seatingCapacity} Seats • {selectedVehicle.transmission}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Customer Name, Mobile Number, Booking Duration Dropdown */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="label-text">Customer Name *</label>
                <div className="relative">
                  <FiUser className="pointer-events-none absolute left-3 top-3.5 text-slate-400" />
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="input-field pl-9"
                    placeholder="Full name"
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Mobile Number *</label>
                <div className="relative">
                  <FiPhone className="pointer-events-none absolute left-3 top-3.5 text-slate-400" />
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={15}
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                    className="input-field pl-9 font-mono"
                    placeholder="10-digit mobile"
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Booking Duration *</label>
                <div className="relative">
                  <select
                    required
                    value={durationChoice}
                    onChange={(e) => setDurationChoice(e.target.value)}
                    className="input-field appearance-none pr-9 font-semibold"
                  >
                    {DURATION_OPTIONS.map((opt) => (
                      <option key={String(opt.days)} value={String(opt.days)}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <FiChevronDown className="pointer-events-none absolute right-3 top-3.5 text-slate-500" />
                </div>
              </div>
            </div>

            {durationChoice === 'custom' && (
              <div className="max-w-xs">
                <label className="label-text">Enter Custom Days *</label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  required
                  value={customDays}
                  onChange={(e) => setCustomDays(e.target.value)}
                  className="input-field font-bold"
                />
              </div>
            )}

            {/* Aadhaar Card or Driving Licence Upload (1 Mandatory Document) */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <label className="label-text">
                Aadhaar Card or Driving Licence Upload (Mandatory) *
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="relative">
                  <select
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    className="input-field appearance-none pr-9 font-semibold"
                  >
                    <option value="aadhaar_card">Aadhaar Card</option>
                    <option value="driving_licence_front">Driving Licence</option>
                  </select>
                  <FiChevronDown className="pointer-events-none absolute right-3 top-3.5 text-slate-500" />
                </div>

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-500 bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900 hover:bg-cyan-50/40">
                  <FiFileText className="shrink-0 text-cyan-600" />
                  <span className="truncate">
                    {identityFile ? identityFile.name : 'Upload Document (JPG / PNG / PDF)'}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    className="hidden"
                    onChange={(e) => setIdentityFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </div>

            {/* Compact Bill + QR Scanner Side-by-Side on Desktop */}
            <div className="grid gap-4 md:grid-cols-2">
              {/* Booking Bill */}
              <div className="flex flex-col justify-between rounded-xl border border-cyan-200 bg-cyan-50/60 p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                      Booking Bill
                    </h2>
                    {quoteLoading && (
                      <span className="text-[11px] font-semibold text-cyan-700">Calculating...</span>
                    )}
                  </div>
                  {quote && (
                    <div className="mt-3 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Vehicle</span>
                        <span className="font-bold text-navy-900">{selectedVehicle?.name}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Duration</span>
                        <span className="font-bold text-navy-900">
                          {effectiveDays} {effectiveDays === 1 ? 'Day' : 'Days'}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Per-Day Amount</span>
                        <span className="font-bold text-navy-900">{formatINR(perDayAmount)}</span>
                      </div>
                    </div>
                  )}
                </div>

                {quote && (
                  <div className="mt-4 flex items-center justify-between border-t border-cyan-200 pt-2.5">
                    <span className="text-xs font-semibold text-slate-600">
                      {effectiveDays} × {formatINR(perDayAmount)}
                    </span>
                    <span className="text-xl font-extrabold text-navy-900">
                      {formatINR(totalAmount)}
                    </span>
                  </div>
                )}
              </div>

              {/* Payment QR Scanner & Screenshot Upload (No Transaction ID field) */}
              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={qrInfo?.qrImageUrl || '/uploads/qr/default-upi-qr.png'}
                    alt="SHIPMAN TOURISM Payment QR"
                    className="h-28 w-28 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1.5"
                  />
                  <div className="min-w-0 text-xs space-y-1">
                    <p className="font-bold text-navy-900">Scan QR &amp; Pay {formatINR(totalAmount)}</p>
                    <p className="truncate font-mono text-[11px] font-semibold text-cyan-800">
                      UPI: {qrInfo?.upiId || '8608898610@okbizaxis'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {qrInfo?.upi1Phone || '8608898610'} ({qrInfo?.upi1Name || 'Thiruarutselvan'})
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-500 bg-cyan-50/40 px-3 py-2.5 text-xs font-semibold text-navy-900 hover:bg-cyan-50">
                    <FiUpload className="shrink-0 text-cyan-600" />
                    <span className="truncate">
                      {paymentScreenshot ? paymentScreenshot.name : 'Upload Payment Screenshot *'}
                    </span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      className="hidden"
                      onChange={(e) => setPaymentScreenshot(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || quoteLoading}
              className="btn-primary w-full py-3 text-base"
            >
              <FiCheckCircle />
              {submitting
                ? 'Submitting Booking & Payment...'
                : 'Submit Booking & Payment for Verification'}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <FiShield className="text-cyan-600" />
              Booking is confirmed and receipt is issued only after Admin payment verification.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
