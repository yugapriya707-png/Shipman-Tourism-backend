import React from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiWind, FiStar, FiArrowRight } from 'react-icons/fi';
import { StatusBadge } from '../common/UI';

export default function BusCard({ bus }) {
  const facilities = (bus.facilities || []).slice(0, 4);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
      {/* Bus Image */}
      <div className="relative h-56 w-full overflow-hidden bg-slate-100">
        <img
          src={bus.mainImageUrl}
          alt={bus.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />

        {/* Category & Featured Badges */}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          <span className="rounded-full bg-navy-900/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
            {bus.category}
          </span>
          {bus.isFeatured && (
            <span className="rounded-full bg-cyan-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow">
              Featured
            </span>
          )}
        </div>

        {/* Availability Status */}
        <div className="absolute right-3 top-3">
          <StatusBadge status={bus.availabilityStatus} />
        </div>
      </div>

      {/* Bus Details (Strictly NO pricing shown before booking) */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-lg font-bold text-navy-900 group-hover:text-cyan-700">
            {bus.name}
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-cyan-50 px-2 py-0.5 text-xs font-bold text-cyan-800">
            <FiStar className="h-3 w-3 fill-cyan-500 text-cyan-500" />
            {Number(bus.rating || 4.8).toFixed(1)}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
            <FiUsers className="text-cyan-600" /> {bus.seatingCapacity} Seats
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
            <FiWind className="text-cyan-600" /> {bus.acType}
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1">{bus.seatType}</span>
        </div>

        {bus.description && (
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {bus.description}
          </p>
        )}

        {/* Facilities */}
        {facilities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {facilities.map((fac) => (
              <span
                key={fac.id || fac.facilityName}
                className="rounded-md border border-cyan-100 bg-cyan-50/70 px-2 py-0.5 text-[11px] font-medium text-navy-800"
              >
                {fac.facilityName}
              </span>
            ))}
            {(bus.facilities?.length || 0) > 4 && (
              <span className="px-1 py-0.5 text-[11px] font-semibold text-slate-500">
                +{bus.facilities.length - 4} more
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
          <Link to={`/buses/${bus.id}`} className="btn-outline w-full px-3 py-2.5 text-xs sm:text-sm">
            View Details
          </Link>
          <Link to={`/book/${bus.id}`} className="btn-primary w-full px-3 py-2.5 text-xs sm:text-sm">
            BOOK NOW <FiArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
