import React from 'react';
import { FiTag, FiShield, FiInfo, FiCheckCircle } from 'react-icons/fi';
import { formatINR } from '../../utils/format';

export default function PriceBreakdownCard({ quote, loading = false }) {
  if (loading) {
    return (
      <div className="card animate-pulse space-y-3 p-5">
        <div className="h-5 w-44 rounded bg-slate-200" />
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-3/4 rounded bg-slate-100" />
        <div className="h-10 w-full rounded bg-slate-200" />
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="card border-dashed border-cyan-300 bg-cyan-50/40 p-6 text-center text-sm text-slate-600">
        <p className="font-bold text-navy-900">Price Summary</p>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
          Enter your trip details (customer info, pickup, destination, journey date, and trip type)
          and click <strong>Calculate Price</strong> to view the itemized rental breakdown.
        </p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden border-cyan-200">
      <div className="bg-gradient-to-r from-navy-900 to-cyan-800 px-5 py-4 text-white">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-base font-bold">Dynamic Price Breakdown</h4>
          <span className="rounded-full bg-cyan-500 px-2.5 py-0.5 text-xs font-bold text-white">
            {quote.rentalDays} {quote.rentalDays === 1 ? 'Day' : 'Days'} • {quote.tripType}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-cyan-100">
          {quote.pricingLabel} • {quote.includedKm} km included (extra ₹{quote.extraKmCharge}/km)
        </p>
      </div>

      <div className="space-y-2.5 p-5 text-sm">
        <div className="flex items-center justify-between text-slate-600">
          <span>Base Rental Price ({quote.rentalDays} day{quote.rentalDays > 1 ? 's' : ''})</span>
          <span className="font-semibold text-navy-900">{formatINR(quote.baseRentalPrice)}</span>
        </div>

        <div className="flex items-center justify-between text-slate-600">
          <span>
            Driver Allowance ({formatINR(quote.driverAllowancePerDay)}/day × {quote.rentalDays})
          </span>
          <span className="font-semibold text-navy-900">{formatINR(quote.driverAllowance)}</span>
        </div>

        {Number(quote.distanceCharges) > 0 && (
          <div className="flex items-center justify-between text-slate-600">
            <span>Distance Charges ({quote.extraKm} extra km)</span>
            <span className="font-semibold text-navy-900">{formatINR(quote.distanceCharges)}</span>
          </div>
        )}

        {Number(quote.additionalCharges) > 0 && (
          <div className="flex items-center justify-between text-slate-600">
            <span>Additional Charges</span>
            <span className="font-semibold text-navy-900">{formatINR(quote.additionalCharges)}</span>
          </div>
        )}

        {Number(quote.discountAmount) > 0 && (
          <div className="flex items-center justify-between text-emerald-700">
            <span className="flex items-center gap-1 font-medium">
              <FiTag className="h-3.5 w-3.5" /> Discount Savings
            </span>
            <span className="font-bold">- {formatINR(quote.discountAmount)}</span>
          </div>
        )}

        {quote.appliedOffer && (
          <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            <span className="flex items-center gap-1.5 font-semibold">
              <FiCheckCircle className="h-3.5 w-3.5 text-emerald-600" />
              Offer Applied: {quote.appliedOffer.code}
            </span>
            <span className="font-bold">- {formatINR(quote.promoDiscount)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-slate-600">
          <span>Applicable Taxes (GST {quote.taxRatePercent}%)</span>
          <span className="font-semibold text-navy-900">{formatINR(quote.taxAmount)}</span>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 pt-3 font-extrabold text-navy-900">
          <span>Final Total Rental Amount</span>
          <span className="text-xl text-cyan-700">{formatINR(quote.totalRentalPrice)}</span>
        </div>

        <div className="space-y-1.5 rounded-xl bg-slate-50 p-3.5 text-xs">
          <div className="flex items-center justify-between text-navy-900">
            <span className="font-semibold">Advance to Confirm</span>
            <span className="font-extrabold text-cyan-700">{formatINR(quote.advanceAmount)}</span>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span>Remaining Rental Balance</span>
            <span className="font-bold">{formatINR(quote.remainingBalance)}</span>
          </div>
        </div>

        <div className="space-y-1.5 rounded-xl border border-cyan-100 bg-cyan-50/60 p-3.5 text-xs">
          <div className="flex items-center justify-between text-navy-900">
            <span className="flex items-center gap-1 font-semibold">
              <FiShield className="text-cyan-600" /> Refundable Security Deposit
            </span>
            <span className="font-bold">{formatINR(quote.securityDeposit)}</span>
          </div>
          {Number(quote.additionalDeposit) > 0 && (
            <div className="flex items-start justify-between gap-2 text-amber-800">
              <span>Additional Deposit ({quote.additionalDepositReason})</span>
              <span className="shrink-0 font-bold">{formatINR(quote.additionalDeposit)}</span>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-slate-100 px-3 py-2 text-[11px] text-slate-600">
          <FiInfo className="mt-0.5 shrink-0 text-cyan-600" />
          <span>
            Authoritative price calculated securely on the server. Original physical driving
            licence must be presented at pickup.
          </span>
        </div>
      </div>
    </div>
  );
}
