import React, { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { Spinner, Alert } from '../../components/common/UI';
import AdminSettingsTabs from '../../components/common/AdminSettingsTabs';

export default function AdminSettingsPage({ section = 'business' }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    api.get('/content/business').then((res) => setForm(res.data?.data || {}));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const { data } = await api.put('/admin/business', form);
      setForm(data.data);
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <Spinner text="Loading settings..." />;

  const titles = {
    business: 'Business Information Management',
    location: 'Location & Pickup Hub Management',
    content: 'Website Content Management',
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <AdminSettingsTabs />
      <h2 className="font-display text-2xl font-extrabold text-navy-900">{titles[section]}</h2>
      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      <form onSubmit={handleSave} className="card space-y-4 p-6">
        {section === 'business' && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label-text">Company Name</label><input className="input-field" value={form.companyName || ''} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
              <div><label className="label-text">Email</label><input className="input-field" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div><label className="label-text">Phone 1</label><input className="input-field" value={form.phone1 || ''} onChange={(e) => setForm({ ...form, phone1: e.target.value })} /></div>
              <div><label className="label-text">Phone 2</label><input className="input-field" value={form.phone2 || ''} onChange={(e) => setForm({ ...form, phone2: e.target.value })} /></div>
              <div><label className="label-text">WhatsApp Number</label><input className="input-field" value={form.whatsappNumber || ''} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} /></div>
              <div><label className="label-text">Shop Working Hours</label><input className="input-field" value={form.shopHours || ''} onChange={(e) => setForm({ ...form, shopHours: e.target.value })} /></div>
              <div><label className="label-text">Morning Pickup</label><input className="input-field" value={form.morningPickup || ''} onChange={(e) => setForm({ ...form, morningPickup: e.target.value })} /></div>
              <div><label className="label-text">Evening Pickup</label><input className="input-field" value={form.eveningPickup || ''} onChange={(e) => setForm({ ...form, eveningPickup: e.target.value })} /></div>
              <div><label className="label-text">GST Number</label><input className="input-field" value={form.gstNumber || ''} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} /></div>
              <div><label className="label-text">Registration No</label><input className="input-field" value={form.regNumber || ''} onChange={(e) => setForm({ ...form, regNumber: e.target.value })} /></div>
            </div>
          </>
        )}

        {section === 'location' && (
          <>
            <div><label className="label-text">City / Area</label><input className="input-field" value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
            <div><label className="label-text">Pickup &amp; Return Hub Address</label><input className="input-field" value={form.hubLocation || ''} onChange={(e) => setForm({ ...form, hubLocation: e.target.value })} /></div>
            <div><label className="label-text">Google Maps URL</label><input className="input-field" value={form.mapsUrl || ''} onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })} /></div>
          </>
        )}

        {section === 'content' && (
          <>
            <div><label className="label-text">Tagline</label><input className="input-field" value={form.tagline || ''} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></div>
            <div><label className="label-text">Hero Title</label><input className="input-field" value={form.heroTitle || ''} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} /></div>
            <div><label className="label-text">Hero Subtitle</label><textarea rows={2} className="input-field" value={form.heroSubtitle || ''} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} /></div>
            <div><label className="label-text">About SHIPMAN TOURISM</label><textarea rows={4} className="input-field" value={form.aboutText || ''} onChange={(e) => setForm({ ...form, aboutText: e.target.value })} /></div>
          </>
        )}

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
