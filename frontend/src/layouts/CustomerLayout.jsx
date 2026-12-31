import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiCalendar,
  FiUser,
  FiFileText,
  FiCreditCard,
  FiLogOut,
  FiMenu,
  FiX,
  FiHome,
  FiPlusCircle,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function CustomerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: '/dashboard', label: 'Overview', icon: FiGrid, end: true },
    { to: '/dashboard/bookings', label: 'My Bookings', icon: FiCalendar },
    { to: '/dashboard/documents', label: 'Documents', icon: FiFileText },
    { to: '/dashboard/payments', label: 'My Payments & Receipts', icon: FiCreditCard },
    { to: '/dashboard/profile', label: 'My Profile', icon: FiUser },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="rounded-xl bg-white p-1">
          <img src="/logo.jpg" alt="Shipman Tourism" className="h-10 w-auto object-contain" />
        </div>
        <div>
          <p className="font-display text-sm font-extrabold text-white">SHIPMAN TOURISM</p>
          <p className="text-[11px] font-semibold text-ocean-300">Customer Portal</p>
        </div>
      </div>

      <div className="px-4 py-4">
        <Link
          to="/vehicles"
          onClick={() => setSidebarOpen(false)}
          className="btn-primary w-full py-2.5 text-xs"
        >
          <FiPlusCircle className="h-4 w-4" /> Book Bike / Car
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? 'bg-ocean-500 text-white shadow'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <FiHome className="h-4 w-4" /> Back to Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
        >
          <FiLogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="relative w-64 max-w-[80vw]">{sidebarContent}</div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="flex-1 bg-navy-950/60"
            aria-label="Close Sidebar"
          />
        </div>
      )}

      {/* Main Content */}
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
            <h1 className="text-base font-bold text-navy-900 sm:text-lg">
              Welcome, <span className="text-ocean-600">{user?.fullName || 'Customer'}</span>
            </h1>
          </div>
          <span className="hidden text-xs font-medium text-slate-500 sm:inline">
            Pickup Hub: Sempatti Bus Stand, Dindigul
          </span>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
