import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiCheckCircle, FiAlertCircle, FiMapPin, FiShield } from 'react-icons/fi';
import api from '../../services/api';
import { Spinner, StatusBadge, Alert } from '../../components/common/UI';
import { formatINR } from '../../utils/format';

export default function VehicleDetailsPage() {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [activeImg, setActiveImg] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/vehicles/${id}`)
      .then((res) => {
        const v = res.data?.data;
        setVehicle(v);
        setActiveImg(v?.mainImageUrl || '');
      })
      .catch((err) => setError(err.response?.data?.message || 'Vehicle not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner size="lg" text="Loading vehicle details..." />;
  if (error || !vehicle) {
    return (
      <div className="container-page py-16">
        <Alert type="error" message={error || 'Vehicle not found.'} />
        <Link to="/vehicles" className="btn-outline mt-4">
          <FiArrowLeft /> Back to Vehicles
        </Link>
      </div>
    );
  }

  const gallery = vehicle.images?.length
    ? vehicle.images
    : [{ id: 0, imageUrl: vehicle.mainImageUrl, caption: vehicle.name }];

  return (
    <div className="bg-slate-50 py-10">
      <div className="container-page">
        <Link to="/vehicles" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-700 hover:underline">
          <FiArrowLeft /> Back to Bikes &amp; Cars
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Gallery */}
            <div className="card overflow-hidden p-3">
              <img
                src={activeImg || vehicle.mainImageUrl}
                alt={vehicle.name}
                className="h-80 w-full rounded-xl object-cover sm:h-96"
              />
              {gallery.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {gallery.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImg(img.imageUrl)}
                      className={`shrink-0 overflow-hidden rounded-lg border-2 transition ${
                        activeImg === img.imageUrl ? 'border-cyan-600' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img.imageUrl} alt={img.caption || ''} className="h-16 w-24 object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-navy-900 px-3 py-0.5 text-xs font-bold text-white">
                  {vehicle.vehicleType}
                </span>
                <span className="rounded-full bg-cyan-50 px-3 py-0.5 text-xs font-bold text-cyan-800">
                  {vehicle.category}
                </span>
                <StatusBadge status={vehicle.availabilityStatus} />
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                  {vehicle.registrationNumber}
                </span>
              </div>

              <h1 className="mt-2 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
                {vehicle.name}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <FiMapPin className="text-cyan-600" /> Pickup Hub: {vehicle.baseLocation}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">{vehicle.description}</p>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                {vehicle.suitableForHills ? (
                  <p className="flex items-center gap-2 font-semibold text-emerald-700">
                    <FiCheckCircle /> {vehicle.hillConditionNote || 'Approved for Hill Travel.'}
                  </p>
                ) : (
                  <p className="flex items-center gap-2 font-semibold text-amber-700">
                    <FiAlertCircle /> {vehicle.hillConditionNote || 'Not permitted for hill routes.'}
                  </p>
                )}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Brand', value: vehicle.brand || '—' },
                  { label: 'Seating', value: `${vehicle.seatingCapacity} Seats` },
                  { label: 'Transmission', value: vehicle.transmission },
                  { label: 'Engine / Fuel', value: `${vehicle.engineCc || ''} ${vehicle.fuelType}` },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">{s.label}</p>
                    <p className="mt-0.5 text-sm font-bold text-navy-900">{s.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sticky Pricing & Book Now */}
          <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="card overflow-hidden border-cyan-200">
              <div className="bg-navy-900 px-6 py-4 text-white">
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Rental Packages
                </p>
                <h2 className="mt-1 font-display text-xl font-extrabold">{vehicle.name}</h2>
              </div>
              <div className="space-y-3 p-6 text-sm">
                {(vehicle.pricing || []).map((tier) => {
                  const hasOffer = tier.offerEnabled && Number(tier.originalPrice) > Number(tier.offerPrice);
                  return (
                    <div key={tier.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                      <div>
                        <p className="font-bold text-navy-900">{tier.label}</p>
                        <p className="text-xs text-slate-500">{tier.kmLimitPerDay} km/day limit</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-extrabold text-cyan-700">
                          {formatINR(tier.offerEnabled ? tier.offerPrice : tier.originalPrice)}
                        </p>
                        {hasOffer && (
                          <p className="text-xs text-slate-400 line-through">
                            {formatINR(tier.originalPrice)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}

                <div className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-3.5 text-xs text-navy-900 space-y-1">
                  <p>Advance: <strong>₹1,000</strong> (Non-refundable, deducted from rent)</p>
                  <p>Refundable Deposit: <strong>{formatINR(vehicle.securityDeposit)}</strong></p>
                </div>

                <Link to={`/book/${vehicle.id}`} className="btn-primary w-full py-3.5 text-base">
                  Book Now <FiArrowRight />
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
              <FiShield className="shrink-0 text-cyan-600" />
              <span>Original Physical Driving Licence &amp; Aadhaar required at pickup.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
