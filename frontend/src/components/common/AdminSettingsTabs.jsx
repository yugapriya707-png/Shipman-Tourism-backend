import React from 'react';
import { NavLink } from 'react-router-dom';

const TABS = [
  { to: '/admin/business', label: 'Business Info' },
  { to: '/admin/location', label: 'Location' },
  { to: '/admin/content', label: 'Website Content' },
  { to: '/admin/rules', label: 'Rental Rules' },
  { to: '/admin/videos', label: 'YouTube Videos' },
  { to: '/admin/agreements', label: 'Agreements' },
  { to: '/admin/messages', label: 'Inquiries' },
];

export default function AdminSettingsTabs() {
  return (
    <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          className={({ isActive }) =>
            `rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              isActive
                ? 'bg-navy-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-cyan-500 hover:text-navy-900'
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </div>
  );
}
