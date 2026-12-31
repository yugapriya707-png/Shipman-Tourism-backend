import React, { useState } from 'react';
import { FiUploadCloud, FiCheckCircle, FiFileText, FiLock } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { Alert } from '../common/UI';

const DOC_FIELDS = [
  { key: 'drivingLicenceFront', label: 'Driving Licence Front Image', accept: '.jpg,.jpeg,.png,.pdf' },
  { key: 'drivingLicenceBack', label: 'Driving Licence Back Image', accept: '.jpg,.jpeg,.png,.pdf' },
  { key: 'aadhaarCard', label: 'Aadhaar Card (Image or PDF)', accept: '.jpg,.jpeg,.png,.pdf' },
];

export default function DocumentUploadPanel({ bookingId, existingDocs = [], onUploaded }) {
  const [files, setFiles] = useState({});
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleFile = (key, file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setMsg({ type: 'error', text: `${file.name} exceeds the 5 MB file size limit.` });
      return;
    }
    setMsg(null);
    setFiles((prev) => ({ ...prev, [key]: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!Object.keys(files).length) {
      setMsg({ type: 'error', text: 'Please select at least one document to upload.' });
      return;
    }
    setUploading(true);
    setMsg(null);
    try {
      const formData = new FormData();
      Object.entries(files).forEach(([k, f]) => formData.append(k, f));
      const { data } = await api.post(`/bookings/${bookingId}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMsg({ type: 'success', text: data.message });
      setFiles({});
      onUploaded?.(data.data);
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setUploading(false);
    }
  };

  const uploadedTypes = new Set(existingDocs.map((d) => d.documentType));
  const typeMap = {
    drivingLicenceFront: 'driving_licence_front',
    drivingLicenceBack: 'driving_licence_back',
    aadhaarCard: 'aadhaar_card',
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-ocean-100 bg-ocean-50/70 px-4 py-3 text-xs text-ocean-900">
        <FiLock className="mt-0.5 shrink-0 text-ocean-600" />
        <span>
          <strong>Private & Encrypted Access:</strong> Your identity documents are stored securely on
          the server and NEVER exposed publicly. Only authorized Shipman Tourism administrators can
          inspect them for verification.
        </span>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} onClose={() => setMsg(null)} />}

      <div className="grid gap-3 md:grid-cols-3">
        {DOC_FIELDS.map((field) => {
          const alreadyUploaded = uploadedTypes.has(typeMap[field.key]);
          const selected = files[field.key];
          return (
            <label
              key={field.key}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition ${
                selected
                  ? 'border-brandOrange-400 bg-brandOrange-50/50'
                  : alreadyUploaded
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : 'border-slate-300 bg-white hover:border-ocean-400 hover:bg-ocean-50/40'
              }`}
            >
              <input
                type="file"
                accept={field.accept}
                className="hidden"
                onChange={(e) => handleFile(field.key, e.target.files?.[0])}
              />
              {alreadyUploaded && !selected ? (
                <FiCheckCircle className="mb-2 h-7 w-7 text-emerald-600" />
              ) : selected ? (
                <FiFileText className="mb-2 h-7 w-7 text-brandOrange-500" />
              ) : (
                <FiUploadCloud className="mb-2 h-7 w-7 text-ocean-500" />
              )}
              <span className="text-xs font-bold text-navy-900">{field.label}</span>
              <span className="mt-1 text-[11px] text-slate-500">
                {selected
                  ? selected.name
                  : alreadyUploaded
                    ? 'Uploaded (click to replace)'
                    : 'JPG, JPEG, PNG or PDF (max 5 MB)'}
              </span>
            </label>
          );
        })}
      </div>

      <button type="submit" disabled={uploading} className="btn-navy w-full sm:w-auto">
        {uploading ? 'Uploading Securely...' : 'Upload Selected Documents'}
      </button>
    </form>
  );
}
