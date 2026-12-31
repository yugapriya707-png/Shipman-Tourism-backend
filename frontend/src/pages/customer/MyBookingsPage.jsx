import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar } from 'react-icons/fi';
import api from '../../services/api';
import { Spinner, StatusBadge, EmptyState, Pagination } from '../../components/common/UI';
import { formatINR, formatDate } from '../../utils/format';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [meta, setMeta] = useState(null);
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 10 });
    if (status !== 'All') params.set('status', status);
    api
      .get(`/bookings/my-bookings?${params.toString()}`)
      .then((res) => {
        setBookings(res.data?.data || []);
        setMeta(res.data?.meta || null);
      })
      .finally(() => setLoading(false));
  }, [status, page]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold text-navy-900">My Bookings</h2>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="input-field w-48"
        >
          <option value="All">All Statuses</option>
          <option>Pending</option>
          <option>Approved</option>
          <option>Confirmed</option>
          <option>In Progress</option>
          <option>Completed</option>
          <option>Cancellation Requested</option>
          <option>Cancelled</option>
        </select>
      </div>

      {loading ? (
        <Spinner text="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={FiCalendar}
          title="No bookings found"
          description="Start your next group journey by selecting a bus from our fleet."
          action={<Link to="/buses" className="btn-primary">Browse Buses</Link>}
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Selected Bus</th>
                  <th className="px-4 py-3">Journey Details</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Total Price</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-navy-900">{b.bookingCode}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <img src={b.vehicle?.mainImageUrl || b.bus?.mainImageUrl} alt="" className="h-10 w-14 rounded-lg object-cover" />
                        <div>
                          <p className="font-semibold text-navy-900">{b.vehicle?.name || b.bus?.name}</p>
                          <p className="text-xs text-slate-500">{b.vehicle?.category || b.bus?.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-slate-800">{b.destination}</p>
                      <p className="text-slate-500">{formatDate(b.journeyDate)} → {formatDate(b.returnDate)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">{b.rentalDays} Day(s)</td>
                    <td className="px-4 py-3 font-bold text-navy-900">{formatINR(b.totalRentalPrice)}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.paymentStatus} /></td>
                    <td className="px-4 py-3"><StatusBadge status={b.bookingStatus} /></td>
                    <td className="px-4 py-3">
                      <Link to={`/dashboard/bookings/${b.id}`} className="btn-outline px-3 py-1.5 text-xs">
                        Details
                      </Link>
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
    </div>
  );
}
