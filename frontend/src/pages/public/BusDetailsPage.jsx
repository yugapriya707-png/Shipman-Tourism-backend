import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FiUsers,
  FiWind,
  FiStar,
  FiMapPin,
  FiCheckCircle,
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiShield,
} from 'react-icons/fi';
import api from '../../services/api';
import BusGallery from '../../components/bus/BusGallery';
import { Spinner, StatusBadge, Alert } from '../../components/common/UI';
import { formatDate, COMPANY } from '../../utils/format';

export default function BusDetailsPage() {
  const { id } = useParams();
  const [bus, setBus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/buses/${id}`)
      .then((res) => setBus(res.data?.data))
      .catch((err) => setError(err.response?.data?.message || 'Bus not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner size="lg" text="Loading bus specifications..." />;
  if (error || !bus) {
    return (
      <div className="container-page py-16">
        <Alert type="error" message={error || 'Bus not found.'} />
        <Link to="/buses" className="btn-outline mt-4">
          <FiArrowLeft /> Back to Buses
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 py-10">
      <div className="container-page">
        <Link
          to="/buses"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-700 hover:underline"
        >
          <FiArrowLeft /> Back to Bus Fleet
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left: Gallery & Specifications (NO pricing displayed before booking) */}
          <div className="space-y-6 lg:col-span-2">
            <BusGallery mainImage={bus.mainImageUrl} images={bus.images} busName={bus.name} />

            <div className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-navy-900 px-3 py-0.5 text-xs font-bold text-white">
                      {bus.category}
                    </span>
                    <StatusBadge status={bus.availabilityStatus} />
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                      {bus.registrationNumber}
                    </span>
                  </div>
                  <h1 className="mt-2 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
                    {bus.name}
                  </h1>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                    <FiMapPin className="text-cyan-600" /> Base Hub: {bus.baseLocation}
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-xl bg-cyan-50 px-3 py-1.5 font-bold text-cyan-800">
                  <FiStar className="fill-cyan-500 text-cyan-500" />
                  {Number(bus.rating || 4.8).toFixed(1)}
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">{bus.description}</p>

              {/* Specifications Grid */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Bus Code', value: bus.busCode },
                  { label: 'Seating Capacity', value: `${bus.seatingCapacity} Seats` },
                  { label: 'AC / Non-AC', value: bus.acType },
                  { label: 'Seat Type', value: bus.seatType },
                  { label: 'Brand', value: bus.brand || 'Premium Coach' },
                  { label: 'Model Year', value: bus.modelYear || 'Latest' },
                  { label: 'Fuel Type', value: bus.fuelType || 'Diesel' },
                  { label: 'Availability', value: bus.availabilityStatus },
                ].map((spec) => (
                  <div key={spec.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {spec.label}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-navy-900">{spec.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Facilities */}
            <div className="card p-6">
              <h2 className="text-lg font-bold text-navy-900">Available Onboard Facilities</h2>
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {(bus.facilities || []).map((fac) => (
                  <div
                    key={fac.id || fac.facilityName}
                    className="flex items-center gap-2 rounded-xl border border-cyan-100 bg-cyan-50/50 px-3 py-2.5 text-sm font-medium text-navy-900"
                  >
                    <FiCheckCircle className="shrink-0 text-cyan-600" />
                    <span>{fac.facilityName}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming Booked Dates */}
            {bus.bookedRanges?.length > 0 && (
              <div className="card p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
                  <FiCalendar className="text-rose-500" /> Already Reserved Dates
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {bus.bookedRanges.map((r, i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700"
                    >
                      {formatDate(r.journeyDate)} → {formatDate(r.returnDate)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Sticky Summary + BOOK NOW CTA (No pricing shown here) */}
          <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="card overflow-hidden border-cyan-200">
              <div className="bg-navy-900 px-6 py-4 text-white">
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Ready to Reserve
                </p>
                <h2 className="mt-1 font-display text-xl font-extrabold">{bus.name}</h2>
              </div>
              <div className="space-y-4 p-6 text-sm text-slate-600">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="flex items-center gap-2 font-medium">
                    <FiUsers className="text-cyan-600" /> Seating Capacity
                  </span>
                  <span className="font-bold text-navy-900">{bus.seatingCapacity} Seats</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="flex items-center gap-2 font-medium">
                    <FiWind className="text-cyan-600" /> Climate Control
                  </span>
                  <span className="font-bold text-navy-900">
                    {bus.acType} ({bus.seatType})
                  </span>
                </div>
                <div className="flex items-center justify-between pb-1">
                  <span className="font-medium">Status</span>
                  <StatusBadge status={bus.availabilityStatus} />
                </div>

                <p className="rounded-xl bg-cyan-50/70 p-3 text-xs leading-relaxed text-navy-900">
                  Enter your trip dates, pickup location, destination, and passenger count on the
                  next step to view your personalized rental price breakdown.
                </p>

                <Link to={`/book/${bus.id}`} className="btn-primary w-full py-3.5 text-base">
                  BOOK NOW <FiArrowRight />
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
              <FiShield className="shrink-0 text-cyan-600" />
              <span>Pickup Hub: {COMPANY.location} • Verified Tourist Coaches</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
