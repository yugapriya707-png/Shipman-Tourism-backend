import React, { useEffect, useState } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import api from '../../services/api';
import { Spinner, StatusBadge } from '../../components/common/UI';
import AdminSettingsTabs from '../../components/common/AdminSettingsTabs';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/messages')
      .then((res) => setMessages(res.data?.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api.put(`/admin/messages/${id}`, { status });
    load();
  };

  const handleDelete = async (m) => {
    if (!window.confirm(`Delete inquiry from ${m.name} permanently?`)) return;
    await api.delete(`/admin/messages/${m.id}`);
    load();
  };

  if (loading) return <Spinner text="Loading customer inquiries..." />;

  return (
    <div className="space-y-5">
      <AdminSettingsTabs />
      <h2 className="font-display text-2xl font-extrabold text-navy-900">Customer Inquiries</h2>
      <div className="space-y-3">
        {messages.map((m) => (
          <div key={m.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-navy-900">{m.subject}</h3>
                  <StatusBadge status={m.status} />
                </div>
                <p className="mt-1 text-xs font-semibold text-cyan-700">
                  {m.name} • {m.phone} {m.email && `• ${m.email}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {m.status !== 'Resolved' && (
                  <button type="button" onClick={() => updateStatus(m.id, 'Resolved')} className="btn-outline px-3 py-1 text-xs">
                    Mark Resolved
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(m)}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  title="Delete Inquiry"
                >
                  <FiTrash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600">{m.message}</p>
            <p className="mt-2 text-[11px] text-slate-400">{new Date(m.createdAt).toLocaleString('en-IN')}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
