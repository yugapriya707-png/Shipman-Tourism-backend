import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiCreditCard, FiAlertTriangle, FiClock, FiFileText } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import DocumentUploadPanel from '../../components/booking/DocumentUploadPanel';
import PaymentModal from '../../components/booking/PaymentModal';
import { Spinner, StatusBadge, Alert, Modal } from '../../components/common/UI';
import { formatINR, formatDate } from '../../utils/format';

export default function BookingDetailPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState(null);
  const [payOpen, setPayOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const fetchBooking = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/bookings/${id}`);
      setBooking(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  const handleCancelRequest = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/bookings/${id}/request-cancellation`, { reason: cancelReason });
      setMsg({ type: 'success', text: data.message });
      setCancelOpen(false);
      fetchBooking();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  if (loading) return <Spinner text="Loading booking details..." />;
  if (error || !booking) return <Alert type="error" message={error || 'Booking not found.'} />;

  const canCancel = !['Completed', 'Cancelled', 'Rejected', 'Cancellation Requested'].includes(booking.bookingStatus);

  return (
    <div className="space-y-6">
      <Link to="/dashboard/bookings" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-600 hover:underline">
        <FiArrowLeft /> Back to My Bookings
      </Link>

      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      {/* Header Card */}
      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-navy-900">{booking.bookingCode}</span>
            <StatusBadge status={booking.bookingStatus} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-navy-900">
            {booking.bus?.name}
          </h2>
          <p className="text-sm text-slate-600">
            {booking.pickupLocation} → <strong>{booking.destination}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {booking.paymentStatus !== 'Fully Paid' && booking.bookingStatus !== 'Cancelled' && (
            <button type="button" onClick={() => setPayOpen(true)} className="btn-primary">
              <FiCreditCard /> Make Payment
            </button>
          )}
          {canCancel && (
            <button type="button" onClick={() => setCancelOpen(true)} className="btn-outline border-rose-300 text-rose-600 hover:bg-rose-50">
              <FiAlertTriangle /> Request Cancellation
            </button>
          )}
        </div>
      </div>

      {/* Trip & Payment Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-3 p-6 text-sm">
          <h3 className="text-base font-bold text-navy-900">Journey Information</h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div><span className="text-slate-500">Journey Date</span><p className="font-bold text-navy-900">{formatDate(booking.journeyDate)} ({booking.pickupTime})</p></div>
            <div><span className="text-slate-500">Return Date</span><p className="font-bold text-navy-900">{formatDate(booking.returnDate)} ({booking.returnTime})</p></div>
            <div><span className="text-slate-500">Duration</span><p className="font-bold text-navy-900">{booking.rentalDays} Day(s)</p></div>
            <div><span className="text-slate-500">Passengers</span><p className="font-bold text-navy-900">{booking.passengersCount} people</p></div>
            <div><span className="text-slate-500">Customer</span><p className="font-bold text-navy-900">{booking.customerName}</p></div>
            <div><span className="text-slate-500">Mobile</span><p className="font-bold text-navy-900">{booking.mobileNumber}</p></div>
          </div>
          {booking.additionalRequirements && (
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <strong>Notes:</strong> {booking.additionalRequirements}
            </div>
          )}
        </div>

        <div className="card space-y-2.5 p-6 text-sm">
          <h3 className="text-base font-bold text-navy-900">Payment Summary</h3>
          <div className="flex justify-between"><span>Original Price</span><span className="line-through text-slate-400">{formatINR(booking.originalPrice)}</span></div>
          <div className="flex justify-between text-emerald-700"><span>Discount</span><span>- {formatINR(booking.discountAmount)}</span></div>
          <div className="flex justify-between font-bold text-navy-900"><span>Total Rental Price</span><span>{formatINR(booking.totalRentalPrice)}</span></div>
          <div className="flex justify-between"><span>Amount Paid So Far</span><span className="font-bold text-emerald-700">{formatINR(booking.amountPaid)}</span></div>
          <div className="flex justify-between text-brandOrange-600 font-bold"><span>Remaining Rental Balance</span><span>{formatINR(booking.remainingBalance)}</span></div>
          <div className="flex justify-between border-t border-slate-100 pt-2">
            <span>Refundable Security Deposit</span>
            <span className="font-bold">{formatINR(Number(booking.securityDeposit) + Number(booking.additionalDeposit))}</span>
          </div>
          {booking.depositRecord && (
            <div className="flex justify-between text-xs text-slate-500">
              <span>Deposit Status</span>
              <StatusBadge status={booking.depositRecord.depositStatus} />
            </div>
          )}
        </div>
      </div>

      {/* Document Upload & Status */}
      <div className="card space-y-4 p-6">
        <h3 className="flex items-center gap-2 text-base font-bold text-navy-900">
          <FiFileText className="text-ocean-600" /> Verification Documents
        </h3>
        {booking.documents?.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-3">
            {booking.documents.map((d) => (
              <div key={d.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold capitalize text-navy-900">{d.documentType.replace(/_/g, ' ')}</span>
                  <StatusBadge status={d.verificationStatus} />
                </div>
                <p className="mt-1 truncate text-slate-500">{d.originalName}</p>
                {d.rejectionReason && <p className="mt-1 text-rose-600">Reason: {d.rejectionReason}</p>}
              </div>
            ))}
          </div>
        )}
        <DocumentUploadPanel bookingId={booking.id} existingDocs={booking.documents || []} onUploaded={fetchBooking} />
      </div>

      {/* Status Timeline */}
      {booking.statusHistory?.length > 0 && (
        <div className="card p-6">
          <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-navy-900">
            <FiClock className="text-brandOrange-500" /> Booking Timeline
          </h3>
          <div className="space-y-3 border-l-2 border-ocean-200 pl-4">
            {booking.statusHistory.map((h) => (
              <div key={h.id} className="text-xs">
                <p className="font-bold text-navy-900">{h.newStatus}</p>
                {h.note && <p className="text-slate-600">{h.note}</p>}
                <p className="text-[11px] text-slate-400">{new Date(h.createdAt).toLocaleString('en-IN')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <PaymentModal open={payOpen} onClose={() => setPayOpen(false)} booking={booking} onPaid={fetchBooking} />

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Request Cancellation" size="sm">
        <form onSubmit={handleCancelRequest} className="space-y-4">
          <Alert
            type="warning"
            message={`Please note: The advance payment of ${formatINR(booking.advanceAmount)} is strictly non-refundable upon cancellation.`}
          />
          <div>
            <label className="label-text">Reason for Cancellation *</label>
            <textarea
              required
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="input-field"
              placeholder="Briefly tell us why you need to cancel..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCancelOpen(false)} className="btn-outline">Close</button>
            <button type="submit" className="btn-primary bg-rose-600 hover:bg-rose-700">Submit Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
