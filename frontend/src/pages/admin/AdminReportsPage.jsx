import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Spinner, StatusBadge } from '../../components/common/UI';
import { formatINR } from '../../utils/format';

export default function AdminReportsPage() {
  const [period, setPeriod] = useState('monthly');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/admin/reports?period=${period}`)
      .then((res) => setReport(res.data?.data))
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold text-navy-900">Reports &amp; Bus Utilization</h2>
        <div className="flex gap-2">
          {['daily', 'weekly', 'monthly'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-xl px-4 py-2 text-xs font-bold capitalize transition ${
                period === p ? 'bg-navy-900 text-white' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {p} Report
            </button>
          ))}
        </div>
      </div>

      {loading || !report ? (
        <Spinner text="Generating report..." />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="card p-5">
              <p className="text-xs font-bold uppercase text-slate-500">{period} Bookings</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-navy-900">{report.totalBookings}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-bold uppercase text-slate-500">Collected Revenue</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-emerald-700">{formatINR(report.periodRevenue)}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-bold uppercase text-slate-500">Total Booking Value</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-ocean-700">{formatINR(report.periodBookingValue)}</p>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="mb-4 text-lg font-bold text-navy-900">Bus Utilization Report</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">Bus Name</th>
                    <th className="py-2.5 pr-4">Category</th>
                    <th className="py-2.5 pr-4">Reg No</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4">Bookings</th>
                    <th className="py-2.5 pr-4">Booked Days</th>
                    <th className="py-2.5">Revenue Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(report.utilization || []).map((u) => (
                    <tr key={u.busId}>
                      <td className="py-3 pr-4 font-bold text-navy-900">{u.name}</td>
                      <td className="py-3 pr-4 text-xs">{u.category}</td>
                      <td className="py-3 pr-4 font-mono text-xs">{u.registrationNumber}</td>
                      <td className="py-3 pr-4"><StatusBadge status={u.availabilityStatus} /></td>
                      <td className="py-3 pr-4 font-bold">{u.bookingsCount}</td>
                      <td className="py-3 pr-4 font-bold text-ocean-700">{u.bookedDays} days</td>
                      <td className="py-3 font-extrabold text-emerald-700">{formatINR(u.revenuePotential)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
