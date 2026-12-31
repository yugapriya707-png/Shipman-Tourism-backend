import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { Spinner, Modal, Alert } from '../../components/common/UI';
import AdminSettingsTabs from '../../components/common/AdminSettingsTabs';

export default function AdminRulesPage() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ sortOrder: 1, title: '', description: '', isActive: true });
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/content/rules?includeInactive=true');
      setRules(data.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/admin/rules/${editing.id}`, form);
      else await api.post('/admin/rules', form);
      setMsg({ type: 'success', text: 'Rental rule saved.' });
      setModalOpen(false);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this rule?')) return;
    await api.delete(`/admin/rules/${id}`);
    load();
  };

  return (
    <div className="space-y-5">
      <AdminSettingsTabs />
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-extrabold text-navy-900">Rental Rules &amp; Conditions</h2>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setForm({ sortOrder: rules.length + 1, title: '', description: '', isActive: true });
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <FiPlus /> Add Rule
        </button>
      </div>
      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}
      {loading ? (
        <Spinner text="Loading rules..." />
      ) : (
        <div className="card divide-y divide-slate-100 p-4">
          {rules.map((r) => (
            <div key={r.id} className="flex items-start justify-between gap-4 py-3">
              <div>
                <p className="text-sm font-bold text-navy-900">#{r.sortOrder} {r.title}</p>
                <p className="text-xs text-slate-600">{r.description}</p>
              </div>
              <div className="shrink-0 space-x-1">
                <button type="button" onClick={() => { setEditing(r); setForm(r); setModalOpen(true); }} className="p-2 text-cyan-700 hover:bg-cyan-50 rounded-lg"><FiEdit2 /></button>
                <button type="button" onClick={() => handleDelete(r.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"><FiTrash2 /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Rule' : 'Add Rental Rule'} size="md">
        <form onSubmit={handleSave} className="space-y-3">
          <div><label className="label-text">Order</label><input type="number" className="input-field" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></div>
          <div><label className="label-text">Rule Title *</label><input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div><label className="label-text">Description *</label><textarea required rows={3} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary">Save Rule</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
