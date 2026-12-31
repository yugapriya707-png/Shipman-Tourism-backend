import React, { useState } from 'react';
import { FiShield, FiCreditCard, FiSmartphone, FiCheckCircle, FiAlertTriangle } from 'react-icons/fi';
import api, { getErrorMessage } from '../../services/api';
import { formatINR } from '../../utils/format';
import { Alert, Modal } from '../common/UI';

export default function PaymentModal({ open, onClose, booking, defaultFor = 'advance', onPaid }) {
  const [paymentFor, setPaymentFor] = useState(defaultFor);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!booking) return null;

  const remainingRental = Math.max(0, Number(booking.totalRentalPrice) - Number(booking.amountPaid || 0));
  const totalDeposit = Number(booking.securityDeposit || 0) + Number(booking.additionalDeposit || 0);

  const handleCreateOrder = async () => {
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post('/payments/create-order', {
        bookingId: booking.id,
        paymentFor,
        paymentMethod,
      });
      const orderData = data.data;
      setOrder(orderData);

      if (!orderData.isTestMode && window.Razorpay && orderData.razorpayKeyId) {
        const rzp = new window.Razorpay({
          key: orderData.razorpayKeyId,
          amount: orderData.amountPaise,
          currency: orderData.currency,
          name: 'SHIPMAN TOURISM',
          description: `Bus Rental ${booking.bookingCode} (${paymentFor})`,
          order_id: orderData.orderId,
          prefill: {
            name: booking.customerName,
            email: booking.email,
            contact: booking.mobileNumber,
          },
          theme: { color: '#0B2545' },
          handler: async (resp) => {
            await verifyServerPayment({
              orderId: resp.razorpay_order_id,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
            });
          },
        });
        rzp.open();
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const verifyServerPayment = async ({ orderId, paymentId, signature }) => {
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/payments/verify', {
        orderId,
        paymentId,
        signature,
        paymentMethod,
      });
      setSuccess(data.message);
      setOrder(null);
      onPaid?.(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Payment – ${booking.bookingCode}`} size="md">
      <div className="space-y-4">
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} />}

        <div className="grid grid-cols-3 gap-2.5 rounded-xl bg-slate-50 p-3.5 text-center text-xs">
          <div>
            <p className="text-slate-500">Total Rental</p>
            <p className="mt-0.5 text-sm font-extrabold text-navy-900">
              {formatINR(booking.totalRentalPrice)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Balance Due</p>
            <p className="mt-0.5 text-sm font-extrabold text-brandOrange-600">
              {formatINR(remainingRental)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Deposit</p>
            <p className="mt-0.5 text-sm font-extrabold text-ocean-700">{formatINR(totalDeposit)}</p>
          </div>
        </div>

        {!order ? (
          <>
            <div>
              <label className="label-text">Select Payment Type</label>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { id: 'advance', label: `Advance (${formatINR(booking.advanceAmount)})`, sub: 'Non-refundable upon cancellation' },
                  { id: 'balance', label: `Rental Balance (${formatINR(remainingRental)})`, sub: 'Remaining rental charge' },
                  { id: 'deposit', label: `Security Deposit (${formatINR(totalDeposit)})`, sub: 'Refundable after trip' },
                  { id: 'full', label: `Full Payable (${formatINR(remainingRental + totalDeposit)})`, sub: 'Rental + Deposit together' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentFor(opt.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      paymentFor === opt.id
                        ? 'border-ocean-500 bg-ocean-50 ring-1 ring-ocean-500'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-navy-900">{opt.label}</p>
                    <p className="text-[11px] text-slate-500">{opt.sub}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label-text">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'UPI', label: 'UPI', icon: FiSmartphone },
                  { id: 'Razorpay', label: 'Razorpay', icon: FiCreditCard },
                  { id: 'Online Payment', label: 'NetBanking', icon: FiShield },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border py-3 text-xs font-semibold transition ${
                      paymentMethod === m.id
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <m.icon className="h-4 w-4" />
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCreateOrder}
              disabled={busy}
              className="btn-primary w-full py-3"
            >
              {busy ? 'Creating Secure Order...' : 'Proceed to Pay Securely'}
            </button>
          </>
        ) : (
          <div className="space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-2.5">
              <FiAlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-xs text-amber-900">
                <p className="font-bold uppercase tracking-wide">
                  {order.isTestMode ? 'Razorpay TEST MODE Active' : 'Order Created'}
                </p>
                <p className="mt-1">
                  Order ID: <code>{order.orderId}</code> • Amount:{' '}
                  <strong>{formatINR(order.amount)}</strong>
                </p>
                {order.isTestMode && (
                  <p className="mt-1">
                    Live Razorpay keys are not configured in backend <code>.env</code>. Confirm
                    below to perform server-side HMAC signature verification in labelled Test Mode.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  verifyServerPayment({
                    orderId: order.orderId,
                    paymentId: `pay_TEST_${Date.now()}`,
                    signature: order.testSignatureHint,
                  })
                }
                className="btn-primary flex-1"
              >
                <FiCheckCircle /> {busy ? 'Verifying...' : 'Confirm & Verify Test Payment'}
              </button>
              <button type="button" onClick={() => setOrder(null)} className="btn-outline">
                Cancel
              </button>
            </div>
          </div>
        )}

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <FiShield className="text-emerald-600" /> Payments are verified server-side via HMAC signature.
        </p>
      </div>
    </Modal>
  );
}
