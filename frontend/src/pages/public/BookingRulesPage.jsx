import React, { useEffect, useState } from 'react';
import { FiCheckCircle, FiShield } from 'react-icons/fi';
import api from '../../services/api';
import { Spinner } from '../../components/common/UI';

export default function BookingRulesPage() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/content/rules')
      .then((res) => setRules(res.data?.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner size="lg" text="Loading rental rules..." />;

  return (
    <div className="bg-slate-50 py-10">
      <div className="container-page max-w-4xl space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-navy-900 to-cyan-800 p-7 text-white shadow-card">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase">
            <FiShield /> Terms &amp; Conditions
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold">
            Bike &amp; Car Rental Rules &amp; Conditions
          </h1>
          <p className="mt-1 text-sm text-cyan-100">
            All rules are managed dynamically by SHIPMAN TOURISM Administration.
          </p>
        </div>

        <div className="card divide-y divide-slate-100 p-6">
          {rules.map((r, i) => (
            <div key={r.id} className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cyan-50 text-xs font-extrabold text-cyan-800">
                {i + 1}
              </span>
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
                  <FiCheckCircle className="text-emerald-600" /> {r.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{r.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
