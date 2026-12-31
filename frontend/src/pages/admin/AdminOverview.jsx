import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiTruck, FiCalendar, FiClock, FiCheckCircle, FiXCircle, FiAward, FiDollarSign } from 'react-icons/fi';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../../services/api';
import { Spinner, StatusBadge } from '../../components/common/UI';
import { formatINR, formatDate } from '../../utils/format';

const STATUS_COLORS = ['#f59e0b', '#06b6d4', '#10b981', '#ef4444'];

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setStats(res.data?.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner size="lg" text="Loading admin metrics..." />;
  if (!stats) return null;

  const cards = [
    { label: 'Total Customers', value: stats.totalCustomers, icon: FiUsers, color: 'bg-navy-900' },
    { label: 'Total Bikes', value: stats.totalBikes, icon: FiTruck, color: 'bg-cyan-600' },
    { label: 'Total Cars', value: stats.totalCars, icon: FiTruck, color: 'bg-indigo-600' },
    { label: 'Available Vehicles', value: stats.availableVehicles, icon: FiCheckCircle, color: 'bg-emerald-600' },
    { label: 'Total Bookings', value: stats.totalBookings, icon: FiCalendar, color: 'bg-navy-800' },
    { label: 'Pending Bookings', value: stats.pendingBookings, icon: FiClock, color: 'bg-amber-500' },
    { label: 'Confirmed Bookings', value: stats.confirmedBookings, icon: FiCheckCircle, color: 'bg-teal-600' },
    { label: 'Completed / Cancelled', value: `${stats.completedBookings} / ${stats.cancelledBookings}`, icon: FiAward, color: 'bg-rose-600' },
  ];

  const pieData = (stats.statusDistribution || []).filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-gradient-to-br from-navy-900 to-cyan-700 p-6 text-white shadow-card">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-200">
            <FiDollarSign /> Total Collected Revenue
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold">{formatINR(stats.totalRevenue)}</p>
        </div>
        <div className="card p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Rental Balances</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-cyan-700">{formatINR(stats.pendingBalances)}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card flex items-center gap-4 p-5">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-white ${c.color}`}>
              <c.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">{c.label}</p>
              <p className="font-display text-2xl font-extrabold text-navy-900">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-4 text-base font-bold text-navy-900">Monthly Bookings &amp; Rental Value</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="bookings" name="Bookings" fill="#0B2545" radius={[6, 6, 0, 0]} />
                <Bar yAxisId="right" dataKey="revenue" name="Value (₹)" fill="#0891b2" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-6">
          <h2 className="mb-4 text-base font-bold text-navy-900">Booking Status</h2>
          {pieData.length === 0 ? (
            <p className="py-20 text-center text-sm text-slate-400">No bookings yet</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="45%" innerRadius={45} outerRadius={75} paddingAngle={4}>
                    {pieData.map((entry, idx) => <Cell key={entry.name} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />)}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900">Recent Booking Activities</h2>
          <Link to="/admin/bookings" className="text-sm font-bold text-cyan-700 hover:underline">Manage All →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Booking ID</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Vehicle</th>
                <th className="py-2.5 pr-4">Travel</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(stats.recentBookings || []).map((b) => (
                <tr key={b.id}>
                  <td className="py-3 pr-4 font-mono text-xs font-bold text-navy-900">{b.bookingCode}</td>
                  <td className="py-3 pr-4 text-xs"><p className="font-semibold">{b.customerName}</p><p className="text-slate-500">{b.mobileNumber}</p></td>
                  <td className="py-3 pr-4 text-xs font-medium">{b.vehicle?.name}</td>
                  <td className="py-3 pr-4 text-xs text-slate-600">{b.destination} <span className="block text-slate-400">{formatDate(b.journeyDate)}</span></td>
                  <td className="py-3 pr-4 font-bold">{formatINR(b.totalRentalPrice)}</td>
                  <td className="py-3"><StatusBadge status={b.bookingStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
