import React from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiSettings, FiArrowRight, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { StatusBadge } from '../common/UI';

export default function VehicleCard({ vehicle }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
      {/* Vehicle Image -> Navigate directly to Booking Page */}
      <Link to={`/book/${vehicle.id}`} className="relative block h-52 w-full overflow-hidden bg-slate-100">
        <img
          src={vehicle.mainImageUrl}
          alt={vehicle.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-navy-900/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
            {vehicle.vehicleType}
          </span>
          <span className="rounded-full bg-cyan-600/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
            {vehicle.category}
          </span>
        </div>

        <div className="absolute right-3 top-3">
          <StatusBadge status={vehicle.availabilityStatus} />
        </div>
      </Link>

      {/* Content (Prices hidden on listing cards; shown on details & booking pages) */}
      <div className="flex flex-1 flex-col p-5">
        <Link to={`/book/${vehicle.id}`} className="line-clamp-1 text-lg font-bold text-navy-900 group-hover:text-cyan-700">
          {vehicle.name}
        </Link>

        {/* Specs */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
            <FiUsers className="text-cyan-600" /> {vehicle.seatingCapacity} Seats
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
            <FiSettings className="text-cyan-600" /> {vehicle.transmission}
          </span>
          {vehicle.engineCc && (
            <span className="rounded-lg bg-slate-100 px-2.5 py-1">{vehicle.engineCc}</span>
          )}
        </div>

        {/* Hill Suitability */}
        <div className="mt-2.5">
          {vehicle.suitableForHills ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <FiCheckCircle className="h-3.5 w-3.5" /> Suitable for Hill Travel
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
              <FiAlertCircle className="h-3.5 w-3.5" /> Plain Roads Only (Not for Hills)
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-auto pt-4">
          <div className="grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-3.5">
            <Link to={`/vehicles/${vehicle.id}`} className="btn-outline w-full px-3 py-2 text-xs sm:text-sm">
              View Details
            </Link>
            <Link to={`/book/${vehicle.id}`} className="btn-primary w-full px-3 py-2 text-xs sm:text-sm">
              Book Now <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
