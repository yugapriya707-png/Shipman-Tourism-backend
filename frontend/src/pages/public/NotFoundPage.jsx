import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-display text-7xl font-extrabold text-ocean-500">404</p>
      <h1 className="mt-3 text-2xl font-bold text-navy-900">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The page you are looking for does not exist. Let's get you back on the road.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn-primary">Go Home</Link>
        <Link to="/buses" className="btn-outline">Browse Buses</Link>
      </div>
    </div>
  );
}
