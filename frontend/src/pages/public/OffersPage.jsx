import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiTag, FiCalendar, FiArrowRight } from 'react-icons/fi';
import api from '../../services/api';
import { Spinner, EmptyState } from '../../components/common/UI';
import { formatDate } from '../../utils/format';

export default function OffersPage() {
  const [offers, setOffers] = useState([]);
  const [typeFilter, setTypeFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = typeFilter !== 'All' ? `?type=${encodeURIComponent(typeFilter)}` : '';
    api
      .get(`/offers${q}`)
      .then((res) => setOffers(res.data?.data || []))
      .finally(() => setLoading(false));
  }, [typeFilter]);

  const types = [
    'All',
    'Regular',
    'Weekend',
    'Festival',
    'Sabarimala Season',
    'Special Tourism Package',
    'Limited-Time',
  ];

  return (
    <div className="bg-slate-50 py-10">
      <div className="container-page">
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-navy-900 via-ocean-800 to-brandOrange-600 p-8 text-white shadow-card">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase">
            <FiTag /> Active Promotions
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
            Special Offers &amp; Seasonal Bus Packages
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/90">
            Save big on Sabarimala pilgrimage tours, Kodaikanal &amp; Munnar weekend escapes,
            weddings, and festival group bus rentals. Discounts are validated live by our backend.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                typeFilter === t
                  ? 'bg-navy-900 text-white shadow'
                  : 'border border-slate-300 bg-white text-slate-700 hover:border-ocean-500'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <Spinner text="Loading active offers..." />
        ) : offers.length === 0 ? (
          <EmptyState
            icon={FiTag}
            title="No offers found in this category"
            description="Check back soon or switch to 'All' to view current Shipman Tourism deals."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card sm:flex-row"
              >
                <div className="relative h-48 shrink-0 bg-navy-900 sm:h-auto sm:w-48">
                  <img
                    src={offer.imageUrl || '/images/buses/hero-bus.jpg'}
                    alt={offer.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-navy-950/35" />
                  <span className="absolute left-3 top-3 rounded-lg bg-brandOrange-500 px-2.5 py-1 text-xs font-extrabold text-white shadow">
                    {offer.discountType === 'percentage'
                      ? `${Number(offer.discountValue)}% OFF`
                      : `₹${Number(offer.discountValue)} OFF`}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ocean-600">
                    {offer.offerType}
                  </span>
                  <h3 className="mt-1 text-lg font-extrabold text-navy-900">{offer.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-slate-600">{offer.description}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <FiCalendar /> Valid: {formatDate(offer.startDate)} – {formatDate(offer.endDate)}
                    </span>
                    {Number(offer.minRentalAmount) > 0 && (
                      <span>Min rental: ₹{Number(offer.minRentalAmount).toLocaleString('en-IN')}</span>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="rounded-lg bg-navy-900 px-3 py-1 font-mono text-xs font-bold text-amber-300">
                      CODE: {offer.code}
                    </span>
                    <Link to="/buses" className="btn-primary px-4 py-2 text-xs">
                      Book With Offer <FiArrowRight />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
