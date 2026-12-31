import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { Spinner, StatusBadge, Modal, Alert, Pagination } from '../../components/common/UI';
import { formatINR } from '../../utils/format';

const EMPTY_FORM = {
  name: '',
  registrationNumber: '',
  category: 'AC Seater Bus',
  brand: '',
  modelYear: 2025,
  seatingCapacity: 40,
  acType: 'AC',
  seatType: 'Seater',
  fuelType: 'Diesel',
  description: '',
  availabilityStatus: 'Available',
  isFeatured: false,
  facilities: 'Air Conditioning, Pushback Seats, Music System, USB Charging, First Aid Kit, GPS Tracking',
  mainImageUrl: '/images/buses/luxury-tourist.jpg',
};

export default function AdminBusesPage() {
  const [buses, setBuses] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [mainFile, setMainFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [busy, setBusy] = useState(false);

  const loadBuses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.set('search', search);
      const { data } = await api.get(`/buses?${params.toString()}`);
      setBuses(data.data || []);
      setMeta(data.meta || null);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadBuses();
  }, [loadBuses]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setMainFile(null);
    setGalleryFiles([]);
    setModalOpen(true);
  };

  const openEdit = (bus) => {
    setEditingId(bus.id);
    setForm({
      name: bus.name,
      registrationNumber: bus.registrationNumber,
      category: bus.category,
      brand: bus.brand || '',
      modelYear: bus.modelYear || 2024,
      seatingCapacity: bus.seatingCapacity,
      acType: bus.acType,
      seatType: bus.seatType,
      fuelType: bus.fuelType || 'Diesel',
      description: bus.description || '',
      availabilityStatus: bus.availabilityStatus,
      isFeatured: bus.isFeatured,
      facilities: (bus.facilities || []).map((f) => f.facilityName).join(', '),
      mainImageUrl: bus.mainImageUrl,
    });
    setMainFile(null);
    setGalleryFiles([]);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (mainFile) fd.append('mainImage', mainFile);
      for (const f of galleryFiles) fd.append('gallery', f);

      if (editingId) {
        await api.put(`/admin/buses/${editingId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMsg({ type: 'success', text: 'Bus updated successfully.' });
      } else {
        await api.post('/admin/buses', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMsg({ type: 'success', text: 'New bus added to fleet.' });
      }
      setModalOpen(false);
      loadBuses();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (bus) => {
    if (!window.confirm(`Delete "${bus.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/buses/${bus.id}`);
      setMsg({ type: 'success', text: 'Bus deleted.' });
      loadBuses();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold text-navy-900">Bus Fleet Management</h2>
        <button type="button" onClick={openCreate} className="btn-primary">
          <FiPlus /> Add New Bus
        </button>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      <div className="card p-4">
        <div className="relative max-w-sm">
          <FiSearch className="absolute left-3.5 top-3.5 text-slate-400" />
          <input
            placeholder="Search bus name or reg number..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-10"
          />
        </div>
      </div>

      {loading ? (
        <Spinner text="Loading fleet..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Bus</th>
                  <th className="px-4 py-3">Reg. No</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Specs</th>
                  <th className="px-4 py-3">1-Day Rate</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {buses.map((bus) => (
                  <tr key={bus.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={bus.mainImageUrl} alt="" className="h-11 w-16 rounded-lg object-cover" />
                        <div>
                          <p className="font-bold text-navy-900">{bus.name}</p>
                          {bus.isFeatured && <span className="text-[10px] font-bold uppercase text-brandOrange-600">★ Featured</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{bus.registrationNumber}</td>
                    <td className="px-4 py-3 text-xs">{bus.category}</td>
                    <td className="px-4 py-3 text-xs">{bus.seatingCapacity} Seats • {bus.acType} • {bus.seatType}</td>
                    <td className="px-4 py-3 font-bold text-navy-900">
                      {bus.startingOfferPrice ? formatINR(bus.startingOfferPrice) : '—'}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={bus.availabilityStatus} /></td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => openEdit(bus)} className="rounded-lg p-2 text-ocean-600 hover:bg-ocean-50" title="Edit">
                          <FiEdit2 />
                        </button>
                        <button type="button" onClick={() => handleDelete(bus)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50" title="Delete">
                          <FiTrash2 />
                        </button>
                      </div>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Bus' : 'Add New Bus'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Bus Name *</label>
              <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Registration Number *</label>
              <input required className="input-field font-mono uppercase" value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} placeholder="TN 57 SM 1234" />
            </div>
            <div>
              <label className="label-text">Category *</label>
              <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option>AC Seater Bus</option>
                <option>Non-AC Seater Bus</option>
                <option>AC Sleeper Bus</option>
                <option>Non-AC Sleeper Bus</option>
                <option>Luxury Tourist Bus</option>
                <option>Mini Bus</option>
              </select>
            </div>
            <div>
              <label className="label-text">Brand</label>
              <input className="input-field" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Volvo, Scania, Ashok Leyland..." />
            </div>
            <div>
              <label className="label-text">Seating Capacity *</label>
              <input required type="number" min="8" max="80" className="input-field" value={form.seatingCapacity} onChange={(e) => setForm({ ...form, seatingCapacity: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Model Year</label>
              <input type="number" className="input-field" value={form.modelYear} onChange={(e) => setForm({ ...form, modelYear: e.target.value })} />
            </div>
            <div>
              <label className="label-text">AC / Non-AC *</label>
              <select className="input-field" value={form.acType} onChange={(e) => setForm({ ...form, acType: e.target.value })}>
                <option>AC</option>
                <option>Non-AC</option>
              </select>
            </div>
            <div>
              <label className="label-text">Seater / Sleeper *</label>
              <select className="input-field" value={form.seatType} onChange={(e) => setForm({ ...form, seatType: e.target.value })}>
                <option>Seater</option>
                <option>Sleeper</option>
                <option>Seater &amp; Sleeper</option>
              </select>
            </div>
            <div>
              <label className="label-text">Availability Status</label>
              <select className="input-field" value={form.availabilityStatus} onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}>
                <option>Available</option>
                <option>Booked</option>
                <option>Maintenance</option>
                <option>Inactive</option>
              </select>
            </div>
            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                Mark as Featured Bus on Home Page
              </label>
            </div>
          </div>

          <div>
            <label className="label-text">Facilities (comma separated)</label>
            <input className="input-field" value={form.facilities} onChange={(e) => setForm({ ...form, facilities: e.target.value })} />
          </div>

          <div>
            <label className="label-text">Description</label>
            <textarea rows={3} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Main Bus Photograph (Upload)</label>
              <input type="file" accept="image/*" onChange={(e) => setMainFile(e.target.files?.[0] || null)} className="input-field text-xs" />
            </div>
            <div>
              <label className="label-text">Gallery Photos (Multiple)</label>
              <input type="file" accept="image/*" multiple onChange={(e) => setGalleryFiles(Array.from(e.target.files || []))} className="input-field text-xs" />
            </div>
          </div>

          <div>
            <label className="label-text">Or Main Image URL</label>
            <input className="input-field text-xs" value={form.mainImageUrl} onChange={(e) => setForm({ ...form, mainImageUrl: e.target.value })} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Saving...' : editingId ? 'Update Bus' : 'Create Bus'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
