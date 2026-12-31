import React, { useEffect, useState } from 'react';
import { FiSearch, FiFilter } from 'react-icons/fi';
import api from '../../services/api';
import VehicleCard from '../../components/vehicle/VehicleCard';
import { Spinner, EmptyState } from '../../components/common/UI';

export default function VehiclesPage({ defaultType = 'All' }) {
  const [vehicles, setVehicles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    vehicleType: defaultType,
    category: 'All',
    transmission: 'All',
    hillsOnly: false,
  });

  useEffect(() => {
    setFilters((f) => ({ ...f, vehicleType: defaultType, category: 'All' }));
  }, [defaultType]);

  useEffect(() => {
    api.get('/vehicles/categories').then((r) => setCategories(r.data?.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: '50' });
    if (filters.search) params.set('search', filters.search);
    if (filters.vehicleType !== 'All') params.set('vehicleType', filters.vehicleType);
    if (filters.category !== 'All') params.set('category', filters.category);
    if (filters.transmission !== 'All') params.set('transmission', filters.transmission);
    if (filters.hillsOnly) params.set('hillsOnly', 'true');

    api
      .get(`/vehicles?${params.toString()}`)
      .then((res) => setVehicles(res.data?.data || []))
      .finally(() => setLoading(false));
  }, [filters]);

  const title =
    filters.vehicleType === 'Bike'
      ? 'Bike & Scooter Rentals'
      : filters.vehicleType === 'Car'
      ? 'Car Rentals (5 & 7 Seater)'
      : 'All Bikes & Cars';

  return (
    <div className="bg-slate-50 py-10">
      <div className="container-page">
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-navy-900 to-cyan-800 p-7 text-white shadow-card">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-cyan-100">
            Live daily and weekly rental packages from Sempatti Bus Stand, Dindigul.
          </p>
        </div>

        <div className="card mb-8 p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-900">
              <FiFilter className="text-cyan-600" /> Filter Vehicles
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative">
              <FiSearch className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                placeholder="Search bike or car..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="input-field pl-10"
              />
            </div>
            <select
              value={filters.vehicleType}
              onChange={(e) => setFilters({ ...filters, vehicleType: e.target.value, category: 'All' })}
              className="input-field"
            >
              <option value="All">All (Bikes &amp; Cars)</option>
              <option value="Bike">Bikes &amp; Scooters</option>
              <option value="Car">Cars</option>
            </select>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="input-field"
            >
              <option value="All">All Categories</option>
              {categories
                .filter((c) => filters.vehicleType === 'All' || c.vehicleType === filters.vehicleType)
                .map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
            </select>
            <select
              value={filters.transmission}
              onChange={(e) => setFilters({ ...filters, transmission: e.target.value })}
              className="input-field"
            >
              <option value="All">All Transmissions</option>
              <option value="Gearless">Gearless</option>
              <option value="Manual">Manual</option>
              <option value="Automatic">Automatic</option>
            </select>
            <label className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900">
              <input
                type="checkbox"
                checked={filters.hillsOnly}
                onChange={(e) => setFilters({ ...filters, hillsOnly: e.target.checked })}
              />
              Suitable for Hills Only
            </label>
          </div>
        </div>

        {loading ? (
          <Spinner size="lg" text="Loading bikes & cars..." />
        ) : vehicles.length === 0 ? (
          <EmptyState
            title="No vehicles match your filters"
            description="Try resetting your filters to browse all available bikes and cars."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
