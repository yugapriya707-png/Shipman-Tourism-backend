import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiTruck,
  FiDollarSign,
  FiTag,
  FiCalendar,
  FiUsers,
  FiCreditCard,
  FiFileText,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiExternalLink,
  FiShield,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
    { to: '/admin/vehicles', label: 'Vehicles', icon: FiTruck },
    { to: '/admin/pricing', label: 'Pricing', icon: FiDollarSign },
    { to: '/admin/offers', label: 'Offers', icon: FiTag },
    { to: '/admin/bookings', label: 'Bookings', icon: FiCalendar },
    { to: '/admin/payments', label: 'Payments', icon: FiCreditCard },
    { to: '/admin/receipts', label: 'Receipts', icon: FiFileText },
    { to: '/admin/customers', label: 'Customers', icon: FiUsers },
    { to: '/admin/business', label: 'Settings', icon: FiSettings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-950 text-slate-200">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <div className="rounded-xl bg-white p-1">
          <img src="/logo.jpg" alt="Shipman Tourism" className="h-9 w-auto object-contain" />
        </div>
        <div>
          <p className="font-display text-sm font-extrabold text-white">SHIPMAN TOURISM</p>
          <p className="flex items-center gap-1 text-[11px] font-semibold text-cyan-400">
            <FiShield className="h-3 w-3" /> Admin Panel
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                isActive ? 'bg-cyan-600 text-white shadow' : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-4 py-2 text-xs font-medium text-cyan-300 hover:bg-white/10 hover:text-white"
        >
          <FiExternalLink className="h-4 w-4" /> View Live Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
        >
          <FiLogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="hidden w-60 shrink-0 lg:block">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="relative w-60 max-w-[80vw]">{sidebarContent}</div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="flex-1 bg-navy-950/60"
            aria-label="Close Sidebar"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-lg border border-slate-200 p-2 text-navy-900 lg:hidden"
            >
              {sidebarOpen ? <FiX /> : <FiMenu />}
            </button>
            <h1 className="text-base font-bold text-navy-900 sm:text-lg">Admin Control Center</h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>{user?.fullName || 'Admin'}</span>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
