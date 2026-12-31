import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiFileText, FiLock } from 'react-icons/fi';
import api from '../../services/api';
import { Spinner, StatusBadge, EmptyState } from '../../components/common/UI';

export default function CustomerDocumentsPage() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/bookings/my-documents')
      .then((res) => setDocs(res.data?.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading document statuses..." />;

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl font-extrabold text-navy-900">Uploaded Documents</h2>
      <div className="flex items-start gap-2.5 rounded-xl border border-ocean-200 bg-ocean-50 p-4 text-xs text-ocean-900">
        <FiLock className="mt-0.5 shrink-0 text-ocean-600" />
        <span>
          For your privacy and security, uploaded Driving Licence and Aadhaar files are kept private
          and never exposed through public URLs. Only authorized administrators verify them.
        </span>
      </div>

      {docs.length === 0 ? (
        <EmptyState
          icon={FiFileText}
          title="No documents uploaded yet"
          description="Open any booking to securely upload your Driving Licence and Aadhaar Card."
          action={<Link to="/dashboard/bookings" className="btn-primary">Go to My Bookings</Link>}
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking</th>
                  <th className="px-4 py-3">Document Type</th>
                  <th className="px-4 py-3">File Name</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Uploaded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {docs.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3">
                      <Link to={`/dashboard/bookings/${d.bookingId}`} className="font-mono text-xs font-bold text-ocean-600 hover:underline">
                        {d.booking?.bookingCode}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-semibold capitalize">{d.documentType.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{d.originalName}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={d.verificationStatus} />
                      {d.rejectionReason && <p className="mt-1 text-[11px] text-rose-600">{d.rejectionReason}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(d.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
