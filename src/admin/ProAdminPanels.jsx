import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Tag,
  Plus,
  Trash2,
  Search,
  MessageCircle,
  X,
  BarChart3,
  ShoppingBag,
  AlertTriangle,
  RefreshCw,
  Phone,
  Eye,
  MapPin,
  Package,
  Calendar,
} from 'lucide-react';
import { cleanWhatsAppNumber } from '../lib/whatsapp';
import { generateOrderCode } from '../lib/supabase';
import DeleteConfirmModal from './DeleteConfirmModal';

/**
 * 1-Click Excel-Ready UTF-8 CSV Export for Orders & Sales
 */
export function exportOrdersToCsv(orders = []) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = [
    'Order Code',
    'Date',
    'Order Type',
    'Customer',
    'Phone',
    'City',
    'Address',
    'Items Summary',
    'Promo Code',
    'Discount GHS',
    'Delivery GHS',
    'Total GHS',
    'Payment Method',
    'Payment Status',
    'Payment / Waybill Ref',
    'Fulfillment Status',
  ];

  const rows = orders.map((o) => {
    const itemsText = Array.isArray(o.items)
      ? o.items.map((it) => `${it.qty}x ${it.name} (${it.sizeBreakdown || `EU ${it.size}`})`).join('; ')
      : '';
    return [
      o.order_code,
      o.created_at ? new Date(o.created_at).toLocaleString('en-GH') : '',
      String(o.order_code || '').startsWith('CORP-') ? 'corporate' : o.order_type || 'retail',
      o.customer_name || '',
      o.customer_phone || '',
      o.delivery_city || '',
      o.delivery_address || '',
      itemsText,
      o.coupon_code || '',
      Number(o.discount_amount || 0),
      Number(o.delivery_fee || 0),
      Number(o.total_amount || 0),
      o.payment_method || '',
      o.payment_status || '',
      o.payment_reference || '',
      o.fulfillment_status || 'new',
    ]
      .map(esc)
      .join(',');
  });

  const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `muabbys-orders-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Visual Overview Breakdown: Retail vs. Wholesale vs. Corporate + Top Footwear Categories
 */
export function OverviewAnalyticsCharts({ orders = [], products = [] }) {
  const activeOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.fulfillment_status !== 'cancelled' &&
          (o.payment_status === 'paid' || String(o.order_code || '').startsWith('CORP-'))
      ),
    [orders]
  );

  const channelBreakdown = useMemo(() => {
    let retailRev = 0;
    let wholesaleRev = 0;
    let corpRev = 0;
    let retailCount = 0;
    let wholesaleCount = 0;
    let corpCount = 0;

    activeOrders.forEach((o) => {
      const amt = Number(o.total_amount || 0);
      if (String(o.order_code || '').startsWith('CORP-')) {
        corpCount += 1;
        corpRev += amt;
      } else if (o.order_type === 'wholesale' || o.order_type === 'mixed') {
        wholesaleCount += 1;
        wholesaleRev += amt;
      } else {
        retailCount += 1;
        retailRev += amt;
      }
    });

    const maxRev = Math.max(1, retailRev, wholesaleRev, corpRev);
    return [
      {
        label: 'Retail Single Pairs',
        count: retailCount,
        amount: retailRev,
        pct: Math.round((retailRev / maxRev) * 100),
        bar: 'bg-[#2B9FD9]',
      },
      {
        label: 'Wholesale Cartons',
        count: wholesaleCount,
        amount: wholesaleRev,
        pct: Math.round((wholesaleRev / maxRev) * 100),
        bar: 'bg-[#0B2E52]',
      },
      {
        label: 'Corporate Quotes',
        count: corpCount,
        amount: corpRev > 0 ? corpRev : null,
        pct: corpRev > 0 ? Math.round((corpRev / maxRev) * 100) : Math.min(100, corpCount * 20),
        bar: 'bg-[#EF232A]',
      },
    ];
  }, [activeOrders]);

  const categoryBreakdown = useMemo(() => {
    const cats = ['Slippers', 'Shoes', 'Half Shoes', 'Sandals'];
    const map = {};
    cats.forEach((c) => {
      map[c] = {
        cat: c,
        listed: products.filter((p) => p.category === c).length,
        soldPairs: 0,
        revenue: 0,
      };
    });

    activeOrders.forEach((o) => {
      (o.items || []).forEach((it) => {
        const c = map[it.category] ? it.category : 'Slippers';
        map[c].soldPairs += Number(it.qty || 0);
        map[c].revenue += Number(it.line_total ?? (it.qty || 0) * (it.unit_price || 0));
      });
    });

    const list = cats.map((c) => map[c]);
    const maxVal = Math.max(1, ...list.map((x) => (x.revenue > 0 ? x.revenue : x.listed)));
    const hasSales = list.some((x) => x.revenue > 0);
    return { list, maxVal, hasSales };
  }, [activeOrders, products]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Sales Mix Bar Card */}
      <div className="bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
            <BarChart3 className="w-4 h-4 text-[#2B9FD9]" />
            <span>Sales Channel Split</span>
          </div>
          <span className="text-[11px] text-slate-500">{activeOrders.length} active orders</span>
        </div>

        <div className="space-y-3.5">
          {channelBreakdown.map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#0B2E52]">
                  {row.label} <span className="font-normal text-slate-500">({row.count})</span>
                </span>
                <span className="font-bold text-[#0B2E52]">
                  {row.amount !== null ? `GHS ${row.amount.toLocaleString()}` : `${row.count} leads`}
                </span>
              </div>
              <div className="h-2.5 w-full bg-[#EEF8FD] overflow-hidden">
                <div
                  className={`h-full ${row.bar} transition-all duration-500`}
                  style={{ width: `${Math.max(row.count > 0 ? 8 : 0, row.pct)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Performance Bar Card */}
      <div className="bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
            <ShoppingBag className="w-4 h-4 text-[#2B9FD9]" />
            <span>{categoryBreakdown.hasSales ? 'Sales by Footwear Type' : 'Catalog Stock by Category'}</span>
          </div>
          <span className="text-[11px] text-slate-500">
            {categoryBreakdown.hasSales ? 'Revenue & pairs' : `${products.length} styles`}
          </span>
        </div>

        <div className="space-y-3.5">
          {categoryBreakdown.list.map((row) => {
            const metric = categoryBreakdown.hasSales ? row.revenue : row.listed;
            const pct = Math.round((metric / categoryBreakdown.maxVal) * 100);
            return (
              <div key={row.cat} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0B2E52]">
                    {row.cat} <span className="font-normal text-slate-500">({row.listed} styles)</span>
                  </span>
                  <span className="font-bold text-[#0B2E52]">
                    {categoryBreakdown.hasSales
                      ? `GHS ${row.revenue.toLocaleString()} · ${row.soldPairs} pairs`
                      : `${row.listed} listed`}
                  </span>
                </div>
                <div className="h-2.5 w-full bg-[#EEF8FD] overflow-hidden">
                  <div
                    className="h-full bg-[#FFD400] border-r-2 border-[#0B2E52] transition-all duration-500"
                    style={{ width: `${Math.max(metric > 0 ? 8 : 0, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * TAB: Customers & Wholesale Resellers Directory (CRM)
 */
export function CustomersCrmPanel({
  savedCustomers = [],
  orders = [],
  products = [],
  settings,
  onAddCustomer,
  onDeleteCustomer,
  onBulkDeleteCustomers,
  onOpenOrder,
}) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // { mode: 'single', customer } | { mode: 'bulk', customers }
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: 'Accra',
    customer_type: 'wholesale',
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  // Merge saved VIP/Reseller records + auto-extracted buyers from orders
  const directory = useMemo(() => {
    const map = new Map();

    const normPhone = (p) => String(p || '').replace(/[^\d]/g, '').slice(-9);

    savedCustomers.forEach((c) => {
      const key = normPhone(c.phone) || `saved-${c.id}`;
      map.set(key, {
        key,
        id: c.id,
        saved: true,
        name: c.name,
        phone: c.phone,
        email: c.email || '',
        city: c.city || '',
        address: '',
        customer_type: c.customer_type || 'retail',
        notes: c.notes || '',
        ordersCount: 0,
        orderIds: [],
        orderHistory: [],
        totalSpent: 0,
        lastOrderAt: null,
      });
    });

    orders.forEach((o) => {
      const key = normPhone(o.customer_phone) || `ord-${o.customer_name || o.id}`;
      const existing = map.get(key) || {
        key,
        id: null,
        saved: false,
        name: o.customer_name || 'Shopper',
        phone: o.customer_phone || '',
        email: o.customer_email || '',
        city: o.delivery_city || '',
        address: o.delivery_address || '',
        customer_type: String(o.order_code || '').startsWith('CORP-')
          ? 'corporate'
          : o.order_type === 'wholesale' || o.order_type === 'mixed'
          ? 'wholesale'
          : 'retail',
        notes: '',
        ordersCount: 0,
        orderIds: [],
        orderHistory: [],
        totalSpent: 0,
        lastOrderAt: null,
      };
      existing.ordersCount += 1;
      if (o.id) existing.orderIds.push(o.id);
      existing.orderHistory.push(o);
      if (!existing.address && o.delivery_address) existing.address = o.delivery_address;
      if (!existing.city && o.delivery_city) existing.city = o.delivery_city;
      if (!existing.email && o.customer_email) existing.email = o.customer_email;
      if (o.fulfillment_status !== 'cancelled') {
        existing.totalSpent += Number(o.total_amount || 0);
      }
      if (!existing.lastOrderAt || new Date(o.created_at) > new Date(existing.lastOrderAt)) {
        existing.lastOrderAt = o.created_at;
      }
      map.set(key, existing);
    });

    const q = search.trim().toLowerCase();
    return Array.from(map.values())
      .filter((c) => {
        const typeOk = filterType === 'all' || c.customer_type === filterType;
        const qOk =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q);
        return typeOk && qOk;
      })
      .sort((a, b) => b.totalSpent - a.totalSpent || b.ordersCount - a.ordersCount);
  }, [savedCustomers, orders, search, filterType]);

  const visibleSelectedCustomers = useMemo(
    () => directory.filter((c) => selectedKeys.includes(c.key)),
    [directory, selectedKeys]
  );
  const allVisibleSelected =
    directory.length > 0 && visibleSelectedCustomers.length === directory.length;

  const toggleSelectCustomer = (key) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleSelectAll = () => {
    const visibleKeys = directory.map((c) => c.key);
    if (allVisibleSelected) {
      setSelectedKeys((prev) => prev.filter((k) => !visibleKeys.includes(k)));
    } else {
      setSelectedKeys((prev) => Array.from(new Set([...prev, ...visibleKeys])));
    }
  };

  const confirmDeleteAction = async (deleteOrders = true) => {
    if (!deleteTarget) return;
    setDeletingBusy(true);
    try {
      if (deleteTarget.mode === 'single') {
        const res = await onDeleteCustomer(deleteTarget.customer, { deleteOrders });
        if (res?.ok !== false) {
          setSelectedKeys((prev) => prev.filter((k) => k !== deleteTarget.customer.key));
          setDeleteTarget(null);
        }
      } else if (deleteTarget.mode === 'bulk' && onBulkDeleteCustomers) {
        const res = await onBulkDeleteCustomers(deleteTarget.customers, { deleteOrders });
        if (res?.ok !== false) {
          const removedKeys = new Set(deleteTarget.customers.map((c) => c.key));
          setSelectedKeys((prev) => prev.filter((k) => !removedKeys.has(k)));
          setDeleteTarget(null);
        }
      }
    } finally {
      setDeletingBusy(false);
    }
  };

  const submitNew = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    setSaving(true);
    await onAddCustomer(form);
    setSaving(false);
    setShowAdd(false);
    setForm({ name: '', phone: '', email: '', city: 'Accra', customer_type: 'wholesale', notes: '' });
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 border-t-4 border-t-[#FFD400] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#0B2E52]">
            Customers &amp; Wholesale Resellers ({directory.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tracks repeat buyers &amp; boutique resellers automatically from orders, or add VIP contacts manually.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="px-4 py-2 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-[#FFD400]" />
          <span>Add VIP / Reseller</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={submitNew} className="bg-white border border-[#2B9FD9] p-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
            Save New VIP Customer or Boutique Reseller
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full Name or Shop Name *"
              className="px-3 py-2 text-xs border border-slate-300"
            />
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone / WhatsApp *"
              className="px-3 py-2 text-xs border border-slate-300"
            />
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="City (Kumasi, Accra...)"
              className="px-3 py-2 text-xs border border-slate-300"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={form.customer_type}
              onChange={(e) => setForm({ ...form, customer_type: e.target.value })}
              className="px-3 py-2 text-xs border border-slate-300 bg-white"
            >
              <option value="wholesale">Wholesale Reseller</option>
              <option value="corporate">Corporate Client</option>
              <option value="retail">VIP Retail Buyer</option>
            </select>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Notes (preferred sizes, usual order...)"
              className="sm:col-span-2 px-3 py-2 text-xs border border-slate-300"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#2B9FD9] hover:bg-[#1B86BC] text-white text-xs font-bold uppercase cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Contact'}
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 border border-slate-300 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Row */}
      <div className="bg-white border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone or city..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {directory.length > 0 && (
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-slate-300 bg-slate-50 text-[11px] font-bold text-[#0B2E52] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                onChange={toggleSelectAll}
                className="w-3.5 h-3.5 accent-[#EF232A] cursor-pointer"
              />
              <span>{allVisibleSelected ? 'Clear All' : 'Select All'}</span>
            </label>
          )}
          {visibleSelectedCustomers.length > 0 && (
            <button
              type="button"
              onClick={() =>
                setDeleteTarget({ mode: 'bulk', customers: visibleSelectedCustomers })
              }
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({visibleSelectedCustomers.length})</span>
            </button>
          )}
          {['all', 'wholesale', 'retail', 'corporate'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 text-[11px] font-bold uppercase border cursor-pointer ${
                filterType === t
                  ? 'bg-[#0B2E52] text-white border-[#0B2E52]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {directory.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 p-10 text-center space-y-2">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-editorial text-2xl text-[#0B2E52]">No customers listed yet</div>
          <p className="text-xs text-slate-500">
            Buyers are added automatically on every order, or tap “Add VIP / Reseller” above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {directory.map((c, idx) => {
            const wa = cleanWhatsAppNumber(c.phone);
            const isSelected = selectedKeys.includes(c.key);
            return (
              <div
                key={c.key || c.id || idx}
                className={`bg-white border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  isSelected ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectCustomer(c.key)}
                      aria-label={`Select customer ${c.name}`}
                      className="mt-1 w-4 h-4 accent-[#EF232A] cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(c)}
                          className="text-sm font-bold text-[#0B2E52] hover:text-[#2B9FD9] underline decoration-dotted underline-offset-2 truncate cursor-pointer text-left"
                        >
                          {c.name}
                        </button>
                        <span
                          className={`text-[9px] font-bold uppercase px-2 py-0.5 ${
                            c.customer_type === 'wholesale'
                              ? 'bg-[#FEFCE8] text-[#0B2E52] border border-[#FFD400]'
                              : c.customer_type === 'corporate'
                              ? 'bg-[#FEF2F2] text-[#EF232A] border border-rose-200'
                              : 'bg-[#EEF8FD] text-[#0B2E52] border border-sky-200'
                          }`}
                        >
                          {c.customer_type}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        {c.phone} {c.city ? `· ${c.city}` : ''}
                      </div>
                      {c.notes && <div className="text-[11px] text-slate-500 mt-1">{c.notes}</div>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ mode: 'single', customer: c })}
                    className="px-2 py-1 border border-rose-200 bg-rose-50/70 hover:bg-rose-600 hover:border-rose-600 text-rose-700 hover:text-white text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                    aria-label={`Delete customer ${c.name}`}
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-slate-600">
                    <strong className="text-[#0B2E52]">{c.ordersCount}</strong> orders ·{' '}
                    <strong className="text-[#0B2E52]">GHS {c.totalSpent.toLocaleString()}</strong>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(c)}
                      className="px-2.5 py-1.5 bg-[#0B2E52] hover:bg-[#071E36] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#FFD400]" />
                      <span>Details</span>
                    </button>
                    {wa && (
                      <>
                        <a
                          href={`tel:+${wa}`}
                          className="px-2.5 py-1.5 border border-[#0B2E52] text-[#0B2E52] hover:bg-[#EEF8FD] text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#2B9FD9]" />
                          <span>Call</span>
                        </a>
                        <a
                          href={`https://wa.me/${wa}?text=${encodeURIComponent(
                            `Hello ${c.name}, warm greetings from ${settings?.store_name || "Muabby's Collection"}! We have fresh handcrafted footwear arrivals ready for you.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Chat</span>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CUSTOMER DETAILS MODAL */}
      <AnimatePresence>
        {selectedCustomer && (() => {
          const c = selectedCustomer;
          const wa = cleanWhatsAppNumber(c.phone);
          const displayEmail =
            c.email && !String(c.email).toLowerCase().startsWith('order.') ? c.email : '';
          const resolveThumb = (item) => {
            if (!item) return '';
            if (item.image_url) return item.image_url;
            if (item.image) return item.image;
            const m = products.find(
              (p) =>
                (item.id && p.id === item.id) ||
                (item.slug && p.slug === item.slug) ||
                (item.name && p.name?.toLowerCase() === String(item.name).toLowerCase())
            );
            return m?.image_url || '';
          };

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCustomer(null)}
              className="fixed inset-0 z-[110] bg-[#06182B]/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
            >
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 18, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl bg-white border border-slate-200 border-t-4 border-t-[#FFD400] shadow-2xl max-h-[92vh] overflow-y-auto"
              >
                <div className="p-4 sm:p-5 border-b border-slate-200 flex items-start justify-between gap-3 sticky top-0 bg-white z-10">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#0B2E52]">{c.name}</h3>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-[#EEF8FD] text-[#0B2E52] border border-sky-200">
                        {c.customer_type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {c.phone || 'No phone'}
                      {displayEmail ? ` · ${displayEmail}` : ' · No email provided'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    className="p-2 text-slate-400 hover:text-[#0B2E52] hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  {/* Quick Contact Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    {wa && (
                      <>
                        <a
                          href={`tel:+${wa}`}
                          className="flex-1 sm:flex-none px-4 py-2.5 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
                        >
                          <Phone className="w-4 h-4 text-[#FFD400]" />
                          <span>Call Customer</span>
                        </a>
                        <a
                          href={`https://wa.me/${wa}?text=${encodeURIComponent(
                            `Hello ${c.name}, warm greetings from ${settings?.store_name || "Muabby's Collection"}!`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>WhatsApp Chat</span>
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCustomer(null);
                        setDeleteTarget({ mode: 'single', customer: c });
                      }}
                      className="px-3.5 py-2.5 border border-rose-200 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>

                  {/* Stats & Location */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="bg-[#F7FAFC] border border-slate-200 p-3">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Orders</div>
                      <div className="text-lg font-extrabold text-[#0B2E52] mt-0.5">{c.ordersCount}</div>
                    </div>
                    <div className="bg-[#F7FAFC] border border-slate-200 p-3">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Total Spent</div>
                      <div className="text-lg font-extrabold text-[#0B2E52] mt-0.5">
                        GHS {c.totalSpent.toLocaleString()}
                      </div>
                    </div>
                    <div className="bg-[#F7FAFC] border border-slate-200 p-3">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Last Order</div>
                      <div className="text-xs font-bold text-[#0B2E52] mt-1.5">
                        {c.lastOrderAt
                          ? new Date(c.lastOrderAt).toLocaleDateString('en-GH', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : '—'}
                      </div>
                    </div>
                  </div>

                  {(c.address || c.city || c.notes) && (
                    <div className="bg-[#F4F9FD] border border-sky-200 p-3.5 space-y-1.5 text-xs">
                      {(c.address || c.city) && (
                        <p className="flex items-start gap-1.5 text-[#0B2E52]">
                          <MapPin className="w-4 h-4 text-[#EF232A] shrink-0 mt-0.5" />
                          <span>
                            <strong>Location:</strong> {[c.address, c.city].filter(Boolean).join(', ')}
                          </span>
                        </p>
                      )}
                      {c.notes && (
                        <p className="text-slate-600 pl-5">
                          <strong>Notes:</strong> {c.notes}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Customer Order History */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0B2E52] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#2B9FD9]" />
                      <span>Order History ({c.orderHistory?.length || 0})</span>
                    </div>
                    {!c.orderHistory || c.orderHistory.length === 0 ? (
                      <div className="border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                        No orders recorded for this contact yet.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {c.orderHistory.map((ord) => (
                          <div
                            key={ord.id || ord.order_code}
                            className="border border-slate-200 bg-white p-3 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-extrabold text-[#0B2E52]">
                                  {ord.order_code}
                                </span>
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-slate-100 text-slate-700">
                                  {ord.fulfillment_status || 'new'}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  {new Date(ord.created_at).toLocaleDateString('en-GH')}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-extrabold text-[#0B2E52]">
                                  GHS {Number(ord.total_amount || 0).toLocaleString()}
                                </span>
                                {onOpenOrder && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedCustomer(null);
                                      onOpenOrder(ord);
                                    }}
                                    className="px-2 py-1 bg-[#0B2E52] text-white text-[10px] font-bold uppercase cursor-pointer"
                                  >
                                    View Order
                                  </button>
                                )}
                              </div>
                            </div>
                            {(ord.delivery_address || ord.delivery_city) && (
                              <div className="text-[11px] text-slate-600 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#2B9FD9] shrink-0" />
                                <span>{[ord.delivery_address, ord.delivery_city].filter(Boolean).join(', ')}</span>
                              </div>
                            )}
                            {Array.isArray(ord.items) && ord.items.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {ord.items.map((it, idx) => {
                                  const thumb = resolveThumb(it);
                                  return (
                                    <div
                                      key={idx}
                                      className="inline-flex items-center gap-2 bg-[#F7FAFC] border border-slate-200 pr-2.5 text-[11px]"
                                    >
                                      {thumb ? (
                                        <img
                                          src={thumb}
                                          alt={it.name || 'Item'}
                                          className="w-8 h-8 object-cover bg-white shrink-0"
                                        />
                                      ) : (
                                        <div className="w-8 h-8 bg-white flex items-center justify-center text-slate-300">
                                          <Package className="w-3.5 h-3.5" />
                                        </div>
                                      )}
                                      <span className="font-semibold text-slate-700">
                                        {it.qty || 1}× {it.name}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* DELETE CUSTOMER CONFIRMATION MODAL */}
      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        busy={deletingBusy}
        eyebrow={deleteTarget?.mode === 'bulk' ? 'Bulk Delete Customers' : 'Delete Customer'}
        title={
          deleteTarget?.mode === 'bulk'
            ? `Delete ${deleteTarget.customers.length} selected customer${deleteTarget.customers.length === 1 ? '' : 's'}?`
            : `Delete ${deleteTarget?.customer?.name || 'customer'}?`
        }
        highlight={
          deleteTarget?.mode === 'single'
            ? `${deleteTarget.customer.name}${deleteTarget.customer.phone ? ` · ${deleteTarget.customer.phone}` : ''}${
                deleteTarget.customer.orderIds.length > 0
                  ? ` · ${deleteTarget.customer.orderIds.length} order${deleteTarget.customer.orderIds.length === 1 ? '' : 's'} (GHS ${deleteTarget.customer.totalSpent.toLocaleString()})`
                  : ''
              }`
            : deleteTarget?.mode === 'bulk'
            ? (() => {
                const totalLinked = deleteTarget.customers.reduce(
                  (sum, c) => sum + (c.orderIds?.length || 0),
                  0
                );
                return `${deleteTarget.customers.length} customer${deleteTarget.customers.length === 1 ? '' : 's'}${
                  totalLinked > 0
                    ? ` · ${totalLinked} linked order${totalLinked === 1 ? '' : 's'}`
                    : ''
                }`;
              })()
            : ''
        }
        description={
          deleteTarget?.mode === 'single'
            ? deleteTarget.customer.orderIds.length > 0
              ? 'Removing this customer completely will permanently delete both their customer profile and all linked order(s). This cannot be undone.'
              : 'This will permanently remove this saved contact from your Customers directory. This cannot be undone.'
            : 'This will permanently remove every selected customer and their linked orders from your shop database. This cannot be undone.'
        }
        confirmLabel={
          deleteTarget?.mode === 'bulk'
            ? 'Delete Customers & Linked Orders'
            : (deleteTarget?.customer?.orderIds?.length || 0) > 0
            ? `Delete Customer & ${deleteTarget.customer.orderIds.length} Order${
                deleteTarget.customer.orderIds.length === 1 ? '' : 's'
              }`
            : 'Delete Customer Permanently'
        }
        secondaryLabel={
          deleteTarget?.mode === 'single' &&
          deleteTarget.customer.saved &&
          deleteTarget.customer.id &&
          deleteTarget.customer.orderIds.length > 0
            ? 'Remove Saved Contact Only (Keep Orders)'
            : ''
        }
        onConfirm={() => confirmDeleteAction(true)}
        onSecondary={() => confirmDeleteAction(false)}
        onClose={() => !deletingBusy && setDeleteTarget(null)}
      />
    </div>
  );
}

/**
 * TAB: Promo & Discount Codes (Coupons)
 */
export function CouponsManagerPanel({ coupons = [], onCreateCoupon, onToggleCoupon, onDeleteCoupon }) {
  const [form, setForm] = useState({
    code: '',
    discount_type: 'percent',
    discount_value: 10,
    min_order_ghs: 200,
    notes: '',
  });
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    setBusy(true);
    await onCreateCoupon({
      code: form.code.trim().toUpperCase().replace(/\s+/g, ''),
      discount_type: form.discount_type,
      discount_value: Number(form.discount_value) || 10,
      min_order_ghs: Number(form.min_order_ghs) || 0,
      active: true,
      notes: form.notes.trim(),
    });
    setBusy(false);
    setForm({ code: '', discount_type: 'percent', discount_value: 10, min_order_ghs: 200, notes: '' });
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 border-t-4 border-t-[#FFD400] p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#0B2E52]">
            Create Promo / Discount Code
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Shoppers enter these codes inside the Bag Checkout drawer for instant savings.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Code *</label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="e.g. XMAS15"
              className="w-full px-3 py-2 text-xs font-bold uppercase border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Discount Type</label>
            <select
              value={form.discount_type}
              onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 bg-white"
            >
              <option value="percent">% Percentage Off</option>
              <option value="fixed">GHS Fixed Off</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Value ({form.discount_type === 'percent' ? '%' : 'GHS'})
            </label>
            <input
              type="number"
              min="1"
              required
              value={form.discount_value}
              onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Min Order (GHS)</label>
            <input
              type="number"
              min="0"
              value={form.min_order_ghs}
              onChange={(e) => setForm({ ...form, min_order_ghs: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Optional note (e.g. Holiday promo or VIP reseller bonus)"
            className="flex-1 px-3 py-2 text-xs border border-slate-300"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#FFD400]" />
            <span>{busy ? 'Creating...' : 'Create Code'}</span>
          </button>
        </div>
      </form>

      {coupons.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 p-10 text-center space-y-2">
          <Tag className="w-9 h-9 text-slate-300 mx-auto" />
          <div className="font-editorial text-2xl text-[#0B2E52]">No promo codes yet</div>
          <p className="text-xs text-slate-500">Create your first discount code above (like MUABBY10).</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {coupons.map((cp) => (
            <div key={cp.id} className="bg-white border border-slate-200 p-4 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0B2E52] text-[#FFD400] text-xs font-bold tracking-wider">
                    <Tag className="w-3 h-3" />
                    <span>{cp.code}</span>
                  </div>
                  <div className="text-sm font-bold text-[#0B2E52] mt-2">
                    {cp.discount_type === 'percent' ? `${cp.discount_value}% Off` : `GHS ${cp.discount_value} Off`}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Min order: GHS {Number(cp.min_order_ghs || 0).toLocaleString()}
                  </div>
                  {cp.notes && <div className="text-[11px] text-slate-600 mt-1">{cp.notes}</div>}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCoupon(cp.id)}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label="Delete coupon"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className={`text-[11px] font-bold ${cp.active ? 'text-emerald-700' : 'text-slate-400'}`}>
                  {cp.active ? 'Active at Checkout' : 'Paused'}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleCoupon(cp)}
                  className="px-3 py-1 border border-slate-300 hover:border-[#0B2E52] text-[11px] font-bold text-[#0B2E52] cursor-pointer"
                >
                  {cp.active ? 'Pause' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * MODAL: Manual "+ Record Sale" for Walk-In / WhatsApp / Instagram Orders
 */
export function RecordManualSaleModal({ open, products = [], onClose, onSaveOrder }) {
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    delivery_city: 'Kumasi',
    delivery_address: 'Walk-in / WhatsApp Order',
    productSlug: products[0]?.slug || '',
    mode: 'retail',
    size: 42,
    qty: 1,
    delivery_fee: 0,
    payment_method: 'momo',
    payment_status: 'paid',
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const picked = products.find((p) => p.slug === form.productSlug) || products[0];
  const unitPrice = picked
    ? form.mode === 'wholesale'
      ? Number(picked.wholesale_price)
      : Number(picked.retail_price)
    : 180;
  const subtotal = unitPrice * Number(form.qty || 1);
  const totalAmount = subtotal + Number(form.delivery_fee || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customer_name.trim() || !picked) return;
    setSaving(true);
    const payload = {
      order_code: generateOrderCode().replace('MC-', 'SHOP-'),
      order_type: form.mode,
      customer_name: form.customer_name.trim(),
      customer_phone: form.customer_phone.trim() || 'Walk-in',
      delivery_city: form.delivery_city.trim() || 'Kumasi',
      delivery_address: form.delivery_address.trim() || 'Shop Sale',
      notes: form.notes.trim(),
      items: [
        {
          id: picked.id || picked.slug,
          slug: picked.slug,
          name: picked.name,
          category: picked.category,
          mode: form.mode,
          size: form.mode === 'wholesale' ? 'Mixed' : Number(form.size),
          qty: Number(form.qty || 1),
          unit_price: unitPrice,
          line_total: subtotal,
          image_url: picked.image_url,
        },
      ],
      subtotal,
      delivery_fee: Number(form.delivery_fee || 0),
      total_amount: totalAmount,
      payment_method: form.payment_method,
      payment_status: form.payment_status,
      fulfillment_status: form.payment_status === 'paid' ? 'confirmed' : 'new',
    };
    await onSaveOrder(payload);
    setSaving(false);
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 bg-[#071E36]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.form
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          onSubmit={handleSubmit}
          className="bg-white w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto border border-slate-200 shadow-2xl"
        >
          <div className="sticky top-0 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between">
            <h3 className="font-editorial text-xl font-bold text-[#0B2E52]">
              Record Walk-In / WhatsApp Sale
            </h3>
            <button type="button" onClick={onClose} className="p-1.5 border border-slate-200 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  placeholder="e.g. Kofi Mensah"
                  className="w-full px-3 py-2 border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone / WhatsApp</label>
                <input
                  type="tel"
                  value={form.customer_phone}
                  onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                  placeholder="024 123 4567"
                  className="w-full px-3 py-2 border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Footwear Sold</label>
              <select
                value={form.productSlug}
                onChange={(e) => setForm({ ...form, productSlug: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 bg-white"
              >
                {products.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name} — Retail GHS {p.retail_price} / Bulk GHS {p.wholesale_price}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sale Type</label>
                <select
                  value={form.mode}
                  onChange={(e) =>
                    setForm({ ...form, mode: e.target.value, qty: e.target.value === 'wholesale' ? 6 : 1 })
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 bg-white"
                >
                  <option value="retail">Retail</option>
                  <option value="wholesale">Wholesale</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pairs</label>
                <input
                  type="number"
                  min="1"
                  value={form.qty}
                  onChange={(e) => setForm({ ...form, qty: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">EU Size</label>
                <input
                  type="number"
                  min="38"
                  max="47"
                  disabled={form.mode === 'wholesale'}
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-300 disabled:bg-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={form.delivery_city}
                  onChange={(e) => setForm({ ...form, delivery_city: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Delivery (GHS)</label>
                <input
                  type="number"
                  min="0"
                  value={form.delivery_fee}
                  onChange={(e) => setForm({ ...form, delivery_fee: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Method</label>
                <select
                  value={form.payment_method}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-300 bg-white"
                >
                  <option value="momo">Mobile Money</option>
                  <option value="cash">Cash in Shop</option>
                  <option value="bank">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={form.payment_status}
                  onChange={(e) => setForm({ ...form, payment_status: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-300 bg-white font-semibold text-[#0B2E52]"
                >
                  <option value="paid">Paid in Full</option>
                  <option value="deposit">Deposit Paid</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Note / Waybill (Optional)</label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="e.g. Paid 50% MoMo deposit, mixed EU 40–45"
                className="w-full px-3 py-2 border border-slate-300"
              />
            </div>

            <div className="p-3 bg-[#EEF8FD] border border-[#B3DFFA] flex items-center justify-between">
              <span className="font-bold text-[#0B2E52]">Total Sale Recorded</span>
              <span className="text-base font-bold text-[#0B2E52]">GHS {totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="sticky bottom-0 bg-[#F7FAFC] border-t border-slate-200 px-5 py-3.5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 bg-white text-xs font-bold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              {saving ? 'Recording...' : 'Save Sale'}
            </button>
          </div>
        </motion.form>
      </div>
    </AnimatePresence>
  );
}
