import React, { useEffect, useState, useCallback } from 'react';
import { FiSearch, FiEye, FiFileText, FiCheck, FiX, FiPrinter, FiDownload, FiTrash2 } from 'react-icons/fi';
import api, { getErrorMessage, buildDocumentUrl } from '../../services/api';
import BookingReceipt, { downloadBookingReceiptPdf } from '../../components/booking/BookingReceipt';
import { Spinner, StatusBadge, Modal, Alert, Pagination } from '../../components/common/UI';
import { formatINR, formatDate } from '../../utils/format';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  const [selected, setSelected] = useState(null);
  const [docs, setDocs] = useState([]);
  const [statusForm, setStatusForm] = useState({ bookingStatus: '', adminNotes: '', depositStatus: '' });

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.set('search', search);
      if (status !== 'All') params.set('status', status);
      const { data } = await api.get(`/admin/bookings?${params.toString()}`);
      setBookings(data.data || []);
      setMeta(data.meta || null);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleDeleteBooking = async (b) => {
    if (!window.confirm(`Delete booking ${b.bookingCode} (${b.customerName}) permanently?`)) return;
    try {
      const { data } = await api.delete(`/admin/bookings/${b.id}`);
      setMsg({ type: 'success', text: data.message });
      loadBookings();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const openDetails = async (booking) => {
    setSelected(booking);
    setStatusForm({
      bookingStatus: booking.bookingStatus,
      adminNotes: booking.adminNotes || '',
      depositStatus: booking.depositRecord?.depositStatus || 'Pending',
    });
    try {
      const { data } = await api.get(`/admin/bookings/${booking.id}/documents`);
      setDocs(data.data?.documents || []);
    } catch {
      setDocs([]);
    }
  };

  const handleStatusSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/admin/bookings/${selected.id}/status`, statusForm);
      setMsg({ type: 'success', text: data.message });
      setSelected(null);
      loadBookings();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const verifyDoc = async (docId, verificationStatus) => {
    try {
      await api.put(`/admin/documents/${docId}/verify`, { verificationStatus });
      const { data } = await api.get(`/admin/bookings/${selected.id}/documents`);
      setDocs(data.data?.documents || []);
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl font-extrabold text-navy-900">Booking Management</h2>

      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      <div className="card flex flex-wrap gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <FiSearch className="absolute left-3.5 top-3.5 text-slate-400" />
          <input
            placeholder="Search booking code, customer, phone, destination..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-10"
          />
        </div>
        <select
          className="input-field w-48"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          <option value="All">All Statuses</option>
          <option>Pending</option>
          <option>Approved</option>
          <option>Confirmed</option>
          <option>In Progress</option>
          <option>Completed</option>
          <option>Cancellation Requested</option>
          <option>Cancelled</option>
          <option>Rejected</option>
        </select>
      </div>

      {loading ? (
        <Spinner text="Loading bookings..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Phone Number</th>
                  <th className="px-4 py-3">Bus</th>
                  <th className="px-4 py-3">Travel Date</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-navy-900">{b.bookingCode}</td>
                    <td className="px-4 py-3 text-xs font-bold text-navy-900">{b.customerName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{b.mobileNumber}</td>
                    <td className="px-4 py-3 text-xs font-medium">{b.vehicle?.name || b.bus?.name}</td>
                    <td className="px-4 py-3 text-xs">{formatDate(b.journeyDate)}</td>
                    <td className="px-4 py-3 text-xs font-semibold">
                      {b.rentalDays} {Number(b.rentalDays) === 1 ? 'Day' : 'Days'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.bookingStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => downloadBookingReceiptPdf(b)}
                          className="rounded-lg border border-slate-200 p-1.5 text-cyan-700 hover:bg-cyan-50"
                          title="Download PDF Receipt"
                        >
                          <FiDownload className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => openDetails(b)} className="btn-outline px-3 py-1.5 text-xs">
                          <FiEye /> Manage
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBooking(b)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete Booking"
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

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Manage Booking – ${selected?.bookingCode}`} size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-100 bg-cyan-50/60 px-4 py-3 text-xs">
              <span className="font-semibold text-navy-900">
                Receipt Actions for <strong>{selected.bookingCode}</strong>
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-outline px-3 py-1.5 text-xs"
                >
                  <FiPrinter /> Print
                </button>
                <button
                  type="button"
                  onClick={() => downloadBookingReceiptPdf(selected)}
                  className="btn-primary px-3 py-1.5 text-xs"
                >
                  <FiDownload /> Download PDF
                </button>
              </div>
            </div>

            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-3">
              <div><span className="text-slate-500">Customer Name</span><p className="font-bold text-navy-900">{selected.customerName}</p></div>
              <div><span className="text-slate-500">Phone Number</span><p className="font-mono font-bold text-navy-900">{selected.mobileNumber}</p></div>
              <div><span className="text-slate-500">Travel Date</span><p className="font-bold text-navy-900">{formatDate(selected.journeyDate)}</p></div>
              <div><span className="text-slate-500">Trip Duration</span><p className="font-bold text-navy-900">{selected.rentalDays} Day(s)</p></div>
              <div><span className="text-slate-500">Vehicle</span><p className="font-bold text-navy-900">{selected.vehicle?.name || selected.bus?.name}</p></div>
              <div><span className="text-slate-500">Total Rental</span><p className="font-bold text-navy-900">{formatINR(selected.totalRentalPrice)}</p></div>
            </div>

            {/* Secure Documents Review */}
            <div>
              <h4 className="mb-2 text-sm font-bold text-navy-900">Uploaded Identity Documents (Secure Admin Access)</h4>
              {docs.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                  No documents uploaded yet by customer.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3">
                  {docs.map((d) => (
                    <div key={d.id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-2">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold capitalize text-navy-900">{d.documentType.replace(/_/g, ' ')}</span>
                        <StatusBadge status={d.verificationStatus} />
                      </div>
                      <a
                        href={buildDocumentUrl(d.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="block truncate font-semibold text-ocean-600 underline"
                      >
                        View File ({d.originalName})
                      </a>
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => verifyDoc(d.id, 'Verified')} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 py-1 text-[11px] font-bold text-white hover:bg-emerald-700">
                          <FiCheck /> Verify
                        </button>
                        <button type="button" onClick={() => verifyDoc(d.id, 'Rejected')} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-rose-600 py-1 text-[11px] font-bold text-white hover:bg-rose-700">
                          <FiX /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Update Status Form */}
            <form onSubmit={handleStatusSave} className="space-y-3 border-t border-slate-200 pt-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label-text">Booking Status</label>
                  <select className="input-field" value={statusForm.bookingStatus} onChange={(e) => setStatusForm({ ...statusForm, bookingStatus: e.target.value })}>
                    <option>Pending</option>
                    <option>Approved</option>
                    <option>Confirmed</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                    <option>Rejected</option>
                    <option>Cancellation Requested</option>
                    <option>Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Security Deposit Status</label>
                  <select className="input-field" value={statusForm.depositStatus} onChange={(e) => setStatusForm({ ...statusForm, depositStatus: e.target.value })}>
                    <option>Pending</option>
                    <option>Collected</option>
                    <option>Partially Refunded</option>
                    <option>Refunded</option>
                    <option>Forfeited</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label-text">Admin Notes</label>
                <textarea rows={2} className="input-field" value={statusForm.adminNotes} onChange={(e) => setStatusForm({ ...statusForm, adminNotes: e.target.value })} placeholder="Verification note or pickup instructions..." />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelected(null)} className="btn-outline">Close</button>
                <button type="submit" className="btn-primary">Update Booking</button>
              </div>
            </form>
          </div>
        )}
      </Modal>
      {selected && (
        <div className="hidden print:block">
          <BookingReceipt booking={selected} showActions={false} />
        </div>
      )}
    </div>
  );
}
