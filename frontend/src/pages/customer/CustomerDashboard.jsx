import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiAward,
  FiXCircle,
  FiArrowRight,
  FiCreditCard,
  FiFileText,
  FiUser,
  FiPhone,
  FiMail,
} from 'react-icons/fi';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Spinner, StatusBadge } from '../../components/common/UI';
import { formatINR, formatDate } from '../../utils/format';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/bookings/my-bookings?limit=30')
      .then((res) => setBookings(res.data?.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading your dashboard..." />;

  const stats = [
    { label: 'My Bookings', value: bookings.length, icon: FiCalendar, color: 'bg-navy-900 text-white' },
    { label: 'Pending', value: bookings.filter((b) => b.bookingStatus === 'Pending').length, icon: FiClock, color: 'bg-amber-500 text-white' },
    { label: 'Confirmed', value: bookings.filter((b) => ['Approved', 'Confirmed', 'In Progress'].includes(b.bookingStatus)).length, icon: FiCheckCircle, color: 'bg-cyan-600 text-white' },
    { label: 'Completed', value: bookings.filter((b) => b.bookingStatus === 'Completed').length, icon: FiAward, color: 'bg-emerald-600 text-white' },
    { label: 'Cancelled', value: bookings.filter((b) => ['Cancelled', 'Rejected', 'Cancellation Requested'].includes(b.bookingStatus)).length, icon: FiXCircle, color: 'bg-rose-600 text-white' },
  ];

  return (
    <div className="space-y-6">
      {/* User Profile Summary */}
      <div className="card flex flex-wrap items-center justify-between gap-4 border-cyan-100 bg-gradient-to-r from-navy-900 to-cyan-800 p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-cyan-300">
            <FiUser className="h-7 w-7" />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold">{user?.fullName || 'Traveller'}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-cyan-100">
              <span className="flex items-center gap-1">
                <FiPhone /> {user?.countryCode || '+91'} {user?.phone}
              </span>
              {user?.email && (
                <span className="flex items-center gap-1">
                  <FiMail /> {user.email}
                </span>
              )}
            </div>
          </div>
        </div>
        <Link
          to="/dashboard/profile"
          className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
        >
          Edit Personal Info →
        </Link>
      </div>

      {/* 5 Status Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="card flex items-center gap-3.5 p-4">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${s.color}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{s.label}</p>
              <p className="font-display text-2xl font-extrabold text-navy-900">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link to="/vehicles" className="card flex items-center justify-between p-5 transition hover:border-cyan-400">
          <div>
            <p className="font-bold text-navy-900">Book a Bike or Car</p>
            <p className="text-xs text-slate-500">Scooters, Bikes, 5 &amp; 7 Seater Cars</p>
          </div>
          <FiArrowRight className="text-cyan-600" />
        </Link>
        <Link to="/dashboard/documents" className="card flex items-center justify-between p-5 transition hover:border-cyan-400">
          <div className="flex items-center gap-3">
            <FiFileText className="h-5 w-5 text-cyan-600" />
            <div>
              <p className="font-bold text-navy-900">My Documents</p>
              <p className="text-xs text-slate-500">Check verification status</p>
            </div>
          </div>
          <FiArrowRight className="text-slate-400" />
        </Link>
        <Link to="/dashboard/payments" className="card flex items-center justify-between p-5 transition hover:border-cyan-400">
          <div className="flex items-center gap-3">
            <FiCreditCard className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="font-bold text-navy-900">Payments &amp; Deposit</p>
              <p className="text-xs text-slate-500">View receipts &amp; balances</p>
            </div>
          </div>
          <FiArrowRight className="text-slate-400" />
        </Link>
      </div>

      {/* Recent Bookings */}
      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900">Recent Bookings &amp; Status Tracking</h2>
          <Link to="/dashboard/bookings" className="text-sm font-semibold text-cyan-700 hover:underline">
            View All →
          </Link>
        </div>
        {bookings.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            You haven&apos;t made any bookings yet.{' '}
            <Link to="/buses" className="font-bold text-cyan-700 underline">
              Explore our buses
            </Link>
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Booking ID</th>
                  <th className="py-2.5 pr-4">Bus</th>
                  <th className="py-2.5 pr-4">Journey</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5 pr-4">Payment</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.slice(0, 6).map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-navy-900">{b.bookingCode}</td>
                    <td className="py-3 pr-4 font-medium">{b.vehicle?.name || b.bus?.name}</td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {b.destination}
                      <span className="block text-slate-400">{formatDate(b.journeyDate)}</span>
                    </td>
                    <td className="py-3 pr-4 font-bold">{formatINR(b.totalRentalPrice)}</td>
                    <td className="py-3 pr-4"><StatusBadge status={b.paymentStatus} /></td>
                    <td className="py-3 pr-4"><StatusBadge status={b.bookingStatus} /></td>
                    <td className="py-3">
                      <Link to={`/dashboard/bookings/${b.id}`} className="text-xs font-bold text-cyan-700 hover:underline">
                        Track / Cancel
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
