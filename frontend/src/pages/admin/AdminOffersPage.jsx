import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { Spinner, StatusBadge, Modal, Alert } from '../../components/common/UI';
import { formatDate, todayISO, addDaysISO } from '../../utils/format';

const EMPTY = {
  title: '',
  code: '',
  offerType: 'Festival',
  description: '',
  bannerText: '',
  discountType: 'fixed',
  discountValue: 1000,
  minRentalAmount: 0,
  maxDiscountAmount: '',
  startDate: todayISO(),
  endDate: addDaysISO(60),
  isActive: true,
  applyToAllBuses: true,
  isSeasonalPackage: false,
  destinationTag: '',
  busIds: [],
};

export default function AdminOffersPage() {
  const [offers, setOffers] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [oRes, bRes] = await Promise.all([
        api.get('/offers?includeInactive=true'),
        api.get('/vehicles?limit=50'),
      ]);
      setOffers(oRes.data?.data || []);
      setBuses(bRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (o) => {
    setEditingId(o.id);
    setForm({
      title: o.title,
      code: o.code,
      offerType: o.offerType,
      description: o.description || '',
      bannerText: o.bannerText || '',
      discountType: o.discountType,
      discountValue: o.discountValue,
      minRentalAmount: o.minRentalAmount,
      maxDiscountAmount: o.maxDiscountAmount || '',
      startDate: o.startDate,
      endDate: o.endDate,
      isActive: o.isActive,
      applyToAllVehicles: o.applyToAllVehicles,
      isSeasonalPackage: o.isSeasonalPackage,
      destinationTag: o.destinationTag || '',
      busIds: (o.buses || []).map((b) => b.id),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      if (editingId) {
        await api.put(`/admin/offers/${editingId}`, form);
        setMsg({ type: 'success', text: 'Offer updated.' });
      } else {
        await api.post('/admin/offers', form);
        setMsg({ type: 'success', text: 'Offer created.' });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const toggleActive = async (offer) => {
    try {
      await api.put(`/admin/offers/${offer.id}`, { isActive: !offer.isActive });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this offer?')) return;
    try {
      await api.delete(`/admin/offers/${id}`);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold text-navy-900">Offers &amp; Seasonal Packages</h2>
        <button type="button" onClick={openCreate} className="btn-primary">
          <FiPlus /> Create Offer
        </button>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      {loading ? (
        <Spinner text="Loading offers..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Offer Title</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Validity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {offers.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-bold text-navy-900">
                      {o.title}
                      {o.isSeasonalPackage && <span className="ml-2 rounded bg-ocean-50 px-1.5 py-0.5 text-[10px] font-bold text-ocean-700">Package</span>}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold">{o.code}</td>
                    <td className="px-4 py-3 text-xs">{o.offerType}</td>
                    <td className="px-4 py-3 font-extrabold text-brandOrange-600">
                      {o.discountType === 'percentage' ? `${Number(o.discountValue)}%` : `₹${Number(o.discountValue)}`}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{formatDate(o.startDate)} – {formatDate(o.endDate)}</td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => toggleActive(o)}>
                        <StatusBadge status={o.isActive ? 'Available' : 'Inactive'} />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => openEdit(o)} className="rounded-lg p-2 text-ocean-600 hover:bg-ocean-50"><FiEdit2 /></button>
                      <button type="button" onClick={() => handleDelete(o.id)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"><FiTrash2 /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Offer' : 'Create Offer'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-text">Offer Title *</label>
              <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Promo Code *</label>
              <input required className="input-field font-mono uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            </div>
            <div>
              <label className="label-text">Offer Type</label>
              <select className="input-field" value={form.offerType} onChange={(e) => setForm({ ...form, offerType: e.target.value })}>
                <option>Regular</option>
                <option>Weekend</option>
                <option>Festival</option>
                <option>Sabarimala Season</option>
                <option>Special Tourism Package</option>
                <option>Limited-Time</option>
              </select>
            </div>
            <div>
              <label className="label-text">Banner Tag Text</label>
              <input className="input-field" value={form.bannerText} onChange={(e) => setForm({ ...form, bannerText: e.target.value })} placeholder="e.g. Save ₹1,000" />
            </div>
            <div>
              <label className="label-text">Discount Type</label>
              <select className="input-field" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                <option value="fixed">Fixed Amount (₹)</option>
                <option value="percentage">Percentage (%)</option>
              </select>
            </div>
            <div>
              <label className="label-text">Discount Value *</label>
              <input required type="number" className="input-field" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Start Date *</label>
              <input required type="date" className="input-field" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <label className="label-text">End Date *</label>
              <input required type="date" className="input-field" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label-text">Description</label>
            <textarea rows={2} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="flex flex-wrap gap-5 text-sm">
            <label className="flex items-center gap-2 font-medium">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active
            </label>
            <label className="flex items-center gap-2 font-medium">
              <input type="checkbox" checked={form.applyToAllBuses} onChange={(e) => setForm({ ...form, applyToAllBuses: e.target.checked })} /> Apply to All Buses
            </label>
            <label className="flex items-center gap-2 font-medium">
              <input type="checkbox" checked={form.isSeasonalPackage} onChange={(e) => setForm({ ...form, isSeasonalPackage: e.target.checked })} /> Show as Seasonal Package
            </label>
          </div>

          {!form.applyToAllBuses && (
            <div>
              <label className="label-text">Select Buses</label>
              <div className="grid max-h-36 grid-cols-2 gap-1.5 overflow-y-auto rounded-xl border border-slate-200 p-3 text-xs">
                {buses.map((b) => (
                  <label key={b.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.busIds.includes(b.id)}
                      onChange={(e) => {
                        setForm({
                          ...form,
                          busIds: e.target.checked
                            ? [...form.busIds, b.id]
                            : form.busIds.filter((id) => id !== b.id),
                        });
                      }}
                    />
                    {b.name}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary">Save Offer</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
