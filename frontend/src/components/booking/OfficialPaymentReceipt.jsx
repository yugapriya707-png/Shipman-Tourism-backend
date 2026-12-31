import React from 'react';
import { jsPDF } from 'jspdf';
import { FiPrinter, FiDownload, FiCheckCircle, FiMapPin, FiPhone, FiShield } from 'react-icons/fi';
import { formatINR, formatDate, COMPANY } from '../../utils/format';

export function downloadOfficialPaymentReceiptPdf(payment) {
  if (!payment || payment.verificationStatus !== 'Payment Approved') return;
  const booking = payment.booking || {};
  const bus = booking.vehicle || booking.bus || {};
  const rentalDays = Number(payment.rentalDays || booking.rentalDays || 1);
  const totalPaid = Number(payment.amount || booking.totalRentalPrice || 0);
  const pricePerDay = Number(payment.pricePerDay || Math.round((totalPaid / Math.max(1, rentalDays)) * 100) / 100);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner (Navy)
  doc.setFillColor(11, 37, 69);
  doc.rect(0, 0, pageWidth, 115, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('SHIPMAN TOURISM', 40, 45);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(186, 230, 253);
  doc.text('OFFICIAL BUS RENTAL PAYMENT RECEIPT', 40, 65);
  doc.text(`${COMPANY.location} | Phone: ${COMPANY.phones.join(' / ')}`, 40, 83);

  // PAID Stamp & Receipt No
  doc.setFillColor(16, 185, 129);
  doc.roundedRect(pageWidth - 195, 26, 155, 62, 6, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('STATUS: PAID', pageWidth - 180, 48);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Receipt: ${payment.receiptNumber}`, pageWidth - 180, 68);

  let y = 145;
  doc.setTextColor(11, 37, 69);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Payment & Booking Details', 40, y);

  y += 10;
  doc.setDrawColor(226, 232, 240);
  doc.line(40, y, pageWidth - 40, y);

  const rows = [
    ['Receipt Number', payment.receiptNumber],
    ['Booking ID', booking.bookingCode || `#${payment.bookingId}`],
    ['Customer Name', booking.customerName || payment.customer?.fullName || '—'],
    ['Customer Phone', booking.mobileNumber || payment.customer?.phone || '—'],
    ['Vehicle Details', bus.name ? `${bus.name} (${bus.category}, ${bus.seatingCapacity} Seats, ${bus.transmission || bus.acType || ''})` : 'Bike / Car'],
    ['Booking Start Date', formatDate(booking.journeyDate)],
    ['Booking End Date', formatDate(booking.returnDate || booking.journeyDate)],
    ['Total Rental Days', `${rentalDays} ${rentalDays === 1 ? 'Day' : 'Days'}`],
    ['Price Per Day', `Rs. ${pricePerDay.toLocaleString('en-IN')}`],
    ['Total Amount Paid', `Rs. ${totalPaid.toLocaleString('en-IN')}`],
    ['Payment Date', new Date(payment.paidAt || payment.approvedAt || payment.createdAt).toLocaleString('en-IN')],
    ['Payment Status', 'PAID'],
    ['Transaction Ref', payment.transactionRef || payment.gatewayPaymentId || 'UPI QR Verified'],
    ['Admin Approval', `Approved by ${payment.approvedByName || 'Administrator'} on ${new Date(payment.approvedAt || payment.paidAt || Date.now()).toLocaleDateString('en-IN')}`],
  ];

  y += 22;
  rows.forEach(([label, value], idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(40, y - 14, pageWidth - 80, 23, 'F');
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(String(label), 50, y + 2);

    doc.setFont('helvetica', idx === 9 || idx === 11 ? 'bold' : 'normal');
    doc.setTextColor(idx === 11 ? 5 : 15, idx === 11 ? 150 : 23, idx === 11 ? 105 : 42);
    doc.text(String(value || '—'), 210, y + 2);
    y += 24;
  });

  y += 20;
  doc.setDrawColor(203, 213, 225);
  doc.line(40, y, pageWidth - 40, y);
  y += 18;
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('This is an official computer-generated payment receipt from SHIPMAN TOURISM.', 40, y);
  doc.text(`Pickup Hub: ${COMPANY.location} | Helpline: ${COMPANY.phones.join(' / ')}`, 40, y + 14);

  doc.save(`SHIPMAN-Payment-Receipt-${payment.receiptNumber}.pdf`);
}

export default function OfficialPaymentReceipt({ payment, showActions = true }) {
  if (!payment || payment.verificationStatus !== 'Payment Approved') return null;
  const booking = payment.booking || {};
  const bus = booking.vehicle || booking.bus || {};
  const rentalDays = Number(payment.rentalDays || booking.rentalDays || 1);
  const totalPaid = Number(payment.amount || booking.totalRentalPrice || 0);
  const pricePerDay = Number(payment.pricePerDay || Math.round((totalPaid / Math.max(1, rentalDays)) * 100) / 100);

  return (
    <div className="space-y-4">
      {showActions && (
        <div className="no-print flex flex-wrap items-center justify-end gap-3">
          <button type="button" onClick={() => window.print()} className="btn-outline">
            <FiPrinter /> Print Receipt
          </button>
          <button
            type="button"
            onClick={() => downloadOfficialPaymentReceiptPdf(payment)}
            className="btn-primary"
          >
            <FiDownload /> Download Receipt (PDF)
          </button>
        </div>
      )}

      <div className="printable-receipt overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-navy-900 px-6 py-6 text-white">
          <div className="flex items-center gap-3.5">
            <div className="rounded-xl bg-white p-1.5">
              <img src="/logo.jpg" alt="SHIPMAN TOURISM" className="h-12 w-auto object-contain" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold">SHIPMAN TOURISM</h2>
              <p className="text-xs text-cyan-200">Official Payment Receipt</p>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <FiMapPin className="text-cyan-400" /> {COMPANY.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <FiPhone className="text-cyan-400" /> {COMPANY.phones.join(' / ')}
                </span>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-400/40 bg-emerald-600/20 px-4 py-2.5 text-right">
            <span className="inline-block rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
              PAID
            </span>
            <p className="mt-1 font-mono text-sm font-extrabold text-white">
              {payment.receiptNumber}
            </p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid gap-3 p-6 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-400">Receipt Number</p>
            <p className="mt-0.5 font-mono font-bold text-navy-900">{payment.receiptNumber}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-400">Booking ID</p>
            <p className="mt-0.5 font-mono font-bold text-cyan-700">{booking.bookingCode}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-400">Customer Name</p>
            <p className="mt-0.5 font-bold text-navy-900">
              {booking.customerName || payment.customer?.fullName}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-400">Customer Phone</p>
            <p className="mt-0.5 font-mono font-bold text-navy-900">
              {booking.mobileNumber || payment.customer?.phone}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 sm:col-span-2">
            <p className="text-[11px] font-bold uppercase text-slate-400">Vehicle Details</p>
            <p className="mt-0.5 font-bold text-navy-900">
              {bus.name} — {bus.category} ({bus.seatingCapacity} Seats, {bus.transmission || bus.acType})
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-400">Booking Dates</p>
            <p className="mt-0.5 font-bold text-navy-900">
              {formatDate(booking.journeyDate)} → {formatDate(booking.returnDate || booking.journeyDate)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-400">Rental Duration &amp; Rate</p>
            <p className="mt-0.5 font-bold text-navy-900">
              {rentalDays} {rentalDays === 1 ? 'Day' : 'Days'} × {formatINR(pricePerDay)} / day
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
            <p className="text-[11px] font-bold uppercase text-emerald-700">Total Amount Paid</p>
            <p className="mt-0.5 text-lg font-extrabold text-emerald-800">{formatINR(totalPaid)}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-400">Payment Date</p>
            <p className="mt-0.5 font-bold text-navy-900">
              {new Date(payment.paidAt || payment.approvedAt || payment.createdAt).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
            <FiCheckCircle /> Payment Status: PAID
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FiShield className="text-cyan-600" />
            Approved by <strong>{payment.approvedByName || 'Administrator'}</strong>
            {payment.approvedAt && ` on ${new Date(payment.approvedAt).toLocaleDateString('en-IN')}`}
          </span>
        </div>
      </div>
    </div>
  );
}
