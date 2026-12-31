import React, { useEffect, useState, useCallback } from 'react';
import { FiSearch, FiTrash2 } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { Spinner, StatusBadge, Pagination, Alert } from '../../components/common/UI';
import { formatINR } from '../../utils/format';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.set('search', search);
      const { data } = await api.get(`/admin/customers?${params.toString()}`);
      setCustomers(data.data || []);
      setMeta(data.meta || null);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (cust) => {
    try {
      const { data } = await api.put(`/admin/customers/${cust.id}/toggle-status`);
      setMsg({ type: 'success', text: data.message });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDeleteCustomer = async (cust) => {
    if (!window.confirm(`Delete customer ${cust.fullName} (${cust.phone}) and all their bookings permanently?`)) return;
    try {
      const { data } = await api.delete(`/admin/customers/${cust.id}`);
      setMsg({ type: 'success', text: data.message });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl font-extrabold text-navy-900">Customer Management</h2>
      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      <div className="card p-4">
        <div className="relative max-w-md">
          <FiSearch className="absolute left-3.5 top-3.5 text-slate-400" />
          <input
            placeholder="Search name, email, or phone..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-10"
          />
        </div>
      </div>

      {loading ? (
        <Spinner text="Loading customers..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3">Bookings</th>
                  <th className="px-4 py-3">Total Value</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => {
                  const totalValue = (c.bookings || []).reduce((s, b) => s + Number(b.totalRentalPrice || 0), 0);
                  const handleDeleteCustomer = async (cust) => {
    if (!window.confirm(`Delete customer ${cust.fullName} (${cust.phone}) and all their bookings permanently?`)) return;
    try {
      const { data } = await api.delete(`/admin/customers/${cust.id}`);
      setMsg({ type: 'success', text: data.message });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-bold text-navy-900">{c.fullName}</td>
                      <td className="px-4 py-3 text-xs">
                        <p>{c.email}</p>
                        <p className="text-slate-500">{c.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">{c.customerProfile?.city || '—'}</td>
                      <td className="px-4 py-3 font-bold">{c.bookings?.length || 0}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">{formatINR(totalValue)}</td>
                      <td className="px-4 py-3"><StatusBadge status={c.isActive ? 'Available' : 'Inactive'} /></td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        <button type="button" onClick={() => toggleStatus(c)} className="btn-outline px-3 py-1 text-xs">
                          {c.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomer(c)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete Customer"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <Pagination meta={meta} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
