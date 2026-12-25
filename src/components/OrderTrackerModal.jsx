import React, { useState } from 'react';
import { X, Search, PackageCheck } from 'lucide-react';
import { trackOrderByCode } from '../lib/supabase';

const STATUS_LABELS = {
  new: 'Order Received',
  confirmed: 'Confirmed by Shop',
  packing: 'Packing Your Footwear',
  dispatched: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrderTrackerModal({ open, onClose }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [lookupError, setLookupError] = useState('');

  if (!open) return null;

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setNotFound(false);
    setLookupError('');
    const { data, error } = await trackOrderByCode(code);
    setLoading(false);
    if (error) {
      setResult(null);
      setLookupError(error);
    } else if (data) {
      setResult(data);
    } else {
      setResult(null);
      setNotFound(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-slate-200 w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="font-editorial text-2xl font-semibold text-slate-950">Track Your Order</h3>
            <p className="text-xs text-slate-500 mt-0.5">Enter your Muabby's order code (e.g. MC-261223-4821)</p>
          </div>
          <button onClick={onClose} className="p-1.5 border border-slate-200 text-slate-500 hover:text-slate-900">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="MC-YYMMDD-XXXX"
            className="flex-1 px-3 py-2.5 text-xs border border-slate-300 uppercase focus:outline-none focus:border-[#2B9FD9]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2.5 bg-[#2B9FD9] hover:bg-[#1B86BC] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{loading ? '...' : 'Check'}</span>
          </button>
        </form>

        {lookupError && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {lookupError}
          </div>
        )}

        {notFound && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 text-xs text-amber-900">
            No order found with code <strong>{code.toUpperCase()}</strong>. Double-check the code from your confirmation message.
          </div>
        )}

        {result && (
          <div className="mt-5 border border-slate-200 bg-[#F7FAFC] p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0C4A6E]">{result.order_code}</span>
              <span className="px-2.5 py-0.5 bg-[#EEF8FD] text-[#0C4A6E] font-semibold inline-flex items-center gap-1">
                <PackageCheck className="w-3.5 h-3.5 text-[#0B2E52]" />
                {STATUS_LABELS[result.fulfillment_status] || result.fulfillment_status}
              </span>
            </div>
            <div className="text-slate-600">
              Customer: <strong className="text-slate-900">{result.customer_name}</strong> · {result.delivery_city}
            </div>
            <div className="text-slate-600">
              Total: <strong className="text-slate-900">GHS {result.total_amount}</strong> ({result.payment_status})
            </div>
            <div className="pt-2 border-t border-slate-200 space-y-1">
              {(result.items || []).map((it, idx) => (
                <div key={idx} className="flex justify-between text-slate-700">
                  <span className="truncate pr-2">{it.qty}× {it.name}</span>
                  <span className="shrink-0 font-semibold">GHS {it.line_total}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
