import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { Spinner, Modal, Alert } from '../../components/common/UI';
import AdminSettingsTabs from '../../components/common/AdminSettingsTabs';

export default function AdminVideosPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', youtubeUrl: '', sortOrder: 1 });
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/content/videos?includeInactive=true');
      setVideos(data.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/admin/videos/${editing.id}`, form);
      else await api.post('/admin/videos', form);
      setMsg({ type: 'success', text: 'YouTube video saved.' });
      setModalOpen(false);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this video?')) return;
    await api.delete(`/admin/videos/${id}`);
    load();
  };

  return (
    <div className="space-y-5">
      <AdminSettingsTabs />
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-extrabold text-navy-900">YouTube Video Management</h2>
        <button type="button" onClick={() => { setEditing(null); setForm({ title: '', description: '', youtubeUrl: '', sortOrder: videos.length + 1 }); setModalOpen(true); }} className="btn-primary">
          <FiPlus /> Add YouTube Video
        </button>
      </div>
      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}
      {loading ? (
        <Spinner text="Loading videos..." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {videos.map((v) => (
            <div key={v.id} className="card overflow-hidden">
              <div className="aspect-video bg-navy-950">
                <iframe className="h-full w-full" src={`https://www.youtube.com/embed/${v.embedId}`} title={v.title} allowFullScreen />
              </div>
              <div className="flex items-start justify-between gap-2 p-4">
                <div>
                  <p className="font-bold text-navy-900 text-sm">{v.title}</p>
                  <p className="text-xs text-slate-500 mt-1">{v.description}</p>
                </div>
                <div className="shrink-0 space-x-1">
                  <button type="button" onClick={() => { setEditing(v); setForm(v); setModalOpen(true); }} className="p-2 text-cyan-700 hover:bg-cyan-50 rounded-lg"><FiEdit2 /></button>
                  <button type="button" onClick={() => handleDelete(v.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"><FiTrash2 /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Video' : 'Add YouTube Video'} size="md">
        <form onSubmit={handleSave} className="space-y-3">
          <div><label className="label-text">Title *</label><input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div><label className="label-text">YouTube URL *</label><input required className="input-field" value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} placeholder="https://youtu.be/..." /></div>
          <div><label className="label-text">Description</label><textarea rows={2} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary">Save Video</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
