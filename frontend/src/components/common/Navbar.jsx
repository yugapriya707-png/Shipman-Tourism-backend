import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiPhone, FiUser, FiLogOut, FiMapPin } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { COMPANY } from '../../utils/format';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileOpen(false);
  };

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/bikes', label: 'Bike Rentals' },
    { to: '/cars', label: 'Car Rentals' },
    { to: '/offers', label: 'Offers' },
    { to: '/booking-rules', label: 'Rental Rules' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      <div className="hidden bg-navy-900 text-xs text-slate-200 md:block">
        <div className="container-page flex items-center justify-between py-2">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <FiMapPin className="text-cyan-400" />
              Sempatti Bus Stand, Dindigul
            </span>
            <span className="text-slate-400">|</span>
            <span>Open Daily: 6:00 AM – 8:00 PM</span>
          </div>
          <div className="flex items-center gap-4">
            {COMPANY.phones.map((p) => (
              <a
                key={p}
                href={`tel:${p}`}
                className="flex items-center gap-1 font-semibold text-white transition hover:text-cyan-300"
              >
                <FiPhone className="h-3 w-3 text-cyan-400" /> {p}
              </a>
            ))}
          </div>
        </div>
      </div>

      <nav className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="container-page flex h-20 items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src="/logo.jpg" alt="SHIPMAN TOURISM Logo" className="h-14 w-auto object-contain" />
            <div className="leading-tight">
              <span className="block font-display text-lg font-extrabold tracking-tight text-navy-900 sm:text-xl">
                SHIPMAN <span className="text-cyan-600">TOURISM</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Bike &amp; Car Rentals
              </span>
            </div>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                    isActive ? 'bg-cyan-50 text-cyan-800' : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-2.5 lg:flex">
            {isAuthenticated ? (
              <>
                <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn-outline py-2">
                  <FiUser className="h-4 w-4 text-cyan-600" />
                  <span>{isAdmin ? 'Admin Dashboard' : user?.fullName?.split(' ')[0] || 'My Account'}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl p-2.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                  title="Logout"
                >
                  <FiLogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-primary py-2.5">
                Login / My Account
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-xl border border-slate-200 p-2 text-navy-900 lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-2.5 text-sm font-semibold ${
                      isActive ? 'bg-cyan-50 text-cyan-800' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
              {isAuthenticated ? (
                <>
                  <Link
                    to={isAdmin ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="btn-ocean w-full"
                  >
                    <FiUser /> {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
                  </Link>
                  <button type="button" onClick={handleLogout} className="btn-outline w-full">
                    <FiLogOut /> Logout
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                  Login with Mobile OTP
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
