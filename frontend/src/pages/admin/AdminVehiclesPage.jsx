import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { Spinner, StatusBadge, Modal, Alert } from '../../components/common/UI';
import { formatINR } from '../../utils/format';

export default function AdminVehiclesPage({ defaultType = 'All' }) {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    registrationNumber: '',
    vehicleType: defaultType === 'Car' ? 'Car' : 'Bike',
    category: defaultType === 'Car' ? '5-Seater Hatchback / Compact SUV' : 'Sports & Street Bike',
    brand: '',
    seatingCapacity: defaultType === 'Car' ? 5 : 2,
    transmission: 'Manual',
    fuelType: 'Petrol',
    engineCc: '',
    suitableForHills: true,
    hillConditionNote: '',
    description: '',
    availabilityStatus: 'Available',
    isActive: true,
    isFeatured: false,
    dailyOriginalPrice: 1000,
    dailyOfferPrice: 700,
    weeklyPrice: 4000,
  });
  const [mainImage, setMainImage] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = defaultType !== 'All' ? `&vehicleType=${defaultType}` : '';
      const { data } = await api.get(`/vehicles?includeInactive=true&limit=100${q}`);
      setVehicles(data.data || []);
    } finally {
      setLoading(false);
    }
  }, [defaultType]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    const isCar = defaultType === 'Car';
    setForm({
      name: '',
      registrationNumber: '',
      vehicleType: isCar ? 'Car' : 'Bike',
      category: isCar ? '5-Seater Hatchback / Compact SUV' : 'Sports & Street Bike',
      brand: '',
      seatingCapacity: isCar ? 5 : 2,
      transmission: 'Manual',
      fuelType: 'Petrol',
      engineCc: '',
      suitableForHills: true,
      hillConditionNote: '',
      description: '',
      availabilityStatus: 'Available',
      isActive: true,
      isFeatured: false,
      dailyOriginalPrice: isCar ? 2500 : 1000,
      dailyOfferPrice: isCar ? 2000 : 700,
      weeklyPrice: isCar ? 10000 : 4000,
    });
    setMainImage(null);
    setGalleryFiles([]);
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({
      name: v.name,
      registrationNumber: v.registrationNumber,
      vehicleType: v.vehicleType,
      category: v.category,
      brand: v.brand || '',
      seatingCapacity: v.seatingCapacity,
      transmission: v.transmission,
      fuelType: v.fuelType || 'Petrol',
      engineCc: v.engineCc || '',
      suitableForHills: Boolean(v.suitableForHills),
      hillConditionNote: v.hillConditionNote || '',
      description: v.description || '',
      availabilityStatus: v.availabilityStatus,
      isActive: Boolean(v.isActive),
      isFeatured: Boolean(v.isFeatured),
      dailyOriginalPrice: v.dailyOriginalPrice || '',
      dailyOfferPrice: v.dailyOfferPrice || '',
      weeklyPrice: v.weeklyPrice || '',
    });
    setMainImage(null);
    setGalleryFiles([]);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, val]) => fd.append(k, String(val)));
      if (mainImage) fd.append('mainImage', mainImage);
      for (const gf of galleryFiles) fd.append('gallery', gf);

      if (editing) {
        await api.put(`/admin/vehicles/${editing.id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setMsg({ type: 'success', text: 'Vehicle updated successfully.' });
      } else {
        await api.post('/admin/vehicles', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setMsg({ type: 'success', text: 'New vehicle added successfully.' });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle permanently?')) return;
    try {
      await api.delete(`/admin/vehicles/${id}`);
      setMsg({ type: 'success', text: 'Vehicle deleted.' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDeleteImage = async (vehicleId, imageId) => {
    try {
      await api.delete(`/admin/vehicles/${vehicleId}/images/${imageId}`);
      load();
      setEditing((prev) =>
        prev ? { ...prev, images: (prev.images || []).filter((i) => i.id !== imageId) } : null
      );
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const heading =
    defaultType === 'Bike'
      ? 'Bike Management'
      : defaultType === 'Car'
      ? 'Car Management'
      : 'Vehicle Management (Bikes & Cars)';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold text-navy-900">{heading}</h2>
        <button type="button" onClick={openCreate} className="btn-primary">
          <FiPlus /> Add {defaultType === 'All' ? 'Vehicle' : defaultType}
        </button>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      {loading ? (
        <Spinner text="Loading vehicles..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Type / Specs</th>
                  <th className="px-4 py-3">1-Day Rate</th>
                  <th className="px-4 py-3">1-Week Rate</th>
                  <th className="px-4 py-3">Hill Travel</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vehicles.map((v) => (
                  <tr key={v.id} className={!v.isActive ? 'bg-slate-50 opacity-60' : 'hover:bg-slate-50/70'}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={v.mainImageUrl} alt={v.name} className="h-12 w-16 rounded-lg object-cover" />
                        <div>
                          <p className="font-bold text-navy-900">{v.name}</p>
                          <p className="font-mono text-xs text-slate-500">{v.registrationNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold">{v.vehicleType} • {v.category}</p>
                      <p className="text-slate-500">{v.seatingCapacity} Seats • {v.transmission}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-extrabold text-emerald-700">{formatINR(v.dailyOfferPrice)}</p>
                      {v.dailyOriginalPrice > v.dailyOfferPrice && (
                        <p className="text-slate-400 line-through">{formatINR(v.dailyOriginalPrice)}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-cyan-700 text-xs">{formatINR(v.weeklyPrice)}</td>
                    <td className="px-4 py-3 text-xs">
                      {v.suitableForHills ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold"><FiCheckCircle /> Yes</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-semibold"><FiAlertCircle /> No</span>
                      )}
                    </td>
                    <td className="px-4 py-3 space-y-1">
                      <StatusBadge status={v.availabilityStatus} />
                      {!v.isActive && <span className="block text-[10px] font-bold text-rose-600">Deactivated</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => openEdit(v)} className="rounded-lg p-2 text-cyan-700 hover:bg-cyan-50"><FiEdit2 /></button>
                      <button type="button" onClick={() => handleDelete(v.id)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"><FiTrash2 /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.name}` : 'Add New Bike / Car'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-text">Vehicle Name *</label>
              <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Registration Number *</label>
              <input required className="input-field font-mono uppercase" value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} placeholder="TN 57 SM 1234" />
            </div>
            <div>
              <label className="label-text">Vehicle Type *</label>
              <select className="input-field" value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}>
                <option value="Bike">Bike</option>
                <option value="Car">Car</option>
              </select>
            </div>
            <div>
              <label className="label-text">Category *</label>
              <input required className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Brand</label>
              <input className="input-field" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Seating Capacity</label>
              <input type="number" className="input-field" value={form.seatingCapacity} onChange={(e) => setForm({ ...form, seatingCapacity: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Transmission</label>
              <select className="input-field" value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value })}>
                <option value="Gearless">Gearless</option>
                <option value="Manual">Manual</option>
                <option value="Automatic">Automatic</option>
              </select>
            </div>
            <div>
              <label className="label-text">Availability Status</label>
              <select className="input-field" value={form.availabilityStatus} onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}>
                <option value="Available">Available</option>
                <option value="Booked">Booked</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {!editing && (
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="label-text">1-Day Original (₹)</label>
                <input type="number" required className="input-field" value={form.dailyOriginalPrice} onChange={(e) => setForm({ ...form, dailyOriginalPrice: e.target.value })} />
              </div>
              <div>
                <label className="label-text">1-Day Offer (₹)</label>
                <input type="number" required className="input-field" value={form.dailyOfferPrice} onChange={(e) => setForm({ ...form, dailyOfferPrice: e.target.value })} />
              </div>
              <div>
                <label className="label-text">1-Week Package (₹)</label>
                <input type="number" required className="input-field" value={form.weeklyPrice} onChange={(e) => setForm({ ...form, weeklyPrice: e.target.value })} />
              </div>
            </div>
          )}

          <div>
            <label className="label-text">Description</label>
            <textarea rows={2} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
              <input type="checkbox" checked={form.suitableForHills} onChange={(e) => setForm({ ...form, suitableForHills: e.target.checked })} />
              Suitable for Hill Travel
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active (Visible on Customer Website)
            </label>
          </div>

          <div>
            <label className="label-text">Hill Condition Note</label>
            <input className="input-field" value={form.hillConditionNote} onChange={(e) => setForm({ ...form, hillConditionNote: e.target.value })} placeholder="e.g. Strictly city only / Approved for Kodaikanal" />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-text">Main Image Upload</label>
              <input type="file" accept="image/*" onChange={(e) => setMainImage(e.target.files?.[0] || null)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Additional Gallery Images</label>
              <input type="file" multiple accept="image/*" onChange={(e) => setGalleryFiles(Array.from(e.target.files || []))} className="input-field" />
            </div>
          </div>

          {editing?.images?.length > 0 && (
            <div>
              <p className="label-text">Current Gallery Images</p>
              <div className="flex flex-wrap gap-2">
                {editing.images.map((img) => (
                  <div key={img.id} className="relative">
                    <img src={img.imageUrl} alt="" className="h-16 w-20 rounded-lg object-cover border" />
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(editing.id, img.id)}
                      className="absolute -right-1 -top-1 rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Vehicle'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
