import React, { useState } from 'react';
import { FiMapPin, FiPhone, FiClock, FiExternalLink } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { Alert } from '../../components/common/UI';
import { COMPANY } from '../../utils/format';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const { data } = await api.post('/contact', form);
      setMsg({ type: 'success', text: data.message });
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-slate-50 py-12">
      <div className="container-page max-w-5xl">
        <h1 className="mb-2 font-display text-3xl font-extrabold text-navy-900">
          Contact SHIPMAN TOURISM
        </h1>
        <p className="mb-8 text-sm text-slate-600">
          Reach us for custom bus rental quotes, Sabarimala group bookings, wedding buses, and trip planning.
        </p>

        <div className="grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <div className="card space-y-4 p-6 text-sm">
              <div className="flex items-start gap-3">
                <FiMapPin className="mt-1 h-5 w-5 text-brandOrange-500" />
                <div>
                  <h3 className="font-bold text-navy-900">Office Address</h3>
                  <p className="text-slate-600">{COMPANY.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiPhone className="mt-1 h-5 w-5 text-ocean-600" />
                <div>
                  <h3 className="font-bold text-navy-900">Phone Numbers</h3>
                  <p><a href="tel:8608898610" className="font-semibold text-ocean-700 hover:underline">8608898610</a></p>
                  <p><a href="tel:9840775651" className="font-semibold text-ocean-700 hover:underline">9840775651</a></p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiClock className="mt-1 h-5 w-5 text-emerald-600" />
                <div>
                  <h3 className="font-bold text-navy-900">Timings</h3>
                  <p className="text-slate-600">Shop: {COMPANY.shopTimings}</p>
                  <p className="text-xs text-slate-500">Morning Pickup: {COMPANY.pickupMorning}</p>
                  <p className="text-xs text-slate-500">Evening Pickup: {COMPANY.pickupEvening}</p>
                </div>
              </div>
              <a
                href={COMPANY.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ocean w-full"
              >
                Open Google Maps <FiExternalLink />
              </a>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card space-y-4 p-6 lg:col-span-3">
            <h2 className="text-xl font-bold text-navy-900">Send Us a Message</h2>
            {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Name *</label>
                <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label-text">Mobile Number *</label>
                <input required className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Email</label>
                <input type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="label-text">Subject *</label>
                <input required className="input-field" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label-text">Message *</label>
              <textarea required rows={5} className="input-field" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy ? 'Sending Message...' : 'Submit Enquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
