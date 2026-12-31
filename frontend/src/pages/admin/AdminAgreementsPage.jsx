import React, { useEffect, useState, useCallback } from 'react';
import { jsPDF } from 'jspdf';
import { FiPlus, FiEye, FiDownload, FiPrinter, FiFileText, FiTrash2 } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { Spinner, Modal, Alert, EmptyState } from '../../components/common/UI';
import AdminSettingsTabs from '../../components/common/AdminSettingsTabs';
import { formatINR, formatDate, COMPANY } from '../../utils/format';

export function downloadAgreementPdf(ag) {
  const b = ag.booking || {};
  const v = b.vehicle || {};
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pw = doc.internal.pageSize.getWidth();

  doc.setFillColor(11, 37, 69);
  doc.rect(0, 0, pw, 95, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('SHIPMAN TOURISM — VEHICLE RENTAL AGREEMENT', 40, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Sempatti, Dindigul | Contact: ${COMPANY.phones.join(' / ')} | GST: 33AAACS0000A1Z5`, 40, 64);
  doc.text(`Agreement No: ${ag.agreementNumber} | Booking ID: ${b.bookingCode || ''}`, 40, 80);

  let y = 125;
  doc.setTextColor(11, 37, 69);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('1. BOOKING & VEHICLE INFORMATION', 40, y);
  y += 18;
  const rows = [
    ['From Date & Time', `${formatDate(b.journeyDate)} (${b.pickupTime || '06:30 AM'})`],
    ['To Date & Time', `${formatDate(b.returnDate)} (${b.returnTime || '07:30 PM'})`],
    ['Vehicle Name', `${v.name || '—'} (${v.vehicleType || ''})`],
    ['Registration No', v.registrationNumber || '—'],
    ['Starting Kilometre', `${ag.startingKm || 0} km`],
    ['Rental Days', `${b.rentalDays || 1} Day(s)`],
    ['Vehicle Rental Amount', `Rs. ${Number(b.offerPrice || 0).toLocaleString('en-IN')}`],
    ['Helmet Charges', `Rs. ${Number(b.helmetCharges || 0).toLocaleString('en-IN')}`],
    ['Total Rental Amount', `Rs. ${Number(b.totalRentalPrice || 0).toLocaleString('en-IN')}`],
    ['Advance Paid', `Rs. ${Number(b.advanceAmount || 1000).toLocaleString('en-IN')}`],
    ['Remaining Balance', `Rs. ${Number(b.remainingBalance || 0).toLocaleString('en-IN')}`],
    ['Refundable Deposit', `Rs. ${Number((Number(b.securityDeposit || 0) + Number(b.additionalDeposit || 0))).toLocaleString('en-IN')}`],
  ];
  doc.setFontSize(9.5);
  rows.forEach(([k, val]) => {
    doc.setFont('helvetica', 'bold'); doc.text(k, 45, y);
    doc.setFont('helvetica', 'normal'); doc.text(String(val), 200, y);
    y += 18;
  });

  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('2. CUSTOMER DETAILS', 40, y);
  y += 18;
  const custRows = [
    ['Customer Name', b.customerName || '—'],
    ['Mobile Number', b.mobileNumber || '—'],
    ['Address', ag.customerAddress || '—'],
    ['Staying Place', ag.stayingPlace || b.destination || '—'],
    ['Driving Licence No', ag.drivingLicenceNo || 'Verified Original Presented'],
    ['Aadhaar Number', ag.aadhaarNo || 'Verified Copy Submitted'],
  ];
  doc.setFontSize(9.5);
  custRows.forEach(([k, val]) => {
    doc.setFont('helvetica', 'bold'); doc.text(k, 45, y);
    doc.setFont('helvetica', 'normal'); doc.text(String(val), 200, y);
    y += 18;
  });

  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. DECLARATION & TERMS', 40, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const decl = doc.splitTextToSize(
    'I hereby declare that I am above 21 years of age (or have deposited the additional security amount), hold a valid original driving licence, and will strictly obey all traffic rules and speed limits (80 km/hr for bikes). I take full responsibility for any traffic challans, vehicle damage, or late return hourly charges during the rental period.',
    pw - 80
  );
  doc.text(decl, 40, y);
  y += decl.length * 14 + 30;

  doc.setFont('helvetica', 'bold');
  doc.text(`Customer Signature: ${ag.customerSignature || b.customerName || ''}`, 40, y);
  doc.text('Authorized Signatory (SHIPMAN TOURISM)', pw - 230, y);

  doc.save(`SHIPMAN-Agreement-${ag.agreementNumber}.pdf`);
}

export default function AdminAgreementsPage() {
  const [agreements, setAgreements] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState(null);
  const [msg, setMsg] = useState(null);
  const [form, setForm] = useState({
    bookingId: '',
    startingKm: 0,
    customerAddress: '',
    stayingPlace: '',
    drivingLicenceNo: '',
    aadhaarNo: '',
    customerSignature: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, bRes] = await Promise.all([api.get('/admin/agreements'), api.get('/admin/bookings?limit=50')]);
      setAgreements(aRes.data?.data || []);
      setBookings(bRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/admin/agreements', form);
      setMsg({ type: 'success', text: data.message });
      setModalOpen(false);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDelete = async (ag) => {
    if (!window.confirm(`Delete agreement ${ag.agreementNumber} permanently?`)) return;
    try {
      const { data } = await api.delete(`/admin/agreements/${ag.id}`);
      setMsg({ type: 'success', text: data.message });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-5">
      <AdminSettingsTabs />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold text-navy-900">Vehicle Agreement Management</h2>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <FiPlus /> Generate Agreement
        </button>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      {loading ? (
        <Spinner text="Loading agreements..." />
      ) : agreements.length === 0 ? (
        <EmptyState icon={FiFileText} title="No agreements yet" description="Generate a digital Vehicle Rental Agreement for any booking." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Agreement No</th>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Start KM</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {agreements.map((ag) => (
                  <tr key={ag.id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-navy-900">{ag.agreementNumber}</td>
                    <td className="px-4 py-3 font-mono text-xs text-cyan-700">{ag.booking?.bookingCode}</td>
                    <td className="px-4 py-3 text-xs">{ag.booking?.customerName} ({ag.booking?.mobileNumber})</td>
                    <td className="px-4 py-3 text-xs">{ag.booking?.vehicle?.name}</td>
                    <td className="px-4 py-3 text-xs font-semibold">{ag.startingKm} km</td>
                    <td className="px-4 py-3 text-right space-x-1.5">
                      <button type="button" onClick={() => setViewTarget(ag)} className="btn-outline px-2.5 py-1.5 text-xs"><FiEye /> View</button>
                      <button type="button" onClick={() => downloadAgreementPdf(ag)} className="btn-primary px-2.5 py-1.5 text-xs"><FiDownload /> PDF</button>
                      <button type="button" onClick={() => handleDelete(ag)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50" title="Delete Agreement"><FiTrash2 className="h-3.5 w-3.5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Generate Digital Vehicle Agreement" size="md">
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="label-text">Select Booking *</label>
            <select required className="input-field" value={form.bookingId} onChange={(e) => setForm({ ...form, bookingId: e.target.value })}>
              <option value="">Choose booking...</option>
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>{b.bookingCode} — {b.customerName} ({b.vehicle?.name})</option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label-text">Starting KM</label><input type="number" className="input-field" value={form.startingKm} onChange={(e) => setForm({ ...form, startingKm: e.target.value })} /></div>
            <div><label className="label-text">Staying Place</label><input className="input-field" value={form.stayingPlace} onChange={(e) => setForm({ ...form, stayingPlace: e.target.value })} /></div>
            <div><label className="label-text">Driving Licence No</label><input className="input-field" value={form.drivingLicenceNo} onChange={(e) => setForm({ ...form, drivingLicenceNo: e.target.value })} /></div>
            <div><label className="label-text">Aadhaar No</label><input className="input-field" value={form.aadhaarNo} onChange={(e) => setForm({ ...form, aadhaarNo: e.target.value })} /></div>
          </div>
          <div><label className="label-text">Customer Address</label><input className="input-field" value={form.customerAddress} onChange={(e) => setForm({ ...form, customerAddress: e.target.value })} /></div>
          <div><label className="label-text">Customer Signature Name</label><input className="input-field" value={form.customerSignature} onChange={(e) => setForm({ ...form, customerSignature: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary">Save Agreement</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(viewTarget)} onClose={() => setViewTarget(null)} title={`Agreement – ${viewTarget?.agreementNumber || ''}`} size="lg">
        {viewTarget && (
          <div className="space-y-4">
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => window.print()} className="btn-outline text-xs"><FiPrinter /> Print</button>
              <button type="button" onClick={() => downloadAgreementPdf(viewTarget)} className="btn-primary text-xs"><FiDownload /> Download PDF</button>
            </div>
            <div className="rounded-2xl border border-slate-200 p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-3">
                  <img src="/logo.jpg" alt="Logo" className="h-10 rounded" />
                  <div>
                    <h3 className="text-base font-extrabold text-navy-900">SHIPMAN TOURISM</h3>
                    <p className="text-slate-500">Sempatti, Dindigul • 8608898610 / 9840775651</p>
                  </div>
                </div>
                <span className="font-mono font-bold text-cyan-700">{viewTarget.agreementNumber}</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <p><strong>Customer:</strong> {viewTarget.booking?.customerName}</p>
                <p><strong>Mobile:</strong> {viewTarget.booking?.mobileNumber}</p>
                <p><strong>Vehicle:</strong> {viewTarget.booking?.vehicle?.name} ({viewTarget.booking?.vehicle?.registrationNumber})</p>
                <p><strong>Starting KM:</strong> {viewTarget.startingKm} km</p>
                <p><strong>Dates:</strong> {formatDate(viewTarget.booking?.journeyDate)} → {formatDate(viewTarget.booking?.returnDate)}</p>
                <p><strong>Total Rent:</strong> {formatINR(viewTarget.booking?.totalRentalPrice)} (Deposit: {formatINR(viewTarget.booking?.securityDeposit)})</p>
                <p><strong>DL No:</strong> {viewTarget.drivingLicenceNo || '—'}</p>
                <p><strong>Aadhaar:</strong> {viewTarget.aadhaarNo || '—'}</p>
              </div>
              <p className="rounded-lg bg-slate-50 p-3 text-slate-600">
                <strong>Declaration:</strong> I agree to abide by all traffic rules, speed limits (80 km/hr for bikes), and accept responsibility for any damages or extra charges during the rental period.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
