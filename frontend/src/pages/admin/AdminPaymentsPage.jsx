import React, { useEffect, useState, useCallback } from 'react';
import {
  FiSearch,
  FiCheck,
  FiX,
  FiEye,
  FiDownload,
  FiUpload,
  FiImage,
  FiTrash2,
} from 'react-icons/fi';
import api, { getErrorMessage, buildPaymentScreenshotUrl, buildDocumentUrl } from '../../services/api';
import OfficialPaymentReceipt, {
  downloadOfficialPaymentReceiptPdf,
} from '../../components/booking/OfficialPaymentReceipt';
import { Spinner, StatusBadge, Pagination, Modal, Alert } from '../../components/common/UI';
import { formatINR, formatDate } from '../../utils/format';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({
    totalCollected: 0,
    totalPendingBalance: 0,
    totalDepositsHeld: 0,
  });
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  // QR Code Config state
  const [qrConfig, setQrConfig] = useState({
    upiId: '',
    accountName: '',
    instructions: '',
    qrImageUrl: '',
  });
  const [qrFile, setQrFile] = useState(null);
  const [qrSaving, setQrSaving] = useState(false);

  // Modals
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [receiptTarget, setReceiptTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set('search', search);
      if (verificationStatus !== 'All') params.set('verificationStatus', verificationStatus);
      const res = await api.get(`/admin/payments?${params.toString()}`);
      setPayments(res.data?.data || []);
      setSummary(res.data?.summary || { totalCollected: 0, totalPendingBalance: 0, totalDepositsHeld: 0 });
      setMeta(res.data?.meta || null);
    } finally {
      setLoading(false);
    }
  }, [page, search, verificationStatus]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  useEffect(() => {
    api
      .get('/payments/qr-code')
      .then((res) => {
        if (res.data?.data) setQrConfig(res.data.data);
      })
      .catch(() => {});
  }, []);

  const handleSaveQr = async (e) => {
    e.preventDefault();
    setQrSaving(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append('upiId', qrConfig.upiId);
      fd.append('accountName', qrConfig.accountName);
      fd.append('instructions', qrConfig.instructions);
      if (qrFile) fd.append('qrImage', qrFile);

      const { data } = await api.post('/admin/payments/qr-code', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setQrConfig(data.data);
      setQrFile(null);
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setQrSaving(false);
    }
  };

  const handleApprove = async (payment) => {
    setBusyId(payment.id);
    setMsg(null);
    try {
      const { data } = await api.put(`/admin/payments/${payment.id}/approve`);
      setMsg({ type: 'success', text: data.message });
      loadPayments();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setBusyId(rejectTarget.id);
    setMsg(null);
    try {
      const { data } = await api.put(`/admin/payments/${rejectTarget.id}/reject`, {
        rejectionReason,
      });
      setMsg({ type: 'success', text: data.message });
      setRejectTarget(null);
      setRejectionReason('');
      loadPayments();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeletePayment = async (p) => {
    if (!window.confirm(`Delete payment record ${p.receiptNumber || p.id} permanently?`)) return;
    try {
      const { data } = await api.delete(`/admin/payments/${p.id}`);
      setMsg({ type: 'success', text: data.message });
      loadPayments();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-extrabold text-navy-900">Payment Management</h2>

      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Total Collected</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700">
            {formatINR(summary.totalCollected)}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Pending Balances</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-cyan-700">
            {formatINR(summary.totalPendingBalance)}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Deposits Collected</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy-900">
            {formatINR(summary.totalDepositsHeld)}
          </p>
        </div>
      </div>

      {/* Admin UPI QR Code Configuration */}
      <form onSubmit={handleSaveQr} className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-navy-900">UPI QR Code Settings</h3>
            <p className="text-xs text-slate-500">
              Upload the QR code image displayed to customers during booking payment.
            </p>
          </div>
          <button type="submit" disabled={qrSaving} className="btn-navy px-4 py-2 text-xs">
            <FiUpload /> {qrSaving ? 'Saving...' : 'Update QR Settings'}
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-4 md:items-center">
          <div className="flex items-center gap-3">
            <img
              src={qrConfig.qrImageUrl || '/uploads/qr/default-upi-qr.png'}
              alt="UPI QR"
              className="h-20 w-20 rounded-xl border border-slate-200 bg-white object-contain p-1"
            />
            <label className="cursor-pointer rounded-xl border border-dashed border-cyan-400 bg-cyan-50/40 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-cyan-50">
              {qrFile ? qrFile.name : 'Upload QR Image'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => setQrFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          <div>
            <label className="label-text">UPI ID</label>
            <input
              value={qrConfig.upiId || ''}
              onChange={(e) => setQrConfig({ ...qrConfig, upiId: e.target.value })}
              className="input-field font-mono text-xs"
              placeholder="shipmantourism@upi"
            />
          </div>
          <div>
            <label className="label-text">Account Name</label>
            <input
              value={qrConfig.accountName || ''}
              onChange={(e) => setQrConfig({ ...qrConfig, accountName: e.target.value })}
              className="input-field text-xs"
              placeholder="SHIPMAN TOURISM"
            />
          </div>
          <div>
            <label className="label-text">Payment Instruction</label>
            <input
              value={qrConfig.instructions || ''}
              onChange={(e) => setQrConfig({ ...qrConfig, instructions: e.target.value })}
              className="input-field text-xs"
              placeholder="Scan the QR Code and complete your payment."
            />
          </div>
        </div>
      </form>

      {/* Search & Filter */}
      <div className="card flex flex-wrap gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <FiSearch className="absolute left-3.5 top-3.5 text-slate-400" />
          <input
            placeholder="Search receipt no, transaction ref, or order ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input-field pl-10"
          />
        </div>
        <select
          className="input-field w-52"
          value={verificationStatus}
          onChange={(e) => {
            setVerificationStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Verification Statuses</option>
          <option value="Payment Pending">Payment Pending</option>
          <option value="Payment Submitted">Payment Submitted</option>
          <option value="Under Verification">Under Verification</option>
          <option value="Payment Approved">Payment Approved</option>
          <option value="Payment Rejected">Payment Rejected</option>
        </select>
      </div>

      {/* Payments Table */}
      {loading ? (
        <Spinner text="Loading payment submissions..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking &amp; Receipt</th>
                  <th className="px-4 py-3">Customer &amp; Mobile</th>
                  <th className="px-4 py-3">Vehicle &amp; Duration</th>
                  <th className="px-4 py-3">Total Amount</th>
                  <th className="px-4 py-3">Aadhaar / DL</th>
                  <th className="px-4 py-3">Payment Proof</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-xs">
                      <p className="font-mono font-bold text-cyan-700">{p.booking?.bookingCode}</p>
                      <p className="font-mono text-[11px] text-slate-500">{p.receiptNumber}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-bold text-navy-900">
                        {p.booking?.customerName || p.customer?.fullName}
                      </p>
                      <p className="font-mono text-slate-500">
                        {p.booking?.mobileNumber || p.customer?.phone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-navy-900">{p.booking?.vehicle?.name || 'Vehicle'}</p>
                      <p className="text-slate-500">
                        {p.booking?.rentalDays || p.rentalDays || 1} Day(s)
                      </p>
                    </td>
                    <td className="px-4 py-3 font-extrabold text-navy-900">
                      {formatINR(p.amount)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {p.booking?.documents?.length > 0 ? (
                        p.booking.documents.map((doc) => (
                          <a
                            key={doc.id}
                            href={buildDocumentUrl(doc.id)}
                            target="_blank"
                            rel="noreferrer"
                            className="block font-semibold text-cyan-700 underline"
                          >
                            {doc.documentType === 'aadhaar_card' ? 'View Aadhaar' : 'View Licence'}
                          </a>
                        ))
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {p.transactionRef && (
                        <p className="font-mono font-semibold text-slate-700">
                          Ref: {p.transactionRef}
                        </p>
                      )}
                      {p.screenshotFilename ? (
                        <a
                          href={buildPaymentScreenshotUrl(p.id)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-cyan-700 underline"
                        >
                          <FiImage className="h-3.5 w-3.5" /> View Screenshot
                        </a>
                      ) : (
                        !p.transactionRef && <span className="text-slate-400">No proof yet</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.verificationStatus || p.status} />
                      {p.rejectionReason && (
                        <p className="mt-1 max-w-[160px] truncate text-[11px] text-rose-600" title={p.rejectionReason}>
                          {p.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {p.verificationStatus === 'Payment Approved' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setReceiptTarget(p)}
                              className="btn-outline px-2.5 py-1.5 text-xs"
                            >
                              <FiEye /> View Receipt
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadOfficialPaymentReceiptPdf(p)}
                              className="btn-primary px-2.5 py-1.5 text-xs"
                            >
                              <FiDownload /> PDF
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={busyId === p.id}
                              onClick={() => handleApprove(p)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                            >
                              <FiCheck /> Approve
                            </button>
                            <button
                              type="button"
                              disabled={busyId === p.id}
                              onClick={() => {
                                setRejectTarget(p);
                                setRejectionReason('');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
                            >
                              <FiX /> Reject
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeletePayment(p)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete Payment"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <Pagination meta={meta} onPageChange={setPage} />
          </div>
        </div>
      )}

      {/* Reject Payment Modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject Payment – ${rejectTarget?.booking?.bookingCode || ''}`}
        size="sm"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <p className="text-xs text-slate-600">
            Provide a reason so the customer can correct and re-submit their payment proof.
          </p>
          <div>
            <label className="label-text">Rejection Reason *</label>
            <textarea
              required
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="input-field"
              placeholder="e.g. Transaction reference not found / unclear screenshot."
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRejectTarget(null)} className="btn-outline">
              Cancel
            </button>
            <button
              type="submit"
              disabled={busyId === rejectTarget?.id}
              className="btn-primary bg-rose-600 hover:bg-rose-700"
            >
              Reject Payment
            </button>
          </div>
        </form>
      </Modal>

      {/* Official Receipt Modal */}
      <Modal
        open={Boolean(receiptTarget)}
        onClose={() => setReceiptTarget(null)}
        title={`Official Payment Receipt – ${receiptTarget?.receiptNumber || ''}`}
        size="lg"
      >
        <OfficialPaymentReceipt payment={receiptTarget} />
      </Modal>
    </div>
  );
}
