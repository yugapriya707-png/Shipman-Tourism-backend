import React from 'react';
import { jsPDF } from 'jspdf';
import { FiPrinter, FiDownload, FiCheckCircle, FiMapPin, FiPhone } from 'react-icons/fi';
import { formatDate, COMPANY } from '../../utils/format';

export function downloadBookingReceiptPdf(booking) {
  if (!booking) return;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner (Navy)
  doc.setFillColor(11, 37, 69);
  doc.rect(0, 0, pageWidth, 110, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('SHIPMAN TOURISM', 40, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(186, 230, 253);
  doc.text('Tourist Bus Rental Booking Receipt', 40, 68);
  doc.text(`${COMPANY.location} | Phone: ${COMPANY.phones.join(' / ')}`, 40, 86);

  // Booking ID Badge on right
  doc.setFillColor(8, 145, 178);
  doc.roundedRect(pageWidth - 210, 30, 170, 50, 6, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text('BOOKING ID', pageWidth - 195, 48);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(String(booking.bookingCode || ''), pageWidth - 195, 68);

  // Body Details
  let y = 145;
  doc.setTextColor(11, 37, 69);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Booking & Travel Summary', 40, y);

  y += 12;
  doc.setDrawColor(226, 232, 240);
  doc.line(40, y, pageWidth - 40, y);

  const rows = [
    ['Booking ID', booking.bookingCode],
    ['Booking Status', booking.bookingStatus || 'Pending'],
    ['Customer Name', booking.customerName],
    ['Phone Number', booking.mobileNumber],
    ['Travel Date', formatDate(booking.journeyDate)],
    ['Trip Duration', `${booking.rentalDays} ${Number(booking.rentalDays) === 1 ? 'Day' : 'Days'}`],
    ['Selected Bus', booking.bus ? `${booking.bus.name} (${booking.bus.category})` : `Bus #${booking.busId}`],
    ['Seating & Type', booking.bus ? `${booking.bus.seatingCapacity} Seats • ${booking.bus.acType} ${booking.bus.seatType}` : 'Tourist Coach'],
    ['Pickup Location', booking.pickupLocation || COMPANY.location],
    ['Issued On', new Date(booking.createdAt || Date.now()).toLocaleString('en-IN')],
  ];

  y += 24;
  rows.forEach(([label, value], idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(40, y - 14, pageWidth - 80, 24, 'F');
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(String(label), 50, y + 2);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(String(value || '—'), 220, y + 2);
    y += 26;
  });

  // Footer note
  y += 24;
  doc.setDrawColor(203, 213, 225);
  doc.line(40, y, pageWidth - 40, y);
  y += 20;
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Thank you for choosing SHIPMAN TOURISM for your group bus travel.', 40, y);
  doc.text(`For assistance, call ${COMPANY.phones.join(' / ')} (${COMPANY.shopTimings}).`, 40, y + 15);

  doc.save(`SHIPMAN-Receipt-${booking.bookingCode || 'booking'}.pdf`);
}

export default function BookingReceipt({ booking, showActions = true }) {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {showActions && (
        <div className="no-print flex flex-wrap items-center justify-end gap-3">
          <button type="button" onClick={handlePrint} className="btn-outline">
            <FiPrinter /> Print Receipt
          </button>
          <button
            type="button"
            onClick={() => downloadBookingReceiptPdf(booking)}
            className="btn-primary"
          >
            <FiDownload /> Download PDF
          </button>
        </div>
      )}

      {/* Printable Receipt Card */}
      <div className="printable-receipt overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        {/* Company Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-navy-900 px-6 py-6 text-white">
          <div className="flex items-center gap-3.5">
            <div className="rounded-xl bg-white p-1.5">
              <img src="/logo.jpg" alt="SHIPMAN TOURISM" className="h-12 w-auto object-contain" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold tracking-tight">
                SHIPMAN TOURISM
              </h2>
              <p className="text-xs text-cyan-200">Official Bus Rental Booking Receipt</p>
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

          <div className="rounded-xl border border-cyan-400/30 bg-navy-950/70 px-4 py-2.5 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Booking ID
            </p>
            <p className="font-mono text-lg font-extrabold text-white">{booking.bookingCode}</p>
          </div>
        </div>

        {/* Status Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-cyan-50/60 px-6 py-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-navy-900">
            <FiCheckCircle className="text-emerald-600" /> Status:{' '}
            <span className="text-cyan-800">{booking.bookingStatus || 'Pending'}</span>
          </span>
          <span className="text-slate-500">
            Issued: {new Date(booking.createdAt || Date.now()).toLocaleString('en-IN')}
          </span>
        </div>

        {/* Receipt Details Grid */}
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Customer Name
            </p>
            <p className="mt-1 text-base font-bold text-navy-900">{booking.customerName}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Phone Number
            </p>
            <p className="mt-1 font-mono text-base font-bold text-navy-900">
              {booking.mobileNumber}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Travel Date
            </p>
            <p className="mt-1 text-base font-bold text-navy-900">
              {formatDate(booking.journeyDate)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Trip Duration
            </p>
            <p className="mt-1 text-base font-bold text-navy-900">
              {booking.rentalDays} {Number(booking.rentalDays) === 1 ? 'Day' : 'Days'}
            </p>
          </div>

          {booking.bus && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:col-span-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Reserved Bus
              </p>
              <p className="mt-1 text-sm font-bold text-navy-900">
                {booking.bus.name} — {booking.bus.category} ({booking.bus.seatingCapacity} Seats,{' '}
                {booking.bus.acType} {booking.bus.seatType})
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-xs text-slate-500">
          <p>
            Please present this Booking ID (<strong>{booking.bookingCode}</strong>) at{' '}
            <strong>{COMPANY.location}</strong> during pickup. For queries, call{' '}
            <strong>{COMPANY.phones.join(' / ')}</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
