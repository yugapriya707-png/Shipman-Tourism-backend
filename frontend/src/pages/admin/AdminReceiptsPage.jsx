import React, { useEffect, useState } from 'react';
import { FiEye, FiDownload, FiFileText, FiTrash2 } from 'react-icons/fi';
import api from '../../services/api';
import OfficialPaymentReceipt, { downloadOfficialPaymentReceiptPdf } from '../../components/booking/OfficialPaymentReceipt';
import { Spinner, Modal, EmptyState, StatusBadge } from '../../components/common/UI';
import { formatINR } from '../../utils/format';

export default function AdminReceiptsPage() {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const loadReceipts = () => {
    setLoading(true);
    api.get('/admin/receipts').then((r) => setReceipts(r.data?.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReceipts();
  }, []);

  const handleDelete = async (r) => {
    if (!window.confirm(`Delete receipt ${r.receiptNumber} permanently?`)) return;
    await api.delete(`/admin/receipts/${r.id}`);
    loadReceipts();
  };

  if (loading) return <Spinner text="Loading official receipts..." />;

  const toPaymentShape = (r) => ({
    ...(r.payment || {}),
    receiptNumber: r.receiptNumber,
    amount: r.totalAmount,
    verificationStatus: 'Payment Approved',
    approvedByName: r.issuedByName,
    approvedAt: r.issuedAt,
    booking: r.booking,
    customer: r.customer,
  });

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl font-extrabold text-navy-900">Receipt Management</h2>

      {receipts.length === 0 ? (
        <EmptyState icon={FiFileText} title="No receipts issued yet" description="Approved payments automatically generate official PDF receipts here." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Receipt No</th>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {receipts.map((r) => {
                  const pObj = toPaymentShape(r);
                  return (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-navy-900">{r.receiptNumber}</td>
                      <td className="px-4 py-3 font-mono text-xs text-cyan-700">{r.booking?.bookingCode}</td>
                      <td className="px-4 py-3 text-xs">{r.booking?.customerName} ({r.booking?.mobileNumber})</td>
                      <td className="px-4 py-3 text-xs">{r.booking?.vehicle?.name}</td>
                      <td className="px-4 py-3 font-bold text-emerald-700">{formatINR(r.totalAmount)}</td>
                      <td className="px-4 py-3"><StatusBadge status="Success" /></td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        <button type="button" onClick={() => setSelected(pObj)} className="btn-outline px-2.5 py-1.5 text-xs"><FiEye /> View</button>
                        <button type="button" onClick={() => downloadOfficialPaymentReceiptPdf(pObj)} className="btn-primary px-2.5 py-1.5 text-xs"><FiDownload /> PDF</button>
                        <button type="button" onClick={() => handleDelete(r)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50" title="Delete Receipt"><FiTrash2 className="h-3.5 w-3.5" /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Receipt – ${selected?.receiptNumber || ''}`} size="lg">
        <OfficialPaymentReceipt payment={selected} />
      </Modal>
    </div>
  );
}
