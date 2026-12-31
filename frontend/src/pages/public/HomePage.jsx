import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiMapPin,
  FiPhone,
  FiClock,
  FiCheckCircle,
  FiTag,
  FiYoutube,
  FiExternalLink,
  FiShield,
} from 'react-icons/fi';
import api from '../../services/api';
import VehicleCard from '../../components/vehicle/VehicleCard';
import { Spinner, Alert } from '../../components/common/UI';

export default function HomePage() {
  const [vehicles, setVehicles] = useState([]);
  const [offers, setOffers] = useState([]);
  const [business, setBusiness] = useState(null);
  const [rules, setRules] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contactForm, setContactForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
  const [contactMsg, setContactMsg] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/vehicles?limit=50'),
      api.get('/offers'),
      api.get('/content/business'),
      api.get('/content/rules'),
      api.get('/content/videos'),
    ])
      .then(([vRes, oRes, bRes, rRes, ytRes]) => {
        setVehicles(vRes.data?.data || []);
        setOffers(oRes.data?.data || []);
        setBusiness(bRes.data?.data || null);
        setRules(rRes.data?.data || []);
        setVideos(ytRes.data?.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const bikes = vehicles.filter((v) => v.vehicleType === 'Bike');
  const cars = vehicles.filter((v) => v.vehicleType === 'Car');

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setContactMsg(null);
    try {
      const { data } = await api.post('/contact', contactForm);
      setContactMsg({ type: 'success', text: data.message });
      setContactForm({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      setContactMsg({ type: 'error', text: err.response?.data?.message || 'Unable to send message.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      {/* HERO BANNER */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <img
          src="/images/vehicles/hero-rental.jpg"
          alt="SHIPMAN TOURISM Bike & Car Rentals"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-900/85 to-navy-900/40" />

        <div className="container-page relative py-20 lg:py-28">
          <div className="max-w-2xl animate-fade-in-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/20 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-cyan-200 backdrop-blur">
              <FiMapPin className="text-cyan-300" /> {business?.hubLocation || 'Sempatti Bus Stand, Dindigul'}
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              {business?.heroTitle || 'Explore Tamil Nadu on Two & Four Wheels'}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-200 sm:text-lg">
              {business?.heroSubtitle ||
                'Rent well-maintained Bikes, Scooters, and Cars from SHIPMAN TOURISM at Sempatti Bus Stand, Dindigul.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/bikes" className="btn-primary px-7 py-3.5 text-base">
                Explore Bikes <FiArrowRight />
              </Link>
              <Link
                to="/cars"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-base font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Explore Cars <FiArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SHIPMAN TOURISM */}
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="container-page grid items-center gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-700">
              About {business?.companyName || 'SHIPMAN TOURISM'}
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Trusted Bike &amp; Car Rentals in Dindigul
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {business?.aboutText}
            </p>
          </div>
          <div className="rounded-2xl border border-cyan-100 bg-cyan-50/70 p-5 text-xs space-y-2">
            <p className="font-bold text-navy-900">Pickup &amp; Working Hours</p>
            <p className="text-slate-600">Shop Hours: <strong>{business?.shopHours || '6:00 AM – 8:00 PM'}</strong></p>
            <p className="text-slate-600">Morning Pickup: <strong>{business?.morningPickup || '6:00 AM – 9:00 AM'}</strong></p>
            <p className="text-slate-600">Evening Pickup: <strong>{business?.eveningPickup || '6:00 PM – 8:00 PM'}</strong></p>
          </div>
        </div>
      </section>

      {/* BIKE RENTALS */}
      <section className="container-page py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-700">Two-Wheelers</span>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
              Bike &amp; Scooter Rentals
            </h2>
          </div>
          <Link to="/bikes" className="text-sm font-bold text-cyan-700 hover:underline">
            View All Bikes →
          </Link>
        </div>

        {loading ? (
          <Spinner text="Loading bikes..." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bikes.map((v) => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        )}
      </section>

      {/* CAR RENTALS */}
      <section className="bg-slate-50 py-14">
        <div className="container-page">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-700">Four-Wheelers</span>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
                Car Rentals (5 &amp; 7 Seater)
              </h2>
            </div>
            <Link to="/cars" className="text-sm font-bold text-cyan-700 hover:underline">
              View All Cars →
            </Link>
          </div>
          {loading ? (
            <Spinner text="Loading cars..." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cars.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SPECIAL OFFERS */}
      {offers.length > 0 && (
        <section className="bg-gradient-to-br from-navy-900 to-cyan-900 py-14 text-white">
          <div className="container-page">
            <h2 className="mb-6 font-display text-3xl font-extrabold">Special Offers &amp; Discounts</h2>
            <div className="grid gap-5 md:grid-cols-2">
              {offers.map((o) => (
                <div key={o.id} className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur">
                  <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500 px-3 py-1 text-xs font-bold">
                    <FiTag /> {o.offerType}
                  </span>
                  <h3 className="mt-3 text-xl font-bold">{o.title}</h3>
                  <p className="mt-1.5 text-sm text-cyan-100">{o.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-sm">
                    <span className="rounded bg-navy-950 px-3 py-1 font-mono font-bold text-amber-300">
                      CODE: {o.code}
                    </span>
                    <span className="font-extrabold text-cyan-300">
                      {o.discountType === 'percentage' ? `${Number(o.discountValue)}% OFF` : `₹${Number(o.discountValue)} OFF`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HOW TO BOOK */}
      <section className="container-page py-14">
        <div className="mb-8 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-700">Simple Process</span>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-navy-900">How to Book</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { step: '01', title: 'Select Bike or Car', desc: 'Choose your preferred scooter, bike, or 5/7-seater car and pick your dates.' },
            { step: '02', title: 'Pay ₹1,000 Advance', desc: 'Scan our Google Pay / UPI QR code, pay ₹1,000 advance, and upload the screenshot.' },
            { step: '03', title: 'Pickup at Sempatti', desc: 'Show your original Physical Driving Licence & Aadhaar at Sempatti Bus Stand and ride!' },
          ].map((s) => (
            <div key={s.step} className="card p-6">
              <span className="font-display text-3xl font-extrabold text-cyan-600">{s.step}</span>
              <h3 className="mt-2 text-lg font-bold text-navy-900">{s.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* YOUTUBE INSTRUCTIONS SECTION */}
      {videos.length > 0 && (
        <section className="bg-slate-50 py-14">
          <div className="container-page">
            <div className="mb-8 text-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-rose-600">
                <FiYoutube /> Video Guide
              </span>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
                Vehicle Instructions &amp; Rental Information
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {videos.map((vid) => (
                <div key={vid.id} className="card overflow-hidden">
                  <div className="aspect-video w-full bg-navy-950">
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube.com/embed/${vid.embedId}`}
                      title={vid.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-navy-900">{vid.title}</h3>
                    {vid.description && <p className="mt-1 text-xs text-slate-600">{vid.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* RENTAL RULES PREVIEW */}
      {rules.length > 0 && (
        <section className="container-page py-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-700">Important</span>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
                Rental Rules &amp; Conditions
              </h2>
            </div>
            <Link to="/booking-rules" className="text-sm font-bold text-cyan-700 hover:underline">
              View All {rules.length} Rules →
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {rules.slice(0, 6).map((r) => (
              <div key={r.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <FiCheckCircle className="mt-0.5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-bold text-navy-900">{r.title}</p>
                  <p className="text-xs text-slate-600">{r.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CONTACT US */}
      <section className="bg-slate-100 py-14">
        <div className="container-page grid gap-8 lg:grid-cols-2">
          <div className="card space-y-4 p-6 text-sm">
            <h2 className="font-display text-2xl font-extrabold text-navy-900">
              Visit &amp; Contact {business?.companyName || 'SHIPMAN TOURISM'}
            </h2>
            <p className="flex items-start gap-2.5 text-slate-600">
              <FiMapPin className="mt-1 shrink-0 text-cyan-600" />
              <span>{business?.hubLocation || 'Sempatti Bus Stand, Dindigul, Tamil Nadu'}</span>
            </p>
            <p className="flex items-center gap-2.5 font-semibold text-navy-900">
              <FiPhone className="text-cyan-600" /> {business?.phone1 || '8608898610'} / {business?.phone2 || '9840775651'}
            </p>
            <p className="flex items-start gap-2.5 text-slate-600">
              <FiClock className="mt-1 shrink-0 text-cyan-600" />
              <span>
                Shop: {business?.shopHours || '6:00 AM – 8:00 PM'} <br />
                Pickup: Morning ({business?.morningPickup || '6:00 AM – 9:00 AM'}) | Evening ({business?.eveningPickup || '6:00 PM – 8:00 PM'})
              </span>
            </p>
            <a
              href={business?.mapsUrl || 'https://maps.app.goo.gl/yNBJAsVANm22QScE6'}
              target="_blank"
              rel="noreferrer"
              className="btn-ocean inline-flex"
            >
              Open Google Maps <FiExternalLink />
            </a>
          </div>

          <form onSubmit={handleContactSubmit} className="card space-y-4 p-6">
            <h3 className="text-lg font-bold text-navy-900">Send an Enquiry</h3>
            {contactMsg && <Alert type={contactMsg.type} message={contactMsg.text} onClose={() => setContactMsg(null)} />}
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Your Name" value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} className="input-field" />
              <input required placeholder="Phone Number" value={contactForm.phone} onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })} className="input-field" />
            </div>
            <input required placeholder="Subject" value={contactForm.subject} onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })} className="input-field" />
            <textarea required rows={3} placeholder="Your message..." value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} className="input-field" />
            <button type="submit" disabled={sending} className="btn-primary w-full">
              {sending ? 'Sending...' : 'Send Enquiry'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
