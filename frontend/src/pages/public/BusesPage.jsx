import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiSearch, FiTruck } from 'react-icons/fi';
import api from '../../services/api';
import BusCard from '../../components/bus/BusCard';
import { Spinner, EmptyState, Pagination } from '../../components/common/UI';

export default function BusesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [buses, setBuses] = useState([]);
  const [meta, setMeta] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'All',
    acType: searchParams.get('acType') || 'All',
    seatType: searchParams.get('seatType') || 'All',
    minSeats: searchParams.get('minSeats') || '',
    journeyDate: searchParams.get('journeyDate') || '',
    returnDate: searchParams.get('returnDate') || '',
    sort: 'featured',
    page: 1,
  });

  useEffect(() => {
    api.get('/buses/categories').then((r) => setCategories(r.data?.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== 'All') params.set(k, v);
    });
    params.set('limit', '9');

    api
      .get(`/buses?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setBuses(res.data?.data || []);
        setMeta(res.data?.meta || null);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [filters]);

  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value, page: key === 'page' ? value : 1 };
    setFilters(next);
    if (key === 'category' || key === 'acType') {
      const p = new URLSearchParams(searchParams);
      if (value && value !== 'All') p.set(key, value);
      else p.delete(key);
      setSearchParams(p, { replace: true });
    }
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      category: 'All',
      acType: 'All',
      seatType: 'All',
      minSeats: '',
      journeyDate: '',
      returnDate: '',
      sort: 'featured',
      page: 1,
    });
    setSearchParams({});
  };

  return (
    <div className="bg-slate-50 py-10">
      <div className="container-page">
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-navy-900 to-ocean-700 p-7 text-white shadow-card">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
            Our Tourist Bus Fleet
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-cyan-100">
            Exclusively buses — AC/Non-AC Seater, Sleeper, Luxury Tourist Coaches, and Mini Buses.
            Select a bus and click Book Now to enter your trip details and view custom pricing.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="card mb-8 p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-900">
              <FiFilter className="text-brandOrange-500" /> Filter Buses
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-ocean-600 hover:underline"
            >
              Reset All
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <FiSearch className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by bus name, brand, or reg no..."
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <select
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="input-field"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <select
              value={filters.acType}
              onChange={(e) => updateFilter('acType', e.target.value)}
              className="input-field"
            >
              <option value="All">AC &amp; Non-AC</option>
              <option value="AC">AC</option>
              <option value="Non-AC">Non-AC</option>
            </select>
            <select
              value={filters.seatType}
              onChange={(e) => updateFilter('seatType', e.target.value)}
              className="input-field"
            >
              <option value="All">Seater &amp; Sleeper</option>
              <option value="Seater">Seater</option>
              <option value="Sleeper">Sleeper</option>
            </select>
            <select
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="input-field"
            >
              <option value="featured">Sort: Featured</option>
              <option value="seats_desc">Seats: High to Low</option>
              <option value="seats_asc">Seats: Low to High</option>
              <option value="rating_desc">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <Spinner size="lg" text="Searching available buses..." />
        ) : buses.length === 0 ? (
          <EmptyState
            icon={FiTruck}
            title="No buses match your filters"
            description="Try clearing a filter or choosing a different category or seating capacity."
            action={
              <button type="button" onClick={resetFilters} className="btn-primary">
                Show All Buses
              </button>
            }
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {buses.map((bus) => (
                <BusCard key={bus.id} bus={bus} />
              ))}
            </div>
            <Pagination meta={meta} onPageChange={(p) => updateFilter('page', p)} />
          </>
        )}
      </div>
    </div>
  );
}
