import React, { useEffect, useState, useCallback } from 'react';
import {
  FiCreditCard,
  FiEye,
  FiDownload,
  FiUpload,
  FiHash,
  FiAlertTriangle,
  FiCheckCircle,
} from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import OfficialPaymentReceipt, {
  downloadOfficialPaymentReceiptPdf,
} from '../../components/booking/OfficialPaymentReceipt';
import { Spinner, StatusBadge, EmptyState, Modal, Alert } from '../../components/common/UI';
import { formatINR, formatDate } from '../../utils/format';

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [receiptTarget, setReceiptTarget] = useState(null);
  const [resubmitTarget, setResubmitTarget] = useState(null);
  const [qrInfo, setQrInfo] = useState(null);
  const [transactionRef, setTransactionRef] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/payments/my-payments');
      setPayments(res.data?.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
    api
      .get('/payments/qr-code')
      .then((res) => setQrInfo(res.data?.data || null))
      .catch(() => {});
  }, [loadPayments]);

  const handleResubmit = async (e) => {
    e.preventDefault();
    if (!resubmitTarget) return;
    if (!transactionRef.trim() && !screenshotFile) {
      setMsg({
        type: 'error',
        text: 'Please upload a payment screenshot or enter your transaction reference ID.',
      });
      return;
    }

    setBusy(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append('bookingId', resubmitTarget.bookingId);
      if (transactionRef.trim()) fd.append('transactionRef', transactionRef.trim());
      if (screenshotFile) fd.append('screenshot', screenshotFile);

      const { data } = await api.post('/payments/submit-proof', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMsg({ type: 'success', text: data.message });
      setResubmitTarget(null);
      setTransactionRef('');
      setScreenshotFile(null);
      loadPayments();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner text="Loading your payments & receipts..." />;

  const totalPaid = payments
    .filter((p) => p.verificationStatus === 'Payment Approved' || p.status === 'Success')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-navy-900">
          My Payments &amp; Receipts
        </h2>
        <div className="rounded-xl bg-navy-900 px-5 py-2.5 text-white">
          <p className="text-[10px] uppercase tracking-wider text-cyan-200">Total Approved Paid</p>
          <p className="text-lg font-extrabold">{formatINR(totalPaid)}</p>
        </div>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      {payments.length === 0 ? (
        <EmptyState
          icon={FiCreditCard}
          title="No payments recorded yet"
          description="Your submitted bus booking payments and approved official PDF receipts will appear here."
        />
      ) : (
        <div className="space-y-4">
          {payments.map((p) => {
            const isApproved = p.verificationStatus === 'Payment Approved';
            const isRejected = p.verificationStatus === 'Payment Rejected';

            return (
              <div key={p.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-cyan-700">
                        {p.booking?.bookingCode}
                      </span>
                      <StatusBadge status={p.verificationStatus || p.status} />
                    </div>
                    <h3 className="text-base font-bold text-navy-900">
                      {p.booking?.vehicle?.name || p.booking?.bus?.name || 'Bike / Car'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Travel: {formatDate(p.booking?.journeyDate)} →{' '}
                      {formatDate(p.booking?.returnDate || p.booking?.journeyDate)} (
                      {p.booking?.rentalDays || p.rentalDays || 1} Days)
                    </p>
                    {p.transactionRef && (
                      <p className="font-mono text-xs text-slate-600">
                        Transaction Ref: <strong>{p.transactionRef}</strong>
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase text-slate-400">Amount</p>
                    <p className="font-display text-xl font-extrabold text-navy-900">
                      {formatINR(p.amount)}
                    </p>
                    {isApproved && (
                      <p className="mt-0.5 font-mono text-[11px] font-bold text-emerald-700">
                        Receipt: {p.receiptNumber}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status-Specific Actions */}
                {isApproved && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
                    <span className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                      <FiCheckCircle className="h-4 w-4" /> Payment Approved — Official PAID
                      Receipt Ready
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setReceiptTarget(p)}
                        className="btn-outline px-3.5 py-1.5 text-xs"
                      >
                        <FiEye /> View Receipt
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadOfficialPaymentReceiptPdf(p)}
                        className="btn-primary px-3.5 py-1.5 text-xs"
                      >
                        <FiDownload /> Download Receipt (PDF)
                      </button>
                    </div>
                  </div>
                )}

                {isRejected && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                    <div className="flex items-start gap-2 text-xs text-rose-800">
                      <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <p className="font-bold">Payment Rejected</p>
                        <p className="mt-0.5">{p.rejectionReason || 'Please re-submit valid payment proof.'}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResubmitTarget(p);
                        setTransactionRef('');
                        setScreenshotFile(null);
                      }}
                      className="btn-primary px-4 py-2 text-xs"
                    >
                      <FiUpload /> Submit Payment Again
                    </button>
                  </div>
                )}

                {!isApproved && !isRejected && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-100 bg-cyan-50/50 px-4 py-2.5 text-xs text-cyan-900">
                    <span>
                      Your payment is currently <strong>{p.verificationStatus || 'Pending'}</strong>.
                      Official PDF receipt will appear here once approved by Admin.
                    </span>
                    <button
                      type="button"
                      onClick={() => setResubmitTarget(p)}
                      className="font-bold text-cyan-700 underline"
                    >
                      Update Proof
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Official Receipt Modal */}
      <Modal
        open={Boolean(receiptTarget)}
        onClose={() => setReceiptTarget(null)}
        title={`Official Payment Receipt – ${receiptTarget?.receiptNumber || ''}`}
        size="lg"
      >
        <OfficialPaymentReceipt payment={receiptTarget} />
      </Modal>

      {/* Resubmit Payment Modal */}
      <Modal
        open={Boolean(resubmitTarget)}
        onClose={() => setResubmitTarget(null)}
        title={`Submit Payment – ${resubmitTarget?.booking?.bookingCode || ''}`}
        size="md"
      >
        {resubmitTarget && (
          <form onSubmit={handleResubmit} className="space-y-4">
            <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
              <img
                src={qrInfo?.qrImageUrl || '/uploads/qr/default-upi-qr.png'}
                alt="UPI QR"
                className="h-44 w-44 rounded-xl border border-slate-200 bg-white object-contain p-2"
              />
              <p className="mt-2 text-xs font-semibold text-navy-900">
                {qrInfo?.instructions || 'Scan the QR Code and complete your payment.'}
              </p>
              <p className="mt-0.5 font-mono text-xs text-cyan-700">
                UPI ID: {qrInfo?.upiId || 'shipmantourism@upi'} • Amount:{' '}
                <strong>{formatINR(resubmitTarget.amount)}</strong>
              </p>
            </div>

            <div>
              <label className="label-text">Transaction Reference ID</label>
              <div className="relative">
                <FiHash className="absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="input-field pl-10 font-mono"
                  placeholder="Enter UTR / Transaction Ref"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Upload Payment Screenshot</label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => setScreenshotFile(e.target.files?.[0] || null)}
                className="input-field"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResubmitTarget(null)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button type="submit" disabled={busy} className="btn-primary">
                {busy ? 'Submitting...' : 'Submit Payment for Verification'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
