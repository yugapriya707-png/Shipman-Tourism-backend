import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api, { getErrorMessage } from '../../services/api';
import { Alert } from '../../components/common/UI';

export default function CustomerProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.customerProfile?.address || '',
    city: user?.customerProfile?.city || 'Dindigul',
    state: user?.customerProfile?.state || 'Tamil Nadu',
    pincode: user?.customerProfile?.pincode || '',
    emergencyContact: user?.customerProfile?.emergencyContact || '',
    drivingLicenceNo: user?.customerProfile?.drivingLicenceNo || '',
  });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const { data } = await api.put('/auth/profile', form);
      await refreshProfile();
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <h2 className="font-display text-2xl font-extrabold text-navy-900">My Profile</h2>
      <form onSubmit={handleSave} className="card space-y-4 p-6">
        {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Full Name</label>
            <input required className="input-field" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label className="label-text">Email (Read-only)</label>
            <input disabled className="input-field" value={user?.email || ''} />
          </div>
          <div>
            <label className="label-text">Mobile Number</label>
            <input required className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="label-text">Emergency Contact</label>
            <input className="input-field" value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Address</label>
            <textarea rows={2} className="input-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div>
            <label className="label-text">City</label>
            <input className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label className="label-text">State</label>
            <input className="input-field" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          </div>
          <div>
            <label className="label-text">Pincode</label>
            <input className="input-field" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          </div>
          <div>
            <label className="label-text">Driving Licence Number (Optional)</label>
            <input className="input-field" value={form.drivingLicenceNo} onChange={(e) => setForm({ ...form, drivingLicenceNo: e.target.value })} />
          </div>
        </div>
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </form>
    </div>
  );
}
