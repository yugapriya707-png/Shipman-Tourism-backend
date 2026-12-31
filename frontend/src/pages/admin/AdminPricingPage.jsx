import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { Spinner, StatusBadge, Modal, Alert } from '../../components/common/UI';
import { formatINR } from '../../utils/format';

export default function AdminPricingPage() {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [tiers, setTiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    pricingType: 'one_day',
    label: 'One-Day Rental',
    minDays: 1,
    maxDays: 6,
    originalPrice: 1000,
    offerPrice: 700,
    offerEnabled: true,
    extraDayRate: 700,
    kmLimitPerDay: 200,
    extraKmCharge: 5,
    extraHourCharge: 200,
    extraHelmetChargePerDay: 50,
    advanceAmount: 1000,
    securityDeposit: 2000,
    additionalDeposit: 5000,
  });

  useEffect(() => {
    api.get('/vehicles?includeInactive=true&limit=100').then((res) => {
      const list = res.data?.data || [];
      setVehicles(list);
      if (list.length) setSelectedVehicleId(String(list[0].id));
    });
  }, []);

  const loadPricing = useCallback(async () => {
    if (!selectedVehicleId) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/pricing/${selectedVehicleId}?includeInactive=true`);
      setTiers(data.data?.pricing || []);
    } finally {
      setLoading(false);
    }
  }, [selectedVehicleId]);

  useEffect(() => {
    loadPricing();
  }, [loadPricing]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      pricingType: 'custom',
      label: 'Custom Duration Package',
      minDays: 3,
      maxDays: 5,
      originalPrice: 3000,
      offerPrice: 2400,
      offerEnabled: true,
      extraDayRate: 800,
      kmLimitPerDay: 200,
      extraKmCharge: 5,
      extraHourCharge: 200,
      extraHelmetChargePerDay: 50,
      advanceAmount: 1000,
      securityDeposit: 2000,
      additionalDeposit: 5000,
    });
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      pricingType: t.pricingType,
      label: t.label,
      minDays: t.minDays,
      maxDays: t.maxDays || '',
      originalPrice: t.originalPrice,
      offerPrice: t.offerPrice,
      offerEnabled: Boolean(t.offerEnabled),
      extraDayRate: t.extraDayRate,
      kmLimitPerDay: t.kmLimitPerDay,
      extraKmCharge: t.extraKmCharge,
      extraHourCharge: t.extraHourCharge,
      extraHelmetChargePerDay: t.extraHelmetChargePerDay,
      advanceAmount: t.advanceAmount,
      securityDeposit: t.securityDeposit,
      additionalDeposit: t.additionalDeposit,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/pricing/${editing.id}`, form);
        setMsg({ type: 'success', text: 'Rental price updated.' });
      } else {
        await api.post('/admin/pricing', { vehicleId: Number(selectedVehicleId), ...form });
        setMsg({ type: 'success', text: 'Custom pricing package added.' });
      }
      setModalOpen(false);
      loadPricing();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this pricing package?')) return;
    await api.delete(`/admin/pricing/${id}`);
    loadPricing();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold text-navy-900">Rental Price Management</h2>
        <button type="button" onClick={openCreate} className="btn-primary">
          <FiPlus /> Add Custom Package
        </button>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      <div className="card p-4">
        <label className="label-text">Select Bike or Car</label>
        <select className="input-field max-w-lg font-semibold" value={selectedVehicleId} onChange={(e) => setSelectedVehicleId(e.target.value)}>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>[{v.vehicleType}] {v.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner text="Loading pricing..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Package</th>
                  <th className="px-4 py-3">Days</th>
                  <th className="px-4 py-3">Original</th>
                  <th className="px-4 py-3">Offer Price</th>
                  <th className="px-4 py-3">Offer Active</th>
                  <th className="px-4 py-3">Limits &amp; Deposit</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tiers.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-bold text-navy-900">{t.label} <span className="block text-[11px] font-normal text-slate-500">{t.pricingType}</span></td>
                    <td className="px-4 py-3 text-xs">{t.minDays}{t.maxDays ? `–${t.maxDays}` : '+'}</td>
                    <td className="px-4 py-3 text-slate-400 line-through">{formatINR(t.originalPrice)}</td>
                    <td className="px-4 py-3 font-extrabold text-emerald-700">{formatINR(t.offerPrice)}</td>
                    <td className="px-4 py-3"><StatusBadge status={t.offerEnabled ? 'Available' : 'Inactive'} /></td>
                    <td className="px-4 py-3 text-xs">{t.kmLimitPerDay} km/d • Dep: {formatINR(t.securityDeposit)}</td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => openEdit(t)} className="rounded-lg p-2 text-cyan-700 hover:bg-cyan-50"><FiEdit2 /></button>
                      <button type="button" onClick={() => handleDelete(t.id)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"><FiTrash2 /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Pricing' : 'Add Pricing Package'} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-text">Type</label>
              <select className="input-field" value={form.pricingType} onChange={(e) => setForm({ ...form, pricingType: e.target.value })}>
                <option value="one_day">one_day</option>
                <option value="weekly">weekly</option>
                <option value="custom">custom</option>
              </select>
            </div>
            <div>
              <label className="label-text">Label</label>
              <input required className="input-field" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Original Price (₹)</label>
              <input type="number" required className="input-field" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Offer Price (₹)</label>
              <input type="number" required className="input-field" value={form.offerPrice} onChange={(e) => setForm({ ...form, offerPrice: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Min Days</label>
              <input type="number" className="input-field" value={form.minDays} onChange={(e) => setForm({ ...form, minDays: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Max Days</label>
              <input type="number" className="input-field" value={form.maxDays} onChange={(e) => setForm({ ...form, maxDays: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Security Deposit (₹)</label>
              <input type="number" className="input-field" value={form.securityDeposit} onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })} />
            </div>
            <div>
              <label className="label-text">KM Limit / Day</label>
              <input type="number" className="input-field" value={form.kmLimitPerDay} onChange={(e) => setForm({ ...form, kmLimitPerDay: e.target.value })} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
            <input type="checkbox" checked={form.offerEnabled} onChange={(e) => setForm({ ...form, offerEnabled: e.target.checked })} />
            Enable Offer Price (uncheck to charge Original Price)
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary">Save Price</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
