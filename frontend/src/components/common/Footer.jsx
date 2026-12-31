import React from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiPhone, FiClock, FiExternalLink, FiShield } from 'react-icons/fi';
import { COMPANY } from '../../utils/format';

export default function Footer() {
  return (
    <footer className="bg-navy-900 text-slate-300">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-1.5">
              <img src="/logo.jpg" alt="Shipman Tourism" className="h-12 w-auto object-contain" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-white">
                SHIPMAN <span className="text-brandOrange-400">TOURISM</span>
              </h3>
              <p className="text-xs text-ocean-300">Premium Bus Rentals Only</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Dedicated tourist bus rental specialists in Dindigul, Tamil Nadu. Offering AC & Non-AC
            Seater, Sleeper, Luxury Coaches, and Mini Buses for hill station tours, weddings,
            college trips, and Sabarimala pilgrimage journeys.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Quick Links</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/" className="hover:text-brandOrange-400">Home</Link></li>
            <li><Link to="/buses" className="hover:text-brandOrange-400">Explore Our Buses</Link></li>
            <li><Link to="/offers" className="hover:text-brandOrange-400">Special Offers & Packages</Link></li>
            <li><Link to="/booking-rules" className="hover:text-brandOrange-400">Booking Rules & Policies</Link></li>
            <li><Link to="/contact" className="hover:text-brandOrange-400">Contact Us</Link></li>
          </ul>
        </div>

        {/* Bus Categories */}
        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Bus Fleet</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/buses?category=Luxury%20Tourist%20Bus" className="hover:text-brandOrange-400">Luxury Tourist Buses</Link></li>
            <li><Link to="/buses?category=AC%20Seater%20Bus" className="hover:text-brandOrange-400">AC Seater Buses</Link></li>
            <li><Link to="/buses?category=Non-AC%20Seater%20Bus" className="hover:text-brandOrange-400">Non-AC Seater Buses</Link></li>
            <li><Link to="/buses?category=AC%20Sleeper%20Bus" className="hover:text-brandOrange-400">AC Sleeper Coaches</Link></li>
            <li><Link to="/buses?category=Non-AC%20Sleeper%20Bus" className="hover:text-brandOrange-400">Non-AC Sleeper Buses</Link></li>
            <li><Link to="/buses?category=Mini%20Bus" className="hover:text-brandOrange-400">Mini Buses (17 Seater)</Link></li>
          </ul>
        </div>

        {/* Contact Details */}
        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Visit & Contact</h4>
          <div className="space-y-3 text-sm">
            <p className="flex items-start gap-2.5">
              <FiMapPin className="mt-1 shrink-0 text-brandOrange-400" />
              <span>{COMPANY.location}</span>
            </p>
            <div className="flex items-start gap-2.5">
              <FiPhone className="mt-1 shrink-0 text-brandOrange-400" />
              <div className="flex flex-col">
                {COMPANY.phones.map((p) => (
                  <a key={p} href={`tel:${p}`} className="font-semibold text-white hover:text-brandOrange-400">
                    +91 {p}
                  </a>
                ))}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <FiClock className="mt-1 shrink-0 text-brandOrange-400" />
              <div>
                <p>Shop: {COMPANY.shopTimings}</p>
                <p className="text-xs text-slate-400">Pickup: {COMPANY.pickupMorning} | {COMPANY.pickupEvening}</p>
              </div>
            </div>
            <a
              href={COMPANY.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-ocean-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-ocean-500"
            >
              Open Google Maps <FiExternalLink />
            </a>

            <div className="pt-2">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-ocean-600 px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-ocean-500 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-navy-900"
              >
                <FiShield className="h-4 w-4" /> Admin Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-navy-950/60">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-4 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} SHIPMAN TOURISM. All rights reserved. Bus Rental Services Only.</p>
          <span>Pickup &amp; Return Hub: Sempatti Bus Stand, Dindigul, Tamil Nadu</span>
        </div>
      </div>
    </footer>
  );
}
