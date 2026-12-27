import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingBag,
  Film,
  ClipboardList,
  Settings,
  Image as ImageIcon,
  MessageSquare,
  Plus,
  Trash2,
  Save,
  LogOut,
  ExternalLink,
  Search,
  MessageCircle,
  Check,
  X,
  Menu,
  AlertTriangle,
  RefreshCw,
  Printer,
  Cloud,
  Pencil,
  Briefcase,
  Bell,
  Download,
  Users,
  Tag,
  Fingerprint,
  Smartphone,
  Wallet,
  Share,
  PlusSquare,
  Eye,
  Phone,
  MapPin,
  Copy,
  Package,
} from 'lucide-react';
import { supabase, DEFAULT_SETTINGS, getStoreCategories, sendOrderStatusEmail } from '../lib/supabase';
import {
  NEW_CORK_BATCH_FLAG,
  NEW_CORK_BATCH_PRODUCTS,
  UPDATED_EXISTING_SANDALS,
} from '../lib/newCorkBatch';
import {
  PAYSTACK_BULK_FEE_FLAG,
  calcPaystackFee,
  calcPriceWithPaystackFee,
  estimateTakeHome,
} from '../lib/paystackFee';
import { mergeSiteContent } from '../lib/siteContent';
import { cleanWhatsAppNumber } from '../lib/whatsapp';
import { openPrintableProforma } from '../lib/proforma';
import {
  registerAdminServiceWorker,
  enableBrowserAlerts,
  getNotificationPermission,
  playNotificationChime,
  showLiveOrderSystemNotification,
  formatRelativeTime,
} from '../lib/adminPush';
import {
  isBiometricSupported,
  getBiometricLabel,
  hasLocalDevicePasskey,
  registerAdminBiometric,
  loginWithAdminBiometric,
} from '../lib/adminPasskey';
import { AdminTableSkeleton } from '../components/Skeletons';
import {
  CloudinaryUploadButton,
  PagesAndBannersPanel,
  ReviewsAndLookbookPanel,
} from './SiteContentPanels';
import {
  exportOrdersToCsv,
  OverviewAnalyticsCharts,
  CustomersCrmPanel,
  CouponsManagerPanel,
  RecordManualSaleModal,
} from './ProAdminPanels';
import DeleteConfirmModal from './DeleteConfirmModal';

import WhatsAppLogo from '../components/WhatsAppLogo';

const ALLOWED_ADMIN_EMAIL = 'muabbys@gmail.com';
const isAuthorizedAdmin = (sess) =>
  String(sess?.user?.email || '').trim().toLowerCase() === ALLOWED_ADMIN_EMAIL;

const GENDERS = ['Men', 'Ladies', 'Kids', 'Unisex'];
const QUICK_SIZE_PRESETS = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'];

const ORDER_STATUSES = [
  { value: 'new', label: 'New Order' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'packing', label: 'Packing' },
  { value: 'dispatched', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const PAYMENT_STATUSES = [
  { value: 'pending', label: 'Payment Pending', badge: 'bg-slate-100 text-slate-700 border-slate-300' },
  { value: 'deposit', label: 'Deposit Paid', badge: 'bg-[#FEFCE8] text-[#0B2E52] border-[#FFD400]' },
  { value: 'paid', label: 'Paid in Full', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'failed', label: 'Unpaid / Failed', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
];

function getPaymentBadge(status) {
  return PAYMENT_STATUSES.find((p) => p.value === status) || PAYMENT_STATUSES[0];
}

const BLANK_PRODUCT = {
  name: '',
  category: 'Slippers',
  gender: 'Unisex',
  material: 'Handcrafted Leather',
  color: 'Blue & White',
  description: '',
  retail_price: 180,
  wholesale_price: 135,
  wholesale_moq: 6,
  sizes: ['40', '41', '42', '43', '44', '45'],
  image_url: '/products/slippers/slipper-17-royal-blue-white-cross.webp',
  onfoot_image_url: '',
  badge: 'New Arrival',
  featured: false,
  in_stock: true,
  is_preorder: false,
  preorder_eta: 'Ready in 5–7 days',
  sort_order: 25,
};

export default function AdminApp() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState('signin');
  const [email, setEmail] = useState('muabbys@gmail.com');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [heroSlides, setHeroSlides] = useState([]);
  const [orders, setOrders] = useState([]);
  const [savedCustomers, setSavedCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [siteContent, setSiteContent] = useState(() => mergeSiteContent(DEFAULT_SETTINGS.site_content));

  const [dataLoading, setDataLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [savingContent, setSavingContent] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [statusNotice, setStatusNotice] = useState({ type: 'ok', text: '' });

  // Live Realtime Bell + PWA Install + Biometric + Manual Sale
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [bellOpen, setBellOpen] = useState(false);
  const [alertsEnabled, setAlertsEnabled] = useState(() => getNotificationPermission() === 'granted');
  const [biometricReady, setBiometricReady] = useState(() => hasLocalDevicePasskey());
  const [biometricBusy, setBiometricBusy] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(() => {
    try {
      return localStorage.getItem('muabbys_admin_install_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [isStandaloneApp] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true
    );
  });
  const [isIosDevice] = useState(() => {
    if (typeof navigator === 'undefined') return false;
    return /iphone|ipad|ipod/i.test(navigator.userAgent || '');
  });
  const [recordSaleOpen, setRecordSaleOpen] = useState(false);

  // Filters & Editors
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('All');
  const [prodGenderFilter, setProdGenderFilter] = useState('All');
  const [orderFilter, setOrderFilter] = useState('all'); // 'all' | 'retail' | 'wholesale' | 'preorder' | 'corporate'
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [deletingOrderId, setDeletingOrderId] = useState(null);
  const [bulkDeletingOrders, setBulkDeletingOrders] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [autoAddPaystackFee, setAutoAddPaystackFee] = useState(true);
  const [baseRetailInput, setBaseRetailInput] = useState('');
  const [baseWholesaleInput, setBaseWholesaleInput] = useState('');
  const [customSizeInput, setCustomSizeInput] = useState('');

  const openProductEditor = (prod, isNew = false) => {
    if (isNew || !prod?.id) {
      const baseRet = Number(prod?.retail_price || BLANK_PRODUCT.retail_price);
      const baseWhl = Number(prod?.wholesale_price || BLANK_PRODUCT.wholesale_price);
      setAutoAddPaystackFee(true);
      setBaseRetailInput(String(baseRet));
      setBaseWholesaleInput(String(baseWhl));
      setEditingProduct({
        ...BLANK_PRODUCT,
        ...(prod || {}),
        retail_price: calcPriceWithPaystackFee(baseRet),
        wholesale_price: calcPriceWithPaystackFee(baseWhl),
      });
    } else {
      setAutoAddPaystackFee(false);
      setBaseRetailInput(String(estimateTakeHome(prod.retail_price) || ''));
      setBaseWholesaleInput(String(estimateTakeHome(prod.wholesale_price) || ''));
      setEditingProduct({ ...prod });
    }
  };
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [savingCategories, setSavingCategories] = useState(false);
  const [editingOrderPayment, setEditingOrderPayment] = useState(null);
  const [savingOrderPayment, setSavingOrderPayment] = useState(false);

  const storeCategories = useMemo(
    () => getStoreCategories(settings, products),
    [settings, products]
  );

  useEffect(() => {
    const applyCheckedSession = async (nextSession) => {
      if (nextSession && !isAuthorizedAdmin(nextSession)) {
        await supabase.auth.signOut().catch(() => {});
        setSession(null);
        setAuthMsg(`Access is restricted to ${ALLOWED_ADMIN_EMAIL} only.`);
        return;
      }
      setSession(nextSession);
    };

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        let activeSession = data.session;
        if (activeSession?.expires_at && activeSession.expires_at * 1000 <= Date.now() + 60000) {
          const refreshed = await supabase.auth.refreshSession().catch(() => ({ data: { session: null }, error: true }));
          if (refreshed?.error || !refreshed?.data?.session) {
            await supabase.auth.signOut().catch(() => {});
            setSession(null);
            setAuthMsg('Your admin session expired. Please sign in again.');
            setAuthLoading(false);
            return;
          }
          activeSession = refreshed.data.session;
        }
        await applyCheckedSession(activeSession);
        setAuthLoading(false);
      })
      .catch(() => {
        setAuthLoading(false);
      });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      applyCheckedSession(nextSession);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    registerAdminServiceWorker();
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const adminUserId = session?.user?.id || null;

  useEffect(() => {
    if (!adminUserId) return undefined;
    loadAllData(false);

    // Live Realtime Order & Corporate Quote Bell + Chime Listener
    const channel = supabase
      .channel('muabbys-admin-live-orders')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          const newOrder = payload.new;
          if (!newOrder) return;
          setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
          setLiveAlerts((prev) => [
            {
              id: newOrder.id || Date.now(),
              code: newOrder.order_code,
              customer: newOrder.customer_name,
              amount: newOrder.total_amount,
              isCorp: String(newOrder.order_code || '').startsWith('CORP-'),
              createdAt: newOrder.created_at || new Date().toISOString(),
            },
            ...prev.slice(0, 14),
          ]);
          playNotificationChime();
          showLiveOrderSystemNotification(newOrder);
          notify(`New ${String(newOrder.order_code || '').startsWith('CORP-') ? 'Corporate Quote' : 'Order'}: ${newOrder.order_code}!`);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [adminUserId]);

  const notify = (text, type = 'ok') => {
    setStatusNotice({ type, text });
    clearTimeout(window.__adminNotice);
    window.__adminNotice = setTimeout(() => setStatusNotice({ type: 'ok', text: '' }), 3800);
  };

  async function loadAllData(silent = false, retriedJwt = false) {
    if (!silent) setDataLoading(true);
    setLoadError('');
    try {
      const [pRes, hRes, oRes, sRes, cRes, cpRes] = await Promise.all([
        supabase.from('products').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: false }),
        supabase.from('hero_slides').select('*').order('sort_order', { ascending: true }),
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200),
        supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('customers').select('*').order('updated_at', { ascending: false }),
        supabase.from('coupons').select('*').order('created_at', { ascending: false }),
      ]);

      const firstErr = pRes.error || hRes.error || oRes.error || sRes.error;
      if (firstErr) {
        const isJwtExpired =
          /jwt expired/i.test(firstErr.message || '') || firstErr.code === 'PGRST301';
        if (isJwtExpired && !retriedJwt) {
          const refreshed = await supabase.auth
            .refreshSession()
            .catch(() => ({ data: { session: null }, error: true }));
          if (!refreshed?.error && refreshed?.data?.session) {
            return loadAllData(silent, true);
          }
          await supabase.auth.signOut().catch(() => {});
          setSession(null);
          setAuthMsg('Your admin session expired. Please sign in again.');
          return;
        }
        setLoadError(`Could not sync all shop records: ${firstErr.message}`);
      }

      let loadedProducts = pRes.data || [];
      let loadedSettings = sRes.data || null;

      // One-time authenticated sync of Dec 27 studio cork sandals & denim slides into live Supabase
      if (
        pRes.data &&
        loadedSettings &&
        !loadedSettings?.site_content?.[NEW_CORK_BATCH_FLAG]
      ) {
        try {
          const alreadyHasFee = Boolean(loadedSettings?.site_content?.[PAYSTACK_BULK_FEE_FLAG]);
          const maybeFee = (n) => (alreadyHasFee ? calcPriceWithPaystackFee(n) : n);
          const existingSlugs = new Set(loadedProducts.map((p) => p.slug));
          const missing = NEW_CORK_BATCH_PRODUCTS.filter((p) => !existingSlugs.has(p.slug)).map((p) => ({
            ...p,
            retail_price: maybeFee(p.retail_price),
            wholesale_price: maybeFee(p.wholesale_price),
          }));
          if (missing.length > 0) {
            await supabase.from('products').insert(missing);
          }
          for (const item of NEW_CORK_BATCH_PRODUCTS) {
            if (existingSlugs.has(item.slug)) {
              await supabase
                .from('products')
                .update({
                  ...item,
                  retail_price: maybeFee(item.retail_price),
                  wholesale_price: maybeFee(item.wholesale_price),
                })
                .eq('slug', item.slug);
            }
          }
          for (const [slug, patch] of Object.entries(UPDATED_EXISTING_SANDALS)) {
            if (existingSlugs.has(slug)) {
              const finalPatch = { ...patch };
              if (finalPatch.retail_price) finalPatch.retail_price = maybeFee(finalPatch.retail_price);
              if (finalPatch.wholesale_price) finalPatch.wholesale_price = maybeFee(finalPatch.wholesale_price);
              await supabase.from('products').update(finalPatch).eq('slug', slug);
            }
          }
          const nextSiteContent = {
            ...(loadedSettings.site_content || {}),
            [NEW_CORK_BATCH_FLAG]: true,
          };
          await supabase
            .from('store_settings')
            .update({ site_content: nextSiteContent })
            .eq('id', 1);
          const refreshed = await supabase
            .from('products')
            .select('*')
            .order('sort_order', { ascending: true })
            .order('created_at', { ascending: false });
          if (refreshed.data) loadedProducts = refreshed.data;
          loadedSettings = { ...loadedSettings, site_content: nextSiteContent };
        } catch {
          // non-blocking; storefront fallback still displays them until synced
        }
      }

      // One-time authenticated sync: bake 1.95% Paystack charge into all already-posted products
      if (
        loadedProducts.length > 0 &&
        loadedSettings &&
        !loadedSettings?.site_content?.[PAYSTACK_BULK_FEE_FLAG]
      ) {
        try {
          await Promise.all(
            loadedProducts.map((p) =>
              supabase
                .from('products')
                .update({
                  retail_price: calcPriceWithPaystackFee(p.retail_price) || p.retail_price,
                  wholesale_price: calcPriceWithPaystackFee(p.wholesale_price) || p.wholesale_price,
                })
                .eq('id', p.id)
            )
          );
          const nextSiteContent = {
            ...(loadedSettings.site_content || {}),
            [PAYSTACK_BULK_FEE_FLAG]: true,
          };
          await supabase
            .from('store_settings')
            .update({ site_content: nextSiteContent })
            .eq('id', 1);
          const refreshed = await supabase
            .from('products')
            .select('*')
            .order('sort_order', { ascending: true })
            .order('created_at', { ascending: false });
          if (refreshed.data) loadedProducts = refreshed.data;
          loadedSettings = { ...loadedSettings, site_content: nextSiteContent };
          notify('1.95% Paystack charge applied cleanly to all existing products!');
        } catch {
          // non-blocking
        }
      }

      if (pRes.data) setProducts(loadedProducts);
      if (hRes.data) setHeroSlides(hRes.data);
      if (oRes.data) setOrders(oRes.data);
      if (cRes.data) setSavedCustomers(cRes.data);
      if (cpRes.data) setCoupons(cpRes.data);
      if (loadedSettings) {
        const merged = { ...DEFAULT_SETTINGS, ...loadedSettings };
        setSettings(merged);
        setSiteContent(mergeSiteContent(merged.site_content));
      }
    } catch (err) {
      setLoadError(err?.message || 'Unable to connect to your shop database. Please check your internet and retry.');
    } finally {
      setDataLoading(false);
    }
  }

  async function handleInstallAdminApp() {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
      return;
    }
    setInstallGuideOpen(true);
  }

  function dismissInstallBanner() {
    setInstallBannerDismissed(true);
    try {
      localStorage.setItem('muabbys_admin_install_dismissed', '1');
    } catch {}
  }

  async function handleEnableAlerts() {
    const res = await enableBrowserAlerts(session?.user?.email || '');
    if (res.ok) {
      setAlertsEnabled(true);
      playNotificationChime();
      notify('Live chime & phone alerts turned on!');
    } else {
      notify(res.message, 'error');
    }
  }

  async function handleRegisterBiometric() {
    setBiometricBusy(true);
    const res = await registerAdminBiometric();
    setBiometricBusy(false);
    if (res.ok) {
      setBiometricReady(true);
      notify(`${res.deviceLabel} enabled! Next time sign in with 1 tap.`);
    } else {
      notify(res.message, 'error');
    }
  }

  async function handleBiometricLogin() {
    setAuthMsg('');
    setBiometricBusy(true);
    const res = await loginWithAdminBiometric();
    setBiometricBusy(false);
    if (!res.ok) setAuthMsg(res.message);
  }

  async function handleAddCustomer(form) {
    const { error } = await supabase.from('customers').insert([form]);
    if (error) notify(`Could not save contact: ${error.message}`, 'error');
    else {
      await loadAllData();
      notify('VIP customer / reseller saved!');
    }
  }

  async function runVerifiedDelete(table, ids, retriedJwt = false) {
    const cleanIds = Array.from(new Set((ids || []).filter(Boolean)));
    if (cleanIds.length === 0) return { ok: true, deletedIds: [] };
    const { data, error } = await supabase
      .from(table)
      .delete()
      .in('id', cleanIds)
      .select('id');
    if (error) {
      const isJwtExpired =
        /jwt expired/i.test(error.message || '') || error.code === 'PGRST301';
      if (isJwtExpired && !retriedJwt) {
        const refreshed = await supabase.auth
          .refreshSession()
          .catch(() => ({ data: { session: null }, error: true }));
        if (!refreshed?.error && refreshed?.data?.session) {
          return runVerifiedDelete(table, cleanIds, true);
        }
      }
      return { ok: false, error: error.message, deletedIds: [] };
    }
    const deletedIds = (data || []).map((row) => row.id);
    if (deletedIds.length === 0) {
      return {
        ok: false,
        error: `Database blocked deleting from ${table}. Please run the Supabase DELETE policy SQL or re-login as admin.`,
        deletedIds: [],
      };
    }
    return { ok: true, deletedIds };
  }

  async function handleDeleteCustomer(target, options = { deleteOrders: true }) {
    const customer =
      typeof target === 'string'
        ? { id: target, saved: true, name: 'Contact', orderIds: [] }
        : target;
    if (!customer) return { ok: false };

    const deleteOrders = options?.deleteOrders !== false;
    const savedIds = customer.saved && customer.id ? [customer.id] : [];
    const linkedOrderIds = deleteOrders ? customer.orderIds || [] : [];

    if (savedIds.length === 0 && linkedOrderIds.length === 0) {
      notify('Nothing to delete for this customer.', 'error');
      return { ok: false };
    }

    if (savedIds.length > 0) {
      const cRes = await runVerifiedDelete('customers', savedIds);
      if (!cRes.ok) {
        notify(`Could not delete customer: ${cRes.error}`, 'error');
        return { ok: false };
      }
      setSavedCustomers((prev) => prev.filter((c) => !cRes.deletedIds.includes(c.id)));
    }

    let deletedOrdersCount = 0;
    if (linkedOrderIds.length > 0) {
      const oRes = await runVerifiedDelete('orders', linkedOrderIds);
      if (!oRes.ok) {
        notify(`Could not delete customer orders: ${oRes.error}`, 'error');
        await loadAllData(true);
        return { ok: false };
      }
      deletedOrdersCount = oRes.deletedIds.length;
      setOrders((prev) => prev.filter((o) => !oRes.deletedIds.includes(o.id)));
      setSelectedOrderIds((prev) => prev.filter((id) => !oRes.deletedIds.includes(id)));
    }

    notify(
      deletedOrdersCount > 0
        ? `Deleted ${customer.name} and ${deletedOrdersCount} linked order${deletedOrdersCount === 1 ? '' : 's'}.`
        : `Deleted saved contact ${customer.name}.`
    );
    return { ok: true };
  }

  async function handleBulkDeleteCustomers(customersList = [], options = { deleteOrders: true }) {
    const deleteOrders = options?.deleteOrders !== false;
    const savedIds = customersList.filter((c) => c.saved && c.id).map((c) => c.id);
    const linkedOrderIds = deleteOrders
      ? customersList.flatMap((c) => c.orderIds || [])
      : [];

    if (savedIds.length === 0 && linkedOrderIds.length === 0) return { ok: false };

    let deletedContacts = 0;
    let deletedOrders = 0;

    if (savedIds.length > 0) {
      const cRes = await runVerifiedDelete('customers', savedIds);
      if (!cRes.ok) {
        notify(`Could not delete selected contacts: ${cRes.error}`, 'error');
        return { ok: false };
      }
      deletedContacts = cRes.deletedIds.length;
      setSavedCustomers((prev) => prev.filter((c) => !cRes.deletedIds.includes(c.id)));
    }

    if (linkedOrderIds.length > 0) {
      const oRes = await runVerifiedDelete('orders', linkedOrderIds);
      if (!oRes.ok) {
        notify(`Could not delete linked orders: ${oRes.error}`, 'error');
        await loadAllData(true);
        return { ok: false };
      }
      deletedOrders = oRes.deletedIds.length;
      setOrders((prev) => prev.filter((o) => !oRes.deletedIds.includes(o.id)));
      setSelectedOrderIds((prev) => prev.filter((id) => !oRes.deletedIds.includes(id)));
    }

    notify(
      `Deleted ${customersList.length} customer${customersList.length === 1 ? '' : 's'}${
        deletedOrders > 0 ? ` and ${deletedOrders} linked order${deletedOrders === 1 ? '' : 's'}` : ''
      }${deletedContacts > 0 && deletedOrders === 0 ? ` (${deletedContacts} saved)` : ''}.`
    );
    return { ok: true };
  }

  async function handleCreateCoupon(payload) {
    const { error } = await supabase.from('coupons').insert([payload]);
    if (error) notify(`Could not create promo code: ${error.message}`, 'error');
    else {
      await loadAllData();
      notify(`Promo code ${payload.code} is now live at checkout!`);
    }
  }

  async function handleToggleCoupon(cp) {
    const { error } = await supabase.from('coupons').update({ active: !cp.active }).eq('id', cp.id);
    if (error) notify(error.message, 'error');
    else {
      setCoupons((prev) => prev.map((x) => (x.id === cp.id ? { ...x, active: !cp.active } : x)));
      notify(`${cp.code} ${!cp.active ? 'activated' : 'paused'}.`);
    }
  }

  function openConfirmDialog(config) {
    setConfirmDialog(config);
  }

  async function runConfirmDialogAction(fn) {
    if (!fn) return;
    setConfirmBusy(true);
    try {
      await fn();
      setConfirmDialog(null);
    } finally {
      setConfirmBusy(false);
    }
  }

  function handleDeleteCoupon(id) {
    const cp = coupons.find((x) => x.id === id);
    openConfirmDialog({
      eyebrow: 'Delete Promo Code',
      title: 'Remove this promo code?',
      highlight: cp ? `${cp.code} · ${cp.discount_type === 'percent' ? `${cp.discount_value}% OFF` : `GHS ${cp.discount_value} OFF`}` : 'Promo Code',
      description: 'Customers will no longer be able to apply this code at checkout. This cannot be undone.',
      confirmLabel: 'Delete Promo Code',
      onConfirm: async () => {
        const { error } = await supabase.from('coupons').delete().eq('id', id);
        if (error) notify(error.message, 'error');
        else {
          await loadAllData();
          notify('Promo code deleted.');
        }
      },
    });
  }

  async function handleRecordManualOrder(payload) {
    const { error } = await supabase.from('orders').insert([payload]);
    if (error) notify(`Could not record sale: ${error.message}`, 'error');
    else {
      await loadAllData();
      notify(`Sale ${payload.order_code} recorded!`);
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthMsg('');
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail !== ALLOWED_ADMIN_EMAIL) {
      setAuthMsg(`Only the official Shop Manager account (${ALLOWED_ADMIN_EMAIL}) can sign in here.`);
      return;
    }
    setAuthBusy(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) setAuthMsg(error.message);
      else if (data?.session && !isAuthorizedAdmin(data.session)) {
        await supabase.auth.signOut().catch(() => {});
        setAuthMsg(`Access is restricted to ${ALLOWED_ADMIN_EMAIL} only.`);
      }
    } catch (err) {
      setAuthMsg(err?.message || 'Network error while signing in.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.trim()) {
      notify('Please enter a name for this footwear item.', 'error');
      return;
    }

    setSavingProduct(true);
    try {
      const isNew = !editingProduct.id;
      const slug =
        editingProduct.slug ||
        `${editingProduct.category.toLowerCase().replace(/\s+/g, '-')}-${editingProduct.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;

      const payload = {
        slug,
        name: editingProduct.name.trim(),
        category: editingProduct.category,
        gender: GENDERS.includes(editingProduct.gender) ? editingProduct.gender : 'Unisex',
        material: editingProduct.material || 'Handcrafted Leather',
        color: editingProduct.color || 'Classic',
        description: editingProduct.description || '',
        retail_price: Number(editingProduct.retail_price) || 180,
        wholesale_price: Number(editingProduct.wholesale_price) || 135,
        wholesale_moq: Number(editingProduct.wholesale_moq) || 6,
        sizes:
          Array.isArray(editingProduct.sizes) && editingProduct.sizes.length > 0
            ? editingProduct.sizes.map((s) => String(s).trim()).filter(Boolean)
            : ['40', '41', '42', '43', '44', '45'],
        image_url: editingProduct.image_url,
        onfoot_image_url: editingProduct.onfoot_image_url || null,
        badge: editingProduct.badge || null,
        featured: Boolean(editingProduct.featured),
        in_stock: Boolean(editingProduct.in_stock),
        is_preorder: Boolean(editingProduct.is_preorder),
        preorder_eta: (editingProduct.preorder_eta || 'Ready in 5–7 days').trim(),
        sort_order: Number(editingProduct.sort_order) || 50,
      };

      const res = isNew
        ? await supabase.from('products').insert([payload])
        : await supabase.from('products').update(payload).eq('id', editingProduct.id);

      if (res.error) {
        notify(`Could not save item: ${res.error.message}`, 'error');
        return;
      }
      setEditingProduct(null);
      await loadAllData(true);
      notify(isNew ? 'New footwear added to your live store!' : 'Footwear updated cleanly.');
    } finally {
      setSavingProduct(false);
    }
  }

  function handleDeleteProduct(prod) {
    openConfirmDialog({
      eyebrow: 'Remove Footwear',
      title: 'Delete product from store?',
      highlight: `${prod.name} · ${prod.category || 'Footwear'} · GHS ${Number(prod.retail_price || 0).toLocaleString()}`,
      description: 'This permanently removes the item from your live catalog and storefront.',
      confirmLabel: 'Remove Product',
      onConfirm: async () => {
        const { error } = await supabase.from('products').delete().eq('id', prod.id);
        if (error) notify(`Delete failed: ${error.message}`, 'error');
        else {
          await loadAllData();
          notify('Item removed from store.');
        }
      },
    });
  }

  async function handleSetProductAvailability(prod, mode) {
    const next =
      mode === 'in_stock'
        ? { in_stock: true, is_preorder: false }
        : mode === 'preorder'
        ? { in_stock: false, is_preorder: true, preorder_eta: prod.preorder_eta || 'Ready in 5–7 days' }
        : { in_stock: false, is_preorder: false };

    const { error } = await supabase.from('products').update(next).eq('id', prod.id);
    if (error) {
      notify(`Could not update stock status: ${error.message}`, 'error');
      return;
    }
    setProducts((prev) => prev.map((p) => (p.id === prod.id ? { ...p, ...next } : p)));
    notify(
      `${prod.name} set to ${
        mode === 'in_stock' ? 'In Stock' : mode === 'preorder' ? 'Pre-Order' : 'Out of Stock'
      }.`
    );
  }

  function getAvailabilityKey(p) {
    if (p.is_preorder) return 'preorder';
    return p.in_stock ? 'in_stock' : 'out_of_stock';
  }

  async function handleSaveSlide(slide) {
    const { error } = await supabase
      .from('hero_slides')
      .update({
        chapter_label: slide.chapter_label,
        eyebrow: slide.eyebrow,
        headline: slide.headline,
        subheadline: slide.subheadline,
        media_type: slide.media_type,
        media_url: slide.media_url,
        poster_url: slide.poster_url || null,
        featured_product_slug: slide.featured_product_slug || null,
        cta_label: slide.cta_label,
        cta_category: slide.cta_category,
        active: slide.active,
      })
      .eq('id', slide.id);
    if (error) notify(`Could not save slide: ${error.message}`, 'error');
    else {
      await loadAllData();
      notify(`Saved hero slide "${slide.headline.slice(0, 26)}..."`);
    }
  }

  async function handleAddSlide() {
    const nextOrder = heroSlides.length + 1;
    const { error } = await supabase.from('hero_slides').insert([
      {
        chapter_label: `0${nextOrder} · New Banner`,
        eyebrow: "MUABBY'S COLLECTION · NEW DROP",
        headline: 'Fresh Handcrafted Arrivals',
        subheadline: 'Available for single-pair retail and mixed-size wholesale cartons across Ghana.',
        media_type: 'image',
        media_url: '/brand/banner-personal-wear.webp',
        cta_label: 'Shop Collection',
        cta_category: 'All',
        active: true,
        sort_order: nextOrder,
      },
    ]);
    if (error) notify(`Could not add slide: ${error.message}`, 'error');
    else {
      await loadAllData();
      notify('New hero slide created! Upload your photo or video below.');
    }
  }

  function handleDeleteSlide(slide) {
    if (heroSlides.length <= 1) {
      notify('Keep at least 1 hero slide active on your homepage.', 'error');
      return;
    }
    openConfirmDialog({
      eyebrow: 'Delete Hero Banner',
      title: 'Delete this homepage slide?',
      highlight: slide.headline || 'Homepage Hero Slide',
      description: 'This removes the banner slide from your storefront hero carousel permanently.',
      confirmLabel: 'Delete Hero Slide',
      onConfirm: async () => {
        const { error } = await supabase.from('hero_slides').delete().eq('id', slide.id);
        if (error) notify(error.message, 'error');
        else {
          await loadAllData();
          notify('Hero slide deleted.');
        }
      },
    });
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    const clean = newCategoryInput.trim();
    if (!clean) return;
    if (storeCategories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      notify(`"${clean}" is already in your categories.`, 'error');
      return;
    }
    setSavingCategories(true);
    const nextCats = [...storeCategories, clean];
    const { error } = await supabase
      .from('store_settings')
      .update({ categories: nextCats })
      .eq('id', 1);
    setSavingCategories(false);
    if (error) {
      notify(`Could not add category: ${error.message}`, 'error');
    } else {
      setSettings((prev) => ({ ...prev, categories: nextCats }));
      setNewCategoryInput('');
      notify(`Category "${clean}" added! It now shows on your homepage.`);
    }
  }

  async function handleRemoveCategory(catName) {
    if (storeCategories.length <= 1) {
      notify('Keep at least 1 category active.', 'error');
      return;
    }
    const usedCount = products.filter((p) => p.category === catName).length;
    if (usedCount > 0) {
      notify(`"${catName}" still has ${usedCount} footwear items. Reassign them first.`, 'error');
      return;
    }
    const nextCats = storeCategories.filter((c) => c !== catName);
    const { error } = await supabase
      .from('store_settings')
      .update({ categories: nextCats })
      .eq('id', 1);
    if (error) notify(`Could not remove category: ${error.message}`, 'error');
    else {
      setSettings((prev) => ({ ...prev, categories: nextCats }));
      if (prodCatFilter === catName) setProdCatFilter('All');
      notify(`Category "${catName}" removed.`);
    }
  }

  async function handleUpdateOrderStatus(orderId, fulfillment_status) {
    const { error } = await supabase.from('orders').update({ fulfillment_status }).eq('id', orderId);
    if (error) notify(`Status update failed: ${error.message}`, 'error');
    else {
      const targetOrder = orders.find((o) => o.id === orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, fulfillment_status } : o)));
      setSelectedOrder((prev) => (prev && prev.id === orderId ? { ...prev, fulfillment_status } : prev));
      if (targetOrder) {
        sendOrderStatusEmail({ ...targetOrder, fulfillment_status });
      }
      notify('Order status updated & customer notified via SMS/Email.');
    }
  }

  function handleDeleteOrder(ord) {
    openConfirmDialog({
      eyebrow: 'Delete Order',
      title: `Delete order ${ord.order_code}?`,
      highlight: `${ord.order_code} · ${ord.customer_name || 'Shopper'}${Number(ord.total_amount || 0) > 0 ? ` · GHS ${Number(ord.total_amount).toLocaleString()}` : ''}`,
      description: 'This permanently deletes the order record from your dashboard and sales totals. This cannot be undone.',
      confirmLabel: `Delete ${ord.order_code}`,
      onConfirm: async () => {
        setDeletingOrderId(ord.id);
        try {
          const res = await runVerifiedDelete('orders', [ord.id]);
          if (!res.ok) {
            notify(`Could not delete order: ${res.error}`, 'error');
          } else {
            setOrders((prev) => prev.filter((o) => o.id !== ord.id));
            setSelectedOrderIds((prev) => prev.filter((id) => id !== ord.id));
            setSelectedOrder((prev) => (prev && prev.id === ord.id ? null : prev));
            if (editingOrderPayment?.id === ord.id) setEditingOrderPayment(null);
            notify(`Deleted order ${ord.order_code}.`);
          }
        } finally {
          setDeletingOrderId(null);
        }
      },
    });
  }

  function toggleSelectOrder(orderId) {
    setSelectedOrderIds((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  }

  function toggleSelectAllFilteredOrders() {
    const visibleIds = filteredOrders.map((o) => o.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedOrderIds.includes(id));
    if (allSelected) {
      setSelectedOrderIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedOrderIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  }

  function handleBulkDeleteOrders() {
    const visibleSet = new Set(filteredOrders.map((o) => o.id));
    const targetIds = selectedOrderIds.filter((id) => visibleSet.has(id));
    if (targetIds.length === 0) return;
    const totalValue = filteredOrders
      .filter((o) => targetIds.includes(o.id))
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    openConfirmDialog({
      eyebrow: 'Bulk Delete Orders',
      title: `Delete ${targetIds.length} selected order${targetIds.length === 1 ? '' : 's'}?`,
      highlight: `${targetIds.length} order${targetIds.length === 1 ? '' : 's'} selected${totalValue > 0 ? ` · Combined total GHS ${totalValue.toLocaleString()}` : ''}`,
      description: 'Every selected order will be permanently removed from your shop database. This cannot be undone.',
      confirmLabel: `Delete ${targetIds.length} Order${targetIds.length === 1 ? '' : 's'}`,
      onConfirm: async () => {
        setBulkDeletingOrders(true);
        try {
          const res = await runVerifiedDelete('orders', targetIds);
          if (!res.ok) {
            notify(`Bulk delete failed: ${res.error}`, 'error');
          } else {
            const deletedSet = new Set(res.deletedIds);
            setOrders((prev) => prev.filter((o) => !deletedSet.has(o.id)));
            setSelectedOrderIds((prev) => prev.filter((id) => !deletedSet.has(id)));
            notify(`Deleted ${res.deletedIds.length} order${res.deletedIds.length === 1 ? '' : 's'}.`);
          }
        } finally {
          setBulkDeletingOrders(false);
        }
      },
    });
  }

  function openOrderPaymentEditor(ord) {
    if (editingOrderPayment?.id === ord.id) {
      setEditingOrderPayment(null);
      return;
    }
    setEditingOrderPayment({
      id: ord.id,
      order_code: ord.order_code,
      total_amount: String(ord.total_amount ?? 0),
      delivery_fee: String(ord.delivery_fee ?? 0),
      payment_status: ord.payment_status || 'pending',
      payment_reference: ord.payment_reference || '',
      notes: ord.notes || '',
    });
  }

  async function handleSaveOrderPayment(e) {
    e.preventDefault();
    if (!editingOrderPayment) return;
    setSavingOrderPayment(true);
    try {
      const total = Math.max(0, Number(editingOrderPayment.total_amount) || 0);
      const delivery = Math.max(0, Number(editingOrderPayment.delivery_fee) || 0);
      const subtotal = Math.max(0, total - delivery);
      const payload = {
        subtotal,
        delivery_fee: delivery,
        total_amount: total,
        payment_status: editingOrderPayment.payment_status || 'pending',
        payment_reference: editingOrderPayment.payment_reference.trim(),
        notes: editingOrderPayment.notes.trim(),
      };
      const { error } = await supabase
        .from('orders')
        .update(payload)
        .eq('id', editingOrderPayment.id);
      if (error) {
        notify(`Could not update quote/payment: ${error.message}`, 'error');
      } else {
        setOrders((prev) =>
          prev.map((o) => (o.id === editingOrderPayment.id ? { ...o, ...payload } : o))
        );
        notify(`Saved price & payment status for ${editingOrderPayment.order_code}.`);
        setEditingOrderPayment(null);
      }
    } finally {
      setSavingOrderPayment(false);
    }
  }

  async function handleQuickMarkPaid(ord) {
    const { error } = await supabase
      .from('orders')
      .update({ payment_status: 'paid' })
      .eq('id', ord.id);
    if (error) notify(`Could not mark paid: ${error.message}`, 'error');
    else {
      setOrders((prev) =>
        prev.map((o) => (o.id === ord.id ? { ...o, payment_status: 'paid' } : o))
      );
      setSelectedOrder((prev) =>
        prev && prev.id === ord.id ? { ...prev, payment_status: 'paid' } : prev
      );
      notify(`${ord.order_code} marked as Paid in Full.`);
    }
  }

  async function handleSaveSiteContent() {
    setSavingContent(true);
    try {
      const { error } = await supabase
        .from('store_settings')
        .update({ site_content: siteContent })
        .eq('id', 1);
      if (error) notify(`Could not save page changes: ${error.message}`, 'error');
      else notify('Live banners, story, reviews & FAQ saved!');
    } finally {
      setSavingContent(false);
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const { error } = await supabase
        .from('store_settings')
        .update({
          store_name: settings.store_name,
          tagline: settings.tagline,
          whatsapp_number: settings.whatsapp_number,
          phone_display: settings.phone_display,
          email: settings.email,
          shop_location: settings.shop_location,
          instagram_handle: settings.instagram_handle,
          tiktok_handle: settings.tiktok_handle,
          facebook_handle: settings.facebook_handle,
          delivery_fee_local: Number(settings.delivery_fee_local) || 35,
          delivery_fee_nationwide: Number(settings.delivery_fee_nationwide) || 60,
          free_delivery_threshold: Number(settings.free_delivery_threshold) || 900,
          wholesale_min_pairs: Number(settings.wholesale_min_pairs) || 6,
          paystack_public_key: settings.paystack_public_key || '',
          cloudinary_cloud_name: (settings.cloudinary_cloud_name || 'ipc8ez8g').trim(),
          cloudinary_upload_preset: (settings.cloudinary_upload_preset || 'muabbys_assets').trim(),
          announcement_items: settings.announcement_items || DEFAULT_SETTINGS.announcement_items,
        })
        .eq('id', 1);
      if (error) notify(`Could not save settings: ${error.message}`, 'error');
      else notify('Shop settings & Cloudinary connection saved!');
    } finally {
      setSavingSettings(false);
    }
  }

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p) => {
      const catOk =
        prodCatFilter === 'All'
          ? true
          : prodCatFilter === 'Pre-Order'
          ? Boolean(p.is_preorder)
          : p.category === prodCatFilter;
      const pGender = p.gender || 'Unisex';
      const genderOk = prodGenderFilter === 'All' || pGender === prodGenderFilter;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.color || '').toLowerCase().includes(q) ||
        (p.material || '').toLowerCase().includes(q) ||
        pGender.toLowerCase().includes(q);
      return catOk && genderOk && qOk;
    });
  }, [products, prodSearch, prodCatFilter, prodGenderFilter]);

  const resolveOrderItemImage = (item) => {
    if (!item) return '';
    if (item.image_url) return item.image_url;
    if (item.image) return item.image;
    const match = products.find(
      (p) =>
        (item.id && p.id === item.id) ||
        (item.slug && p.slug === item.slug) ||
        (item.name && p.name?.toLowerCase() === String(item.name).toLowerCase())
    );
    return match?.image_url || '';
  };

  const corporateOrders = useMemo(
    () => orders.filter((o) => String(o.order_code || '').startsWith('CORP-')),
    [orders]
  );

  const preorderOrders = useMemo(
    () => orders.filter((o) => Array.isArray(o.items) && o.items.some((it) => it.is_preorder)),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'corporate') return corporateOrders;
    if (orderFilter === 'preorder') return preorderOrders;
    if (orderFilter === 'retail') return orders.filter((o) => o.order_type === 'retail');
    if (orderFilter === 'wholesale') {
      return orders.filter(
        (o) =>
          (o.order_type === 'wholesale' || o.order_type === 'mixed') &&
          !String(o.order_code || '').startsWith('CORP-')
      );
    }
    return orders;
  }, [orders, corporateOrders, preorderOrders, orderFilter]);

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.fulfillment_status !== 'cancelled' && o.payment_status === 'paid')
        .reduce((sum, o) => sum + Number(o.total_amount || 0), 0),
    [orders]
  );

  const totalPaystackFees = useMemo(
    () =>
      Number(
        orders
          .filter(
            (o) =>
              o.fulfillment_status !== 'cancelled' &&
              o.payment_status === 'paid' &&
              (/paystack|momo|card/i.test(String(o.payment_method || '')) ||
                Boolean(o.payment_reference))
          )
          .reduce((sum, o) => sum + calcPaystackFee(o.total_amount), 0)
          .toFixed(2)
      ),
    [orders]
  );

  const netTakeHomeRevenue = useMemo(
    () => Math.max(0, Number((totalRevenue - totalPaystackFees).toFixed(2))),
    [totalRevenue, totalPaystackFees]
  );

  const pendingOrdersCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.fulfillment_status !== 'cancelled' &&
          o.payment_status !== 'paid' &&
          !String(o.order_code || '').startsWith('CORP-')
      ).length,
    [orders]
  );

  const NAV_ITEMS = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'catalog', label: 'Footwear', badge: products.length, icon: ShoppingBag },
    { id: 'orders', label: 'Orders & Quotes', badge: orders.length, icon: ClipboardList },
    { id: 'customers', label: 'Customers & Resellers', icon: Users },
    { id: 'coupons', label: 'Promo Codes', badge: coupons.filter((c) => c.active).length, icon: Tag },
    { id: 'hero', label: 'Hero Media', icon: Film },
    { id: 'pages', label: 'Banners & Pages', icon: ImageIcon },
    { id: 'reviews', label: 'Reviews & Lookbook', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // AUTH LOADING SCREEN
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F9FC] flex flex-col items-center justify-center gap-3 p-4">
        <img src="/brand/muabbys-crest.webp" alt="Muabby's" className="w-14 h-14 object-contain" />
        <div className="text-xs font-semibold text-[#0B2E52]">Opening Muabby’s Shop Manager...</div>
      </div>
    );
  }

  // PLAIN-ENGLISH LOGIN SCREEN (Full-bleed Abigail background + translucent glass form on mobile & desktop, portrait framed left on desktop)
  if (!session) {
    return (
      <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#071E36]">
        {/* FULL-PAGE BACKGROUND: ABIGAIL PORTRAIT */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          {/* Mobile & Tablet: Full-screen crisp portrait */}
          <img
            src="/brand/abigail-founder.jpg"
            alt="Abigail Abanamu — Founder, Muabby's Collection"
            className="lg:hidden w-full h-full object-cover object-[center_16%]"
          />

          {/* Desktop: Full-bleed soft backdrop + crisp portrait anchored cleanly on the LEFT */}
          <img
            src="/brand/abigail-founder.jpg"
            alt=""
            aria-hidden="true"
            className="hidden lg:block absolute inset-0 w-full h-full object-cover object-center scale-105 blur-md opacity-75"
          />
          <img
            src="/brand/abigail-founder.jpg"
            alt="Abigail Abanamu — Founder & Creative Director, Muabby's Collection"
            className="hidden lg:block absolute inset-y-0 left-0 w-[64%] xl:w-[60%] h-full object-cover object-[center_16%] [mask-image:linear-gradient(to_right,black_70%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,black_70%,transparent_100%)]"
          />

          {/* Balanced readability scrim so Abigail stays bright while white text stays crisp */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#071E36]/80 via-[#0B2E52]/30 to-[#071E36]/20 lg:bg-gradient-to-r lg:from-[#071E36]/25 lg:via-[#0B2E52]/35 lg:to-[#071E36]/65" />
        </div>

        {/* FOREGROUND CONTENT LAYER */}
        <div className="relative z-10 min-h-[100dvh] flex flex-col justify-between p-4 sm:p-6 lg:p-10">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 bg-[#0B2E52]/55 backdrop-blur-md border border-white/25 px-3 py-1.5">
              <span className="w-2 h-2 bg-[#FFD400] shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                Muabby&apos;s Owner Portal
              </span>
            </div>
            <a
              href="/"
              className="text-xs font-semibold text-white hover:text-[#FFD400] transition-colors bg-[#0B2E52]/55 backdrop-blur-md border border-white/25 px-3 py-1.5"
            >
              ← Back to Shop
            </a>
          </div>

          {/* Center / Right Glass Sign-In Form */}
          <div className="w-full flex flex-col lg:flex-row items-center lg:items-end justify-center lg:justify-between gap-8 my-auto pt-36 sm:pt-48 lg:pt-0 pb-4 lg:pb-0">
            {/* Desktop Bottom-Left Founder Plate over Abigail's Portrait */}
            <div className="hidden lg:block max-w-md border-l-4 border-l-[#FFD400] pl-5 py-1">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400] drop-shadow">
                Founder &amp; Creative Director
              </div>
              <div className="font-editorial text-4xl font-bold text-white mt-1 leading-tight drop-shadow">
                Abigail Abanamu
              </div>
              <p className="text-xs xl:text-sm text-white/90 mt-1.5 leading-relaxed drop-shadow">
                Muabby&apos;s Collection — Handcrafted Footwear, Wholesale Cartons &amp; Corporate Supply across Ghana.
              </p>
            </div>

            {/* Translucent Frosted Glass Sign-In Card (Right side on desktop, centered on mobile) */}
            <div className="w-full max-w-md lg:mr-4 xl:mr-10 bg-[#0B2E52]/45 backdrop-blur-xl border border-white/30 border-t-4 border-t-[#FFD400] shadow-2xl p-6 sm:p-8 text-white">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="bg-white/90 px-4 py-2 mb-3.5 border border-white/60 shadow-sm">
                  <img
                    src="/brand/muabbys-logo-full.webp"
                    alt="Muabby's Collection"
                    className="w-32 sm:w-36 h-auto object-contain"
                  />
                </div>
                <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-white leading-tight drop-shadow-sm">
                  Welcome Back, Abigail
                </h1>
                <p className="text-xs text-white/85 mt-1">
                  Sign in to manage footwear, orders, wholesale cartons &amp; corporate quotes.
                </p>
              </div>

              {authMsg && (
                <div className="mb-4 p-3 bg-white/20 backdrop-blur-md border border-[#FFD400]/70 text-xs text-white font-medium">
                  {authMsg}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-white/90 mb-1">Admin Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white/15 backdrop-blur-md border border-white/35 text-white placeholder:text-white/65 focus:outline-none focus:bg-white/25 focus:border-[#FFD400]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/90 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 text-sm bg-white/15 backdrop-blur-md border border-white/35 text-white placeholder:text-white/65 focus:outline-none focus:bg-white/25 focus:border-[#FFD400]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3 bg-[#FFD400] hover:bg-[#F5CB00] disabled:opacity-50 text-[#0B2E52] text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors shadow-lg"
                >
                  {authBusy ? 'Signing In...' : 'Sign In to Shop Manager'}
                </button>

                {isBiometricSupported() && (
                  <button
                    type="button"
                    disabled={biometricBusy}
                    onClick={handleBiometricLogin}
                    className="w-full py-2.5 border border-white/40 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Fingerprint className="w-4 h-4 text-[#FFD400]" />
                    <span>
                      {biometricBusy
                        ? 'Verifying...'
                        : `1-Tap Unlock with ${getBiometricLabel()}`}
                    </span>
                  </button>
                )}
              </form>

              <div className="mt-5 pt-4 border-t border-white/20 flex items-center justify-between text-xs">
                <span className="text-[11px] text-white/75">Authorized owner login only</span>
                <span className="text-[11px] font-bold text-[#FFD400]">muabbys.com</span>
              </div>
            </div>
          </div>

          {/* Subtle Bottom Footnote */}
          <div className="hidden lg:flex items-center justify-between text-[11px] text-white/70">
            <span>© {new Date().getFullYear()} Muabby&apos;s Collection</span>
            <span>Private Shop Manager</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F9FC] flex flex-col lg:flex-row">
      {/* DESKTOP LEFT SIDEBAR */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#0B2E52] text-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-1.5 w-full bg-[#FFD400]" />
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <img
            src="/brand/abigail-founder.jpg"
            alt="Abigail"
            className="w-11 h-11 rounded-full object-cover object-top border-2 border-[#FFD400] shrink-0 bg-white"
          />
          <div className="min-w-0">
            <div className="font-editorial text-lg font-bold leading-none truncate">Welcome, Abigail</div>
            <div className="text-[10px] text-sky-200 truncate mt-1">{session.user?.email}</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ id, label, badge, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`w-full px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2B9FD9] text-white'
                    : 'text-sky-100/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {typeof badge === 'number' && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-[#FFD400] text-[#0B2E52]' : 'bg-white/15 text-white'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <div className="px-3 py-2 bg-white/10 flex items-center gap-2 text-[11px] text-sky-100">
            <Cloud className="w-3.5 h-3.5 text-[#FFD400] shrink-0" />
            <span className="truncate">Cloudinary: {settings.cloudinary_cloud_name || 'ipc8ez8g'}</span>
          </div>
          {!isStandaloneApp && (
            <button
              type="button"
              onClick={handleInstallAdminApp}
              className="w-full py-2 px-3 bg-[#FFD400] text-[#0B2E52] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#f2c900] cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{isIosDevice ? 'Install on iPhone' : 'Install Admin App'}</span>
            </button>
          )}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 px-3 bg-white text-[#0B2E52] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-sky-50"
          >
            <span>Open Live Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            className="w-full py-2 px-3 border border-white/20 text-sky-100 hover:bg-white/10 font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE COLUMN */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* MOBILE & TABLET COMPACT APP HEADER + QUICK THUMB TAB RAIL */}
        <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200">
          <div className="h-1 w-full bg-[#FFD400]" />
          <div className="px-3 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <img src="/brand/muabbys-crest.webp" alt="Logo" className="w-8 h-8 object-contain shrink-0" />
              <div className="min-w-0">
                <div className="font-editorial text-base font-bold text-[#0B2E52] leading-none truncate">
                  Shop Manager
                </div>
                <div className="text-[10px] text-[#2B9FD9] font-semibold truncate">
                  Cloudinary Connected
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBellOpen((v) => !v)}
                aria-label="Live order alerts"
                className="relative p-2 border border-slate-200 text-[#0B2E52] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {liveAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#EF232A] text-white text-[9px] font-bold flex items-center justify-center">
                    {liveAlerts.length}
                  </span>
                )}
              </button>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 border border-slate-200 text-[11px] font-bold text-[#0B2E52] inline-flex items-center gap-1"
              >
                <span>Store</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin menu"
                className="p-2 border border-slate-200 text-[#0B2E52] cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Handy Horizontal Pill Tab Bar for Fast Mobile Switching */}
          <div className="px-3 py-2 bg-[#F7FAFC] border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map(({ id, label, badge }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`px-3 py-1.5 text-[11px] font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B2E52] text-white border-[#0B2E52]'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {label}
                  {typeof badge === 'number' ? ` (${badge})` : ''}
                </button>
              );
            })}
          </div>
        </header>

        {/* ANIMATED MOBILE SIDEBAR DRAWER */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-[#071E36]/50 backdrop-blur-[2px]"
              />
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="relative z-10 w-[82vw] max-w-[300px] h-[100dvh] bg-[#0B2E52] text-white flex flex-col justify-between shadow-2xl"
              >
                <div>
                  <div className="h-1.5 w-full bg-[#FFD400]" />
                  <div className="p-4 border-b border-white/10 flex items-center justify-between">
                    <span className="font-editorial text-lg font-bold">Muabby's Admin</span>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-1.5 border border-white/20 text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-3 space-y-1">
                    {NAV_ITEMS.map(({ id, label, badge, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setTab(id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full px-3.5 py-3 text-xs font-semibold flex items-center justify-between cursor-pointer ${
                          tab === id ? 'bg-[#2B9FD9] text-white' : 'text-sky-100 hover:bg-white/10'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Icon className="w-4 h-4" />
                          <span>{label}</span>
                        </span>
                        {typeof badge === 'number' && (
                          <span className="px-1.5 py-0.5 bg-white/15 text-[10px] font-bold">{badge}</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-4 border-t border-white/10 space-y-2">
                  {!isStandaloneApp && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleInstallAdminApp();
                      }}
                      className="w-full py-2.5 bg-[#FFD400] text-[#0B2E52] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>{isIosDevice ? 'Install on iPhone' : 'Install Phone App'}</span>
                    </button>
                  )}
                  <div className="text-[11px] text-sky-200 truncate">{session.user?.email}</div>
                  <button
                    type="button"
                    onClick={() => supabase.auth.signOut()}
                    className="w-full py-2.5 bg-white/10 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* DESKTOP TOP SUB-BAR */}
        <div className="hidden lg:flex items-center justify-between bg-white border-b border-slate-200 px-6 h-14 sticky top-0 z-20">
          <div className="text-sm font-bold text-[#0B2E52]">
            {NAV_ITEMS.find((n) => n.id === tab)?.label}
          </div>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => setBellOpen((v) => !v)}
                className="relative px-2.5 py-1.5 border border-slate-200 hover:border-[#2B9FD9] text-xs font-semibold text-[#0B2E52] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Bell className={`w-4 h-4 ${alertsEnabled ? 'text-[#2B9FD9]' : 'text-slate-500'}`} />
                <span>Alerts</span>
                {liveAlerts.length > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF232A] text-white text-[10px] font-bold flex items-center justify-center">
                    {liveAlerts.length}
                  </span>
                )}
              </button>
            </div>
            <button
              type="button"
              onClick={loadAllData}
              className="px-3 py-1.5 border border-slate-200 hover:border-[#2B9FD9] text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('catalog');
                setEditingProduct({ ...BLANK_PRODUCT });
              }}
              className="px-3.5 py-1.5 bg-[#EF232A] hover:bg-[#D1171E] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Footwear</span>
            </button>
          </div>
        </div>

        {/* GRACEFUL NETWORK ERROR BANNER WITH RETRY */}
        {loadError && (
          <div className="mx-3 sm:mx-6 mt-4 p-3.5 bg-[#FEF2F2] border border-rose-200 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-900">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#EF232A] shrink-0" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={loadAllData}
              className="px-3 py-1.5 bg-[#0B2E52] text-white font-bold text-[11px] cursor-pointer"
            >
              Retry Now
            </button>
          </div>
        )}

        {/* TOAST NOTICE */}
        <AnimatePresence>
          {statusNotice.text && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className={`fixed bottom-4 right-4 left-4 sm:left-auto z-50 px-4 py-3 text-xs font-semibold shadow-xl flex items-center gap-2 border ${
                statusNotice.type === 'error'
                  ? 'bg-[#EF232A] text-white border-rose-700'
                  : 'bg-[#0B2E52] text-white border-[#2B9FD9]'
              }`}
            >
              {statusNotice.type === 'error' ? (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              ) : (
                <Check className="w-4 h-4 text-[#FFD400] shrink-0" />
              )}
              <span className="flex-1">{statusNotice.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LIVE REALTIME NOTIFICATION BELL POPOVER */}
        <AnimatePresence>
          {bellOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="fixed top-16 right-3 sm:right-6 z-50 w-[92vw] max-w-sm bg-white border border-slate-200 border-t-4 border-t-[#FFD400] shadow-2xl overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
                  Live Order Bell
                </span>
                <div className="flex items-center gap-2">
                  {!alertsEnabled && (
                    <button
                      type="button"
                      onClick={handleEnableAlerts}
                      className="px-2 py-1 bg-[#2B9FD9] text-white text-[10px] font-bold cursor-pointer"
                    >
                      Enable Phone Alerts
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setBellOpen(false)}
                    className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {liveAlerts.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    Realtime listener active! New orders &amp; corporate quotes will chime and appear right here live.
                  </div>
                ) : (
                  liveAlerts.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setBellOpen(false);
                        setTab('orders');
                        setOrderFilter(a.isCorp ? 'corporate' : 'all');
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-[#EEF8FD] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0B2E52]">{a.code}</span>
                        <span className="text-[10px] text-slate-400">{formatRelativeTime(a.createdAt)}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        {a.customer}{' '}
                        {Number(a.amount) > 0 ? `· GHS ${Number(a.amount).toLocaleString()}` : '· Corporate Quote'}
                      </div>
                    </button>
                  ))
                )}
              </div>
              {liveAlerts.length > 0 && (
                <div className="px-4 py-2 bg-[#F7FAFC] border-t border-slate-100 text-right">
                  <button
                    type="button"
                    onClick={() => setLiveAlerts([])}
                    className="text-[11px] font-semibold text-slate-500 hover:text-[#0B2E52] cursor-pointer"
                  >
                    Clear Badges
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ACTIVE TAB CONTENT */}
        <main className="p-3 sm:p-6 max-w-6xl w-full mx-auto flex-1 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-5">
              {!isStandaloneApp && !installBannerDismissed && (
                <div className="bg-[#0B2E52] text-white border-l-4 border-l-[#FFD400] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src="/icons/admin-icon-180.png"
                      alt="Muabby's Admin App"
                      className="w-10 h-10 rounded-lg border border-white/20 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white">
                        {isIosDevice
                          ? "Add Muabby's Shop Manager to your iPhone Home Screen"
                          : "Install Muabby's Shop Manager as a Phone App"}
                      </div>
                      <div className="text-[11px] text-sky-200 mt-0.5">
                        {isIosDevice
                          ? 'Open fullscreen like a real app — tap the button for quick 3-step Safari instructions.'
                          : 'Launch /admin fullscreen in 1 tap from your home screen with Face ID / fingerprint unlock.'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleInstallAdminApp}
                      className="px-3.5 py-2 bg-[#FFD400] hover:bg-[#f2c900] text-[#0B2E52] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>{isIosDevice ? 'How to Install' : 'Install App'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={dismissInstallBanner}
                      aria-label="Dismiss install banner"
                      className="p-2 text-sky-200 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white border border-slate-200 border-t-4 border-t-[#2B9FD9] p-4">
                  <div className="text-[11px] font-semibold text-slate-500">Footwear Listed</div>
                  <div className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B2E52] mt-1">
                    {products.length}
                  </div>
                  <div className="text-[11px] text-emerald-700 mt-1">
                    {products.filter((p) => p.in_stock).length} in stock
                  </div>
                </div>
                <div className="bg-white border border-slate-200 border-t-4 border-t-[#FFD400] p-4">
                  <div className="text-[11px] font-semibold text-slate-500">Total Orders</div>
                  <div className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B2E52] mt-1">
                    {orders.length}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Retail &amp; Wholesale</div>
                </div>
                <div className="bg-white border border-slate-200 border-t-4 border-t-[#0B2E52] p-4">
                  <div className="text-[11px] font-semibold text-slate-500">Paid Revenue</div>
                  <div className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B2E52] mt-1">
                    GHS {totalRevenue.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {pendingOrdersCount > 0 ? `${pendingOrdersCount} unpaid / pending` : 'Confirmed paid orders'}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 border-t-4 border-t-[#EF232A] p-4">
                  <div className="text-[11px] font-semibold text-slate-500">Corporate Quotes</div>
                  <div className="font-editorial text-2xl sm:text-3xl font-bold text-[#EF232A] mt-1">
                    {corporateOrders.length}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">From /corporate page</div>
                </div>
              </div>

              {/* Live Gross Sales, Paystack 1.95% Fees & Net Take-Home Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white border border-slate-200 p-4">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    Gross Paid Sales
                  </div>
                  <div className="font-editorial text-2xl font-bold text-[#0B2E52] mt-1">
                    GHS {totalRevenue.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">All confirmed paid orders</div>
                </div>
                <div className="bg-white border border-slate-200 p-4">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-amber-700">
                    Paystack Fees (1.95%)
                  </div>
                  <div className="font-editorial text-2xl font-bold text-amber-700 mt-1">
                    -GHS {totalPaystackFees.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Covered automatically in store prices</div>
                </div>
                <div className="bg-[#0B2E52] text-white border border-[#0B2E52] p-4">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#FFD400]">
                    Net Take-Home Payout
                  </div>
                  <div className="font-editorial text-2xl font-bold text-white mt-1">
                    GHS {netTakeHomeRevenue.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-white/75 mt-0.5">Real payout after online payment fees</div>
                </div>
              </div>

              {/* Quick Action Grid (2x2 on Mobile) */}
              <div className="bg-white border border-slate-200 p-4 sm:p-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B2E52] mb-3">
                  Quick Shop Actions
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTab('catalog');
                      openProductEditor(BLANK_PRODUCT, true);
                    }}
                    className="p-3.5 border border-slate-200 hover:border-[#2B9FD9] bg-[#EEF8FD] text-left cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#2B9FD9] mb-1.5" />
                    <div className="text-xs font-bold text-[#0B2E52]">Add Footwear</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">Upload to Cloudinary</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('orders');
                      setOrderFilter('corporate');
                    }}
                    className="p-3.5 border border-slate-200 hover:border-[#EF232A] bg-[#FEF2F2] text-left cursor-pointer"
                  >
                    <Briefcase className="w-4 h-4 text-[#EF232A] mb-1.5" />
                    <div className="text-xs font-bold text-[#0B2E52]">Corporate Quotes</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{corporateOrders.length} logged</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('pages')}
                    className="p-3.5 border border-slate-200 hover:border-[#FFD400] bg-[#FEFCE8] text-left cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4 text-[#0B2E52] mb-1.5" />
                    <div className="text-xs font-bold text-[#0B2E52]">Banners &amp; Story</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">Posters, About &amp; FAQ</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('reviews')}
                    className="p-3.5 border border-slate-200 hover:border-[#2B9FD9] bg-[#F7FAFC] text-left cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-[#2B9FD9] mb-1.5" />
                    <div className="text-xs font-bold text-[#0B2E52]">Reviews &amp; Lookbook</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{siteContent.reviews.length} active stories</div>
                  </button>
                </div>
              </div>

              {/* Visual Sales Mix & Category Breakdown */}
              <OverviewAnalyticsCharts orders={orders} products={products} />

              {/* Latest Orders Preview */}
              <div className="bg-white border border-slate-200 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
                    Recent Orders &amp; Inquiries
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="text-xs font-bold text-[#2B9FD9] hover:underline cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                {dataLoading ? (
                  <AdminTableSkeleton rows={3} />
                ) : orders.length === 0 ? (
                  <div className="p-8 text-center bg-[#F7FAFC] border border-dashed border-slate-300">
                    <ClipboardList className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div className="text-xs font-bold text-[#0B2E52]">No orders received yet</div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      When customers place retail orders, wholesale cartons, or corporate quotes, they appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold text-[#0B2E52] truncate">
                            {o.order_code} · {o.customer_name}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {o.delivery_city} · {o.order_type} · {o.fulfillment_status}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-[#0B2E52]">
                            {Number(o.total_amount) > 0 ? `GHS ${Number(o.total_amount).toLocaleString()}` : 'Quote Req'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: FOOTWEAR CATALOG (Mobile Cards + Desktop Table) */}
          {tab === 'catalog' && (
            <div className="space-y-4">
              {/* Dynamic Homepage Categories Manager */}
              <div className="bg-white border border-slate-200 p-3.5 sm:p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#0B2E52]">
                      Homepage Categories ({storeCategories.length})
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Add a new category (e.g. Heels, Sneakers, Kids, Bags) and it appears automatically on the homepage.
                    </p>
                  </div>
                  <form onSubmit={handleAddCategory} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newCategoryInput}
                      onChange={(e) => setNewCategoryInput(e.target.value)}
                      placeholder="New category..."
                      className="px-2.5 py-1.5 text-xs border border-slate-300 w-36 sm:w-44 focus:outline-none focus:border-[#2B9FD9]"
                    />
                    <button
                      type="submit"
                      disabled={savingCategories || !newCategoryInput.trim()}
                      className="px-3 py-1.5 bg-[#0B2E52] hover:bg-[#071E36] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                    >
                      + Add
                    </button>
                  </form>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {storeCategories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EEF8FD] border border-sky-200 text-[11px] font-bold text-[#0B2E52]"
                    >
                      <span>{cat}</span>
                      {products.filter((p) => p.category === cat).length === 0 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(cat)}
                          title={`Remove ${cat}`}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-3.5 sm:p-4 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 sm:max-w-xs">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      placeholder="Search footwear name or color..."
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {['All', ...storeCategories, 'Pre-Order'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setProdCatFilter(cat)}
                        className={`px-3 py-1.5 text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                          prodCatFilter === cat
                            ? cat === 'Pre-Order'
                              ? 'bg-[#FFD400] text-[#0B2E52] border-[#0B2E52]'
                              : 'bg-[#0B2E52] text-white border-[#0B2E52]'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomSizeInput('');
                      openProductEditor(
                        {
                          ...BLANK_PRODUCT,
                          category: storeCategories[0] || 'Slippers',
                        },
                        true
                      );
                    }}
                    className="px-4 py-2 bg-[#EF232A] hover:bg-[#D1171E] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New</span>
                  </button>
                </div>

                {/* Gender Filter Bar in Admin */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
                    For:
                  </span>
                  {['All', ...GENDERS].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setProdGenderFilter(g)}
                      className={`px-2.5 py-1 text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                        prodGenderFilter === g
                          ? 'bg-[#2B9FD9] text-white border-[#2B9FD9]'
                          : 'bg-[#F7FAFC] text-slate-600 border-slate-200'
                      }`}
                    >
                      {g === 'All' ? 'All Groups' : g}
                    </button>
                  ))}
                </div>
              </div>

              {dataLoading ? (
                <div className="bg-white border border-slate-200">
                  <AdminTableSkeleton rows={6} />
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-white border border-dashed border-slate-300 p-10 text-center space-y-3">
                  <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
                  <div className="font-editorial text-2xl text-[#0B2E52]">No matching footwear</div>
                  <p className="text-xs text-slate-500">
                    Try clearing your search or add a brand-new pair to your catalog.
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProdSearch('');
                        setProdCatFilter('All');
                      }}
                      className="px-4 py-2 border border-slate-300 text-xs font-bold text-[#0B2E52] cursor-pointer"
                    >
                      Reset Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => openProductEditor(BLANK_PRODUCT, true)}
                      className="px-4 py-2 bg-[#2B9FD9] text-white text-xs font-bold cursor-pointer"
                    >
                      + Add Footwear
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* MOBILE: Crisp 2-Column Touch Cards */}
                  <div className="grid md:hidden grid-cols-2 gap-2.5">
                    {filteredProducts.map((p) => (
                      <div key={p.id} className="bg-white border border-slate-200 flex flex-col justify-between">
                        <div>
                          <div className="relative aspect-square bg-[#F7FAFC] border-b border-slate-100">
                            <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                            <select
                              value={getAvailabilityKey(p)}
                              onChange={(e) => handleSetProductAvailability(p, e.target.value)}
                              aria-label={`Availability for ${p.name}`}
                              className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase cursor-pointer border-0 ${
                                p.is_preorder
                                  ? 'bg-[#FFD400] text-[#0B2E52]'
                                  : p.in_stock
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-800 text-white'
                              }`}
                            >
                              <option value="in_stock" className="bg-white text-slate-900">In Stock</option>
                              <option value="preorder" className="bg-white text-slate-900">Pre-Order</option>
                              <option value="out_of_stock" className="bg-white text-slate-900">Out of Stock</option>
                            </select>
                          </div>
                          <div className="p-2.5">
                            <div className="text-[10px] font-bold text-[#2B9FD9] uppercase">{p.category}</div>
                            <div className="text-xs font-bold text-[#0B2E52] line-clamp-2 mt-0.5 leading-snug">
                              {p.name}
                            </div>
                            <div className="mt-1.5 text-[11px] font-bold text-slate-900">
                              GHS {p.retail_price}{' '}
                              <span className="font-normal text-slate-500">· Bulk {p.wholesale_price}</span>
                            </div>
                          </div>
                        </div>
                        <div className="p-2 pt-0 grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => openProductEditor(p, false)}
                            className="py-1.5 bg-[#EEF8FD] text-[#0B2E52] text-[11px] font-bold inline-flex items-center justify-center gap-1"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            className="py-1.5 border border-rose-200 text-rose-700 text-[11px] font-bold inline-flex items-center justify-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* DESKTOP: Executive Table */}
                  <div className="hidden md:block bg-white border border-slate-200 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F7FAFC] border-b border-slate-200 text-[#0B2E52]">
                        <tr>
                          <th className="px-4 py-3 font-bold">Footwear</th>
                          <th className="px-4 py-3 font-bold">Category</th>
                          <th className="px-4 py-3 font-bold">Retail</th>
                          <th className="px-4 py-3 font-bold">Wholesale</th>
                          <th className="px-4 py-3 font-bold">Stock</th>
                          <th className="px-4 py-3 font-bold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredProducts.map((p) => (
                          <tr key={p.id} className="hover:bg-[#F7FAFC]">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <img
                                  src={p.image_url}
                                  alt={p.name}
                                  className="w-11 h-11 object-cover border border-slate-200 bg-[#F7FAFC] shrink-0"
                                />
                                <div>
                                  <div className="font-bold text-[#0B2E52]">{p.name}</div>
                                  <div className="text-[11px] text-slate-500">
                                    {p.material} · {p.color}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-slate-600">{p.category}</td>
                            <td className="px-4 py-3 font-bold text-[#0B2E52]">GHS {p.retail_price}</td>
                            <td className="px-4 py-3 font-semibold text-[#2B9FD9]">
                              GHS {p.wholesale_price} ({p.wholesale_moq}+)
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={getAvailabilityKey(p)}
                                onChange={(e) => handleSetProductAvailability(p, e.target.value)}
                                className={`px-2 py-1 text-[11px] font-bold border cursor-pointer ${
                                  p.is_preorder
                                    ? 'bg-[#FEFCE8] text-[#0B2E52] border-[#FFD400]'
                                    : p.in_stock
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                <option value="in_stock">In Stock</option>
                                <option value="preorder">Pre-Order</option>
                                <option value="out_of_stock">Out of Stock</option>
                              </select>
                              {p.is_preorder && p.preorder_eta && (
                                <div className="text-[10px] text-slate-500 mt-0.5">{p.preorder_eta}</div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => openProductEditor(p, false)}
                                className="px-3 py-1.5 border border-slate-200 hover:border-[#2B9FD9] text-[#0B2E52] font-bold cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                className="px-2.5 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5 inline" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: ORDERS & CORPORATE QUOTES */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'all', label: `All (${orders.length})` },
                    { id: 'retail', label: 'Retail' },
                    { id: 'wholesale', label: 'Wholesale Packs' },
                    { id: 'preorder', label: `Pre-Orders (${preorderOrders.length})` },
                    { id: 'corporate', label: `Corporate Quotes (${corporateOrders.length})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setOrderFilter(f.id)}
                      className={`px-3 py-1.5 text-xs font-bold border whitespace-nowrap cursor-pointer ${
                        orderFilter === f.id
                          ? 'bg-[#0B2E52] text-white border-[#0B2E52]'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {filteredOrders.length > 0 && (() => {
                    const visibleSelectedCount = filteredOrders.filter((o) => selectedOrderIds.includes(o.id)).length;
                    const allVisibleSelected = visibleSelectedCount === filteredOrders.length;
                    return (
                      <>
                        <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-slate-300 bg-slate-50 text-xs font-bold text-[#0B2E52] cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={allVisibleSelected}
                            onChange={toggleSelectAllFilteredOrders}
                            className="w-3.5 h-3.5 accent-[#EF232A] cursor-pointer"
                          />
                          <span>{allVisibleSelected ? 'Clear All' : 'Select All'}</span>
                        </label>
                        {visibleSelectedCount > 0 && (
                          <button
                            type="button"
                            disabled={bulkDeletingOrders}
                            onClick={handleBulkDeleteOrders}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            {bulkDeletingOrders ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                            <span>Delete ({visibleSelectedCount})</span>
                          </button>
                        )}
                      </>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={() => setRecordSaleOpen(true)}
                    className="px-3 py-1.5 bg-[#EF232A] hover:bg-[#D1171E] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Record Sale</span>
                  </button>
                  <button
                    type="button"
                    disabled={filteredOrders.length === 0}
                    onClick={() => exportOrdersToCsv(filteredOrders)}
                    className="px-3 py-1.5 border border-[#0B2E52] text-[#0B2E52] hover:bg-[#EEF8FD] disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#2B9FD9]" />
                    <span>Excel CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={loadAllData}
                    className="text-xs font-bold text-[#2B9FD9] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Sync</span>
                  </button>
                </div>
              </div>

              {dataLoading ? (
                <div className="bg-white border border-slate-200">
                  <AdminTableSkeleton rows={5} />
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="bg-white border border-dashed border-slate-300 p-10 text-center space-y-2">
                  <ClipboardList className="w-10 h-10 text-slate-300 mx-auto" />
                  <div className="font-editorial text-2xl text-[#0B2E52]">
                    No {orderFilter === 'all' ? '' : `${orderFilter} `}orders yet
                  </div>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    {orderFilter === 'corporate'
                      ? 'Official corporate procurement inquiries submitted on /corporate will appear right here.'
                      : 'Customer orders from Paystack, WhatsApp checkout, and the Wholesale Carton Studio will appear here automatically.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((ord) => {
                    const isCorp = String(ord.order_code || '').startsWith('CORP-');
                    const custWa = cleanWhatsAppNumber(ord.customer_phone);
                    const payBadge = getPaymentBadge(ord.payment_status);
                    const isEditingPay = editingOrderPayment?.id === ord.id;
                    const totalAmt = Number(ord.total_amount || 0);
                    const isSelected = selectedOrderIds.includes(ord.id);
                    const isDeleting = deletingOrderId === ord.id;
                    return (
                      <div
                        key={ord.id}
                        className={`bg-white border border-l-4 p-4 space-y-3 transition-colors ${
                          isSelected
                            ? 'border-rose-300 border-l-rose-600 bg-rose-50/30'
                            : 'border-slate-200 border-l-[#2B9FD9]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectOrder(ord.id)}
                              aria-label={`Select order ${ord.order_code}`}
                              className="mt-1 w-4 h-4 accent-[#EF232A] cursor-pointer shrink-0"
                            />
                            <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(ord)}
                                className="text-sm font-bold text-[#0B2E52] hover:text-[#2B9FD9] underline decoration-dotted underline-offset-2 cursor-pointer"
                              >
                                {ord.order_code}
                              </button>
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 ${
                                  isCorp
                                    ? 'bg-[#FEF2F2] text-[#EF232A] border border-rose-200'
                                    : ord.order_type === 'wholesale'
                                    ? 'bg-[#FEFCE8] text-[#0B2E52] border border-[#FFD400]'
                                    : 'bg-[#EEF8FD] text-[#0B2E52] border border-sky-200'
                                }`}
                              >
                                {isCorp ? 'Corporate Quote' : ord.order_type}
                              </span>
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 border ${payBadge.badge}`}
                              >
                                {payBadge.label}
                              </span>
                              <span className="text-xs font-extrabold text-[#0B2E52]">
                                {totalAmt > 0 ? `GHS ${totalAmt.toLocaleString()}` : 'Quote Pending'}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {new Date(ord.created_at).toLocaleString('en-GH', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-slate-900 mt-1">
                              {ord.customer_name} · {ord.customer_phone}
                            </div>
                            <div className="text-[11px] text-slate-600 mt-0.5">
                              {ord.delivery_address}, {ord.delivery_city}
                              {ord.payment_reference && (
                                <span className="ml-2 text-[#0B2E52] font-semibold">
                                  · Ref: {ord.payment_reference}
                                </span>
                              )}
                            </div>
                          </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(ord)}
                              className="px-2.5 py-1.5 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#FFD400]" />
                              <span>View Details</span>
                            </button>

                            <select
                              value={ord.fulfillment_status || 'new'}
                              onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                              className="px-2.5 py-1.5 text-xs font-bold border border-slate-300 bg-[#F7FAFC] text-[#0B2E52]"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s.value} value={s.value}>
                                  {s.label}
                                </option>
                              ))}
                            </select>

                            {ord.payment_status !== 'paid' && totalAmt > 0 && (
                              <button
                                type="button"
                                onClick={() => handleQuickMarkPaid(ord)}
                                className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Mark Paid</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => openOrderPaymentEditor(ord)}
                              className={`px-2.5 py-1.5 border text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                                isEditingPay
                                  ? 'bg-[#0B2E52] text-white border-[#0B2E52]'
                                  : totalAmt === 0
                                  ? 'bg-[#FFD400] hover:bg-[#F5CB00] text-[#0B2E52] border-[#0B2E52]/20'
                                  : 'bg-white border-slate-300 hover:border-[#0B2E52] text-[#0B2E52]'
                              }`}
                            >
                              <Wallet className="w-3.5 h-3.5" />
                              <span>{totalAmt === 0 ? 'Set Quote Price' : 'Price / Payment'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                openPrintableProforma({
                                  title: isCorp ? 'CORPORATE PROFORMA QUOTE' : 'OFFICIAL ORDER INVOICE',
                                  docCode: ord.order_code,
                                  settings,
                                  customer: {
                                    name: ord.customer_name,
                                    phone: ord.customer_phone,
                                    city: ord.delivery_city,
                                    address: ord.delivery_address,
                                  },
                                  items: ord.items || [],
                                  subtotal: ord.subtotal || 0,
                                  discountAmount: ord.discount_amount || 0,
                                  deliveryFee: ord.delivery_fee || 0,
                                  totalAmount: ord.total_amount || 0,
                                  paymentNote:
                                    ord.payment_status === 'paid'
                                      ? `PAID IN FULL${ord.payment_reference ? ` · Ref: ${ord.payment_reference}` : ''}. Thank you for your business.`
                                      : ord.payment_status === 'deposit'
                                      ? `DEPOSIT RECEIVED${ord.payment_reference ? ` · Ref: ${ord.payment_reference}` : ''}. Balance payable before dispatch.`
                                      : 'Payment via Paystack (MTN MoMo / Telecel Cash / Card) or Bank Transfer on confirmation.',
                                  notes: ord.notes || '',
                                })
                              }
                              className="px-2.5 py-1.5 border border-slate-300 hover:border-[#0B2E52] text-xs font-bold text-[#0B2E52] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5 text-[#2B9FD9]" />
                              <span>Invoice</span>
                            </button>

                            {custWa && (
                              <>
                                <a
                                  href={`tel:+${custWa}`}
                                  className="px-2.5 py-1.5 border border-[#0B2E52] text-[#0B2E52] hover:bg-[#EEF8FD] text-xs font-bold inline-flex items-center gap-1"
                                >
                                  <Phone className="w-3.5 h-3.5 text-[#2B9FD9]" />
                                  <span>Call</span>
                                </a>
                                <a
                                  href={`https://wa.me/${custWa}?text=${encodeURIComponent(
                                    `Hello ${ord.customer_name}, update from ${settings.store_name} regarding ${ord.order_code}${
                                      totalAmt > 0 ? ` (GHS ${totalAmt.toLocaleString()})` : ''
                                    }: `
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                                >
                                  <WhatsAppLogo className="w-3.5 h-3.5" />
                                  <span>WhatsApp</span>
                                </a>
                              </>
                            )}

                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDeleteOrder(ord)}
                              title="Delete order"
                              className="px-2.5 py-1.5 border border-rose-200 bg-rose-50/60 hover:border-rose-400 hover:bg-rose-600 text-rose-700 hover:text-white disabled:opacity-50 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              {isDeleting ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                              <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
                            </button>
                          </div>
                        </div>

                        {/* INLINE QUOTE PRICE & PAYMENT EDITOR */}
                        {isEditingPay && (
                          <form
                            onSubmit={handleSaveOrderPayment}
                            className="bg-[#EEF8FD] border border-[#2B9FD9] p-3.5 space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="text-xs font-bold uppercase tracking-wider text-[#0B2E52]">
                                Update Quote Price, Payment &amp; Waybill Ref
                              </div>
                              <button
                                type="button"
                                onClick={() => setEditingOrderPayment(null)}
                                className="text-slate-500 hover:text-[#0B2E52] cursor-pointer"
                                aria-label="Close payment editor"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                              <div>
                                <label className="block text-[11px] font-bold text-[#0B2E52] mb-1">
                                  Agreed Total (GHS)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  required
                                  value={editingOrderPayment.total_amount}
                                  onChange={(e) =>
                                    setEditingOrderPayment((prev) => ({
                                      ...prev,
                                      total_amount: e.target.value,
                                    }))
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-300 text-[#0B2E52]"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-[#0B2E52] mb-1">
                                  Delivery / Waybill (GHS)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={editingOrderPayment.delivery_fee}
                                  onChange={(e) =>
                                    setEditingOrderPayment((prev) => ({
                                      ...prev,
                                      delivery_fee: e.target.value,
                                    }))
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 text-[#0B2E52]"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-[#0B2E52] mb-1">
                                  Payment Status
                                </label>
                                <select
                                  value={editingOrderPayment.payment_status}
                                  onChange={(e) =>
                                    setEditingOrderPayment((prev) => ({
                                      ...prev,
                                      payment_status: e.target.value,
                                    }))
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-300 text-[#0B2E52]"
                                >
                                  {PAYMENT_STATUSES.map((ps) => (
                                    <option key={ps.value} value={ps.value}>
                                      {ps.label}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-[#0B2E52] mb-1">
                                  MoMo / Waybill Receipt Ref
                                </label>
                                <input
                                  type="text"
                                  placeholder="e.g. MoMo #4821 or VIP Bus #14"
                                  value={editingOrderPayment.payment_reference}
                                  onChange={(e) =>
                                    setEditingOrderPayment((prev) => ({
                                      ...prev,
                                      payment_reference: e.target.value,
                                    }))
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 text-slate-900"
                                />
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
                              <div className="flex-1">
                                <label className="block text-[11px] font-bold text-[#0B2E52] mb-1">
                                  Internal / Invoice Note
                                </label>
                                <input
                                  type="text"
                                  placeholder="e.g. 50% deposit confirmed; VIP Kumasi-Accra bus 4pm"
                                  value={editingOrderPayment.notes}
                                  onChange={(e) =>
                                    setEditingOrderPayment((prev) => ({
                                      ...prev,
                                      notes: e.target.value,
                                    }))
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 text-slate-900"
                                />
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setEditingOrderPayment(null)}
                                  className="px-3 py-1.5 bg-white border border-slate-300 text-xs font-bold text-slate-600 cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  disabled={savingOrderPayment}
                                  className="px-4 py-1.5 bg-[#0B2E52] hover:bg-[#134273] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Save className="w-3.5 h-3.5 text-[#FFD400]" />
                                  <span>{savingOrderPayment ? 'Saving...' : 'Save Price & Payment'}</span>
                                </button>
                              </div>
                            </div>
                          </form>
                        )}

                        {/* Items List */}
                        {Array.isArray(ord.items) && ord.items.length > 0 && (
                          <div className="bg-[#F7FAFC] border border-slate-200 p-2.5 space-y-2 text-xs">
                            {ord.items.map((it, i) => {
                              const thumb = resolveOrderItemImage(it);
                              return (
                                <div key={i} className="flex items-center justify-between gap-2.5">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    {thumb ? (
                                      <img
                                        src={thumb}
                                        alt={it.name || 'Item'}
                                        className="w-10 h-10 object-cover bg-white border border-slate-200 shrink-0"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 bg-white border border-slate-200 flex items-center justify-center shrink-0 text-slate-300">
                                        <Package className="w-4 h-4" />
                                      </div>
                                    )}
                                    <span className="text-slate-700 truncate">
                                      <strong>{it.qty}×</strong> {it.name}{' '}
                                      {it.is_preorder && (
                                        <span className="inline-block ml-1 px-1.5 py-0.5 bg-[#FFD400] text-[#0B2E52] text-[9px] font-extrabold uppercase">
                                          Pre-Order
                                        </span>
                                      )}{' '}
                                      <span className="text-slate-500">
                                        ({it.sizeBreakdown || `EU ${it.size}`})
                                      </span>
                                    </span>
                                  </div>
                                  <span className="font-bold text-[#0B2E52] shrink-0">
                                    {Number(it.line_total) > 0 ? `GHS ${Number(it.line_total).toLocaleString()}` : 'Quote'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {ord.notes && (
                          <div className="text-[11px] text-slate-600 bg-[#FEFCE8] border border-[#FFD400]/60 px-3 py-2">
                            <strong>Note:</strong> {ord.notes}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB: CUSTOMERS & WHOLESALE RESELLERS CRM */}
          {tab === 'customers' && (
            <CustomersCrmPanel
              savedCustomers={savedCustomers}
              orders={orders}
              products={products}
              settings={settings}
              onAddCustomer={handleAddCustomer}
              onDeleteCustomer={handleDeleteCustomer}
              onBulkDeleteCustomers={handleBulkDeleteCustomers}
              onOpenOrder={(ord) => setSelectedOrder(ord)}
            />
          )}

          {/* TAB: PROMO & DISCOUNT CODES */}
          {tab === 'coupons' && (
            <CouponsManagerPanel
              coupons={coupons}
              onCreateCoupon={handleCreateCoupon}
              onToggleCoupon={handleToggleCoupon}
              onDeleteCoupon={handleDeleteCoupon}
            />
          )}

          {/* TAB 4: HERO VIDEO & BANNERS */}
          {tab === 'hero' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 border-t-4 border-t-[#FFD400] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#0B2E52]">
                    Homepage Hero Video &amp; Editorial Banners
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Upload model walk-in MP4 videos or HD photos directly via Cloudinary.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddSlide}
                  className="px-4 py-2 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#FFD400]" />
                  <span>Add Hero Slide</span>
                </button>
              </div>

              {heroSlides.length === 0 ? (
                <div className="bg-white border border-dashed border-slate-300 p-10 text-center text-xs text-slate-500">
                  No hero slides configured yet. Tap “Add Hero Slide” above.
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {heroSlides.map((slide) => (
                    <div key={slide.id} className="bg-white border border-slate-200 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0B2E52]">{slide.chapter_label}</span>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(slide.active)}
                              onChange={(e) =>
                                setHeroSlides((prev) =>
                                  prev.map((s) => (s.id === slide.id ? { ...s, active: e.target.checked } : s))
                                )
                              }
                            />
                            <span>Visible</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => handleDeleteSlide(slide)}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            aria-label="Delete slide"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="aspect-[16/9] bg-slate-900 overflow-hidden border border-slate-200">
                        {slide.media_type === 'video' ? (
                          <video src={slide.media_url} controls muted className="w-full h-full object-cover" />
                        ) : (
                          <img src={slide.media_url} alt={slide.headline} className="w-full h-full object-cover" />
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <CloudinaryUploadButton
                          label="Upload Photo"
                          accept="image/*"
                          folder="muabbys/hero-banners"
                          resourceType="image"
                          settings={settings}
                          className="w-full"
                          onUploaded={({ url }) =>
                            setHeroSlides((prev) =>
                              prev.map((s) =>
                                s.id === slide.id ? { ...s, media_type: 'image', media_url: url } : s
                              )
                            )
                          }
                        />
                        <CloudinaryUploadButton
                          label="Upload MP4 Video"
                          accept="video/mp4,video/webm"
                          folder="muabbys/hero-videos"
                          resourceType="video"
                          settings={settings}
                          className="w-full bg-[#0B2E52] hover:bg-[#071E36]"
                          onUploaded={({ url }) =>
                            setHeroSlides((prev) =>
                              prev.map((s) =>
                                s.id === slide.id ? { ...s, media_type: 'video', media_url: url } : s
                              )
                            )
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <input
                          type="text"
                          value={slide.eyebrow || ''}
                          onChange={(e) =>
                            setHeroSlides((prev) =>
                              prev.map((s) => (s.id === slide.id ? { ...s, eyebrow: e.target.value } : s))
                            )
                          }
                          placeholder="Small top tag"
                          className="w-full px-3 py-2 text-xs border border-slate-300"
                        />
                        <input
                          type="text"
                          value={slide.headline || ''}
                          onChange={(e) =>
                            setHeroSlides((prev) =>
                              prev.map((s) => (s.id === slide.id ? { ...s, headline: e.target.value } : s))
                            )
                          }
                          placeholder="Main Headline"
                          className="w-full px-3 py-2 text-xs font-bold border border-slate-300"
                        />
                        <textarea
                          rows={2}
                          value={slide.subheadline || ''}
                          onChange={(e) =>
                            setHeroSlides((prev) =>
                              prev.map((s) => (s.id === slide.id ? { ...s, subheadline: e.target.value } : s))
                            )
                          }
                          placeholder="Short description"
                          className="w-full px-3 py-2 text-xs border border-slate-300"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={slide.cta_category || 'All'}
                            onChange={(e) =>
                              setHeroSlides((prev) =>
                                prev.map((s) => (s.id === slide.id ? { ...s, cta_category: e.target.value } : s))
                              )
                            }
                            className="px-3 py-2 text-xs border border-slate-300 bg-white"
                          >
                            <option value="All">Button opens: All Footwear</option>
                            {storeCategories.map((c) => (
                              <option key={c} value={c}>
                                Button opens: {c}
                              </option>
                            ))}
                          </select>
                          <select
                            value={slide.featured_product_slug || ''}
                            onChange={(e) =>
                              setHeroSlides((prev) =>
                                prev.map((s) =>
                                  s.id === slide.id ? { ...s, featured_product_slug: e.target.value } : s
                                )
                              )
                            }
                            className="px-3 py-2 text-xs border border-slate-300 bg-white"
                          >
                            <option value="">Featured Pair: Auto</option>
                            {products.map((p) => (
                              <option key={p.slug} value={p.slug}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSaveSlide(slide)}
                        className="w-full py-2.5 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5 text-[#FFD400]" />
                        <span>Save Hero Slide</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: BANNERS, COMPANY PAGES & FAQ */}
          {tab === 'pages' && (
            <PagesAndBannersPanel
              settings={settings}
              siteContent={siteContent}
              onUpdateSiteContent={setSiteContent}
              onSaveSiteContent={handleSaveSiteContent}
              saving={savingContent}
            />
          )}

          {/* TAB 6: REVIEWS & ON-FOOT LOOKBOOK */}
          {tab === 'reviews' && (
            <ReviewsAndLookbookPanel
              settings={settings}
              products={products}
              siteContent={siteContent}
              onUpdateSiteContent={setSiteContent}
              onSaveSiteContent={handleSaveSiteContent}
              saving={savingContent}
            />
          )}

          {/* TAB 7: SHOP SETTINGS & CLOUDINARY */}
          {tab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="space-y-5 max-w-3xl">
              <div className="bg-white border border-slate-200 border-t-4 border-t-[#FFD400] p-4 sm:p-6 space-y-4">
                <h2 className="text-sm sm:text-base font-bold text-[#0B2E52]">
                  Contact, Delivery &amp; Payment Settings
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Shop Name</label>
                    <input
                      type="text"
                      value={settings.store_name || ''}
                      onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
                    <input
                      type="text"
                      value={settings.tagline || ''}
                      onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      WhatsApp Order Number (e.g. 233241234567)
                    </label>
                    <input
                      type="text"
                      value={settings.whatsapp_number || ''}
                      onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Displayed Phone Number</label>
                    <input
                      type="text"
                      value={settings.phone_display || ''}
                      onChange={(e) => setSettings({ ...settings, phone_display: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
                    <input
                      type="email"
                      value={settings.email || ''}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Shop Location / Landmark</label>
                    <input
                      type="text"
                      value={settings.shop_location || ''}
                      onChange={(e) => setSettings({ ...settings, shop_location: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Paystack Public Key (pk_live_...)</label>
                    <input
                      type="text"
                      value={settings.paystack_public_key || ''}
                      onChange={(e) => setSettings({ ...settings, paystack_public_key: e.target.value })}
                      placeholder="pk_live_xxxxxxxx"
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                  <div className="sm:col-span-2 p-3 bg-[#EEF8FD] border border-[#B3DFFA] text-xs text-[#0B2E52]">
                    <strong>Delivery Fees:</strong> Customers pay only for footwear online — rider and VIP/OA/STC parcel fees are paid directly by the customer on delivery (Shop Pickup is free).
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Top Announcement Ticker Lines (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={(settings.announcement_items || []).join('\n')}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        announcement_items: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300"
                  />
                </div>
              </div>

              {/* Phone App, Alerts & Biometric Security Card */}
              <div className="bg-white border border-slate-200 p-4 sm:p-6 space-y-4">
                <h3 className="text-sm font-bold text-[#0B2E52]">
                  Owner Phone App, Live Alerts &amp; Biometric Unlock
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 bg-[#F7FAFC] border border-slate-200 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="text-xs font-bold text-[#0B2E52] inline-flex items-center gap-1.5">
                        <Bell className="w-4 h-4 text-[#2B9FD9]" />
                        <span>Live Order Chime &amp; Alerts</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1">
                        {alertsEnabled
                          ? 'Active on this device — you will hear a chime on every new order.'
                          : 'Turn on instant notifications whenever a customer orders.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleEnableAlerts}
                      className="w-full py-2 bg-[#2B9FD9] hover:bg-[#1B86BC] text-white text-[11px] font-bold uppercase cursor-pointer"
                    >
                      {alertsEnabled ? 'Test Alert Chime' : 'Turn On Alerts'}
                    </button>
                  </div>

                  <div className="p-3.5 bg-[#F7FAFC] border border-slate-200 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="text-xs font-bold text-[#0B2E52] inline-flex items-center gap-1.5">
                        <Fingerprint className="w-4 h-4 text-[#2B9FD9]" />
                        <span>{getBiometricLabel()}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1">
                        {biometricReady
                          ? 'Ready on this device — sign in with 1 tap without typing your password.'
                          : 'Register this phone or laptop for 1-tap passwordless sign-in.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={biometricBusy || !isBiometricSupported()}
                      onClick={handleRegisterBiometric}
                      className="w-full py-2 bg-[#0B2E52] hover:bg-[#071E36] disabled:opacity-40 text-white text-[11px] font-bold uppercase cursor-pointer"
                    >
                      {biometricBusy ? 'Setting Up...' : biometricReady ? 'Add Another Device' : 'Turn On Biometrics'}
                    </button>
                  </div>

                  <div className="p-3.5 bg-[#F7FAFC] border border-slate-200 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="text-xs font-bold text-[#0B2E52] inline-flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-[#2B9FD9]" />
                        <span>Install Phone App</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1">
                        {installPrompt
                          ? 'Install Muabby’s Admin right onto your home screen.'
                          : 'On iPhone Safari tap Share → Add to Home Screen. On Android tap Install.'}
                      </p>
                    </div>
                    {installPrompt ? (
                      <button
                        type="button"
                        onClick={handleInstallAdminApp}
                        className="w-full py-2 bg-[#FFD400] text-[#0B2E52] text-[11px] font-bold uppercase cursor-pointer"
                      >
                        Install App Now
                      </button>
                    ) : (
                      <span className="text-[11px] font-bold text-emerald-700">PWA Ready ✓</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Cloudinary Media Connection Card */}
              <div className="bg-white border border-slate-200 p-4 sm:p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#0B2E52]">
                    <Cloud className="w-4 h-4 text-[#2B9FD9]" />
                    <span>Cloudinary Asset Upload Connection</span>
                  </div>
                  <span className="px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase">
                    Active
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Cloudinary Cloud Name</label>
                    <input
                      type="text"
                      value={settings.cloudinary_cloud_name || 'ipc8ez8g'}
                      onChange={(e) => setSettings({ ...settings, cloudinary_cloud_name: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 bg-[#F7FAFC]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Unsigned Upload Preset</label>
                    <input
                      type="text"
                      value={settings.cloudinary_upload_preset || 'muabbys_assets'}
                      onChange={(e) => setSettings({ ...settings, cloudinary_upload_preset: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 bg-[#F7FAFC]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full sm:w-auto px-7 py-3 bg-[#0B2E52] hover:bg-[#071E36] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#FFD400]" />
                <span>{savingSettings ? 'Saving Settings...' : 'Save All Shop Settings'}</span>
              </button>
            </form>
          )}
        </main>
      </div>

      {/* MANUAL WALK-IN / WHATSAPP SALE MODAL */}
      <RecordManualSaleModal
        open={recordSaleOpen}
        products={products}
        onClose={() => setRecordSaleOpen(false)}
        onSaveOrder={handleRecordManualOrder}
      />

      {/* MOBILE-FRIENDLY PRODUCT EDITOR MODAL */}
      <AnimatePresence>
        {editingProduct && (
          <div
            className="fixed inset-0 z-50 bg-[#071E36]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingProduct(null);
            }}
          >
            <motion.form
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onSubmit={handleSaveProduct}
              className="bg-white w-full sm:max-w-2xl max-h-[92dvh] overflow-y-auto border border-slate-200 shadow-2xl"
            >
              <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex items-center justify-between">
                <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#0B2E52]">
                  {editingProduct.id ? 'Edit Footwear' : 'Add New Footwear'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="p-1.5 border border-slate-200 text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 sm:p-6 space-y-4">
                {/* Main + On-Foot Cloudinary Photo Upload Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="border border-slate-200 p-2.5 bg-[#F7FAFC] space-y-2">
                    <div className="aspect-square bg-white border border-slate-200 overflow-hidden">
                      <img
                        src={editingProduct.image_url}
                        alt="Main preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <CloudinaryUploadButton
                      label="Main Photo"
                      folder="muabbys/products"
                      settings={settings}
                      className="w-full text-[11px]"
                      onUploaded={({ url }) => setEditingProduct((prev) => ({ ...prev, image_url: url }))}
                    />
                  </div>

                  <div className="border border-slate-200 p-2.5 bg-[#F7FAFC] space-y-2">
                    <div className="aspect-square bg-white border border-slate-200 overflow-hidden flex items-center justify-center text-[11px] text-slate-400">
                      {editingProduct.onfoot_image_url ? (
                        <img
                          src={editingProduct.onfoot_image_url}
                          alt="On-foot preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>Optional On-Foot</span>
                      )}
                    </div>
                    <CloudinaryUploadButton
                      label="On-Foot Photo"
                      folder="muabbys/onfoot"
                      settings={settings}
                      className="w-full text-[11px] bg-[#0B2E52] hover:bg-[#071E36]"
                      onUploaded={({ url }) => setEditingProduct((prev) => ({ ...prev, onfoot_image_url: url }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Footwear Name *</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      placeholder="e.g. Royal Blue & White Leather Slippers"
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                    <select
                      value={editingProduct.category}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 bg-white"
                    >
                      {storeCategories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Shop For (Group)</label>
                    <div className="grid grid-cols-4 gap-1">
                      {GENDERS.map((g) => {
                        const active = (editingProduct.gender || 'Unisex') === g;
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setEditingProduct({ ...editingProduct, gender: g })}
                            className={`py-2 text-[11px] font-bold border cursor-pointer ${
                              active
                                ? 'bg-[#2B9FD9] text-white border-[#2B9FD9]'
                                : 'bg-white text-slate-600 border-slate-300'
                            }`}
                          >
                            {g}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Badge (Optional)</label>
                    <input
                      type="text"
                      value={editingProduct.badge || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                      placeholder="Best Seller, New Arrival..."
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {autoAddPaystackFee ? 'Your Retail Price (GHS) *' : 'Store Retail Price (GHS) *'}
                    </label>
                    <input
                      type="number"
                      required
                      value={autoAddPaystackFee ? baseRetailInput : editingProduct.retail_price}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (autoAddPaystackFee) {
                          setBaseRetailInput(raw);
                          setEditingProduct({
                            ...editingProduct,
                            retail_price: calcPriceWithPaystackFee(raw),
                          });
                        } else {
                          setEditingProduct({ ...editingProduct, retail_price: raw });
                        }
                      }}
                      className="w-full px-3 py-2 text-xs font-bold border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {autoAddPaystackFee
                        ? 'Your Wholesale Price (GHS / pair) *'
                        : 'Store Wholesale Price (GHS / pair) *'}
                    </label>
                    <input
                      type="number"
                      required
                      value={autoAddPaystackFee ? baseWholesaleInput : editingProduct.wholesale_price}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (autoAddPaystackFee) {
                          setBaseWholesaleInput(raw);
                          setEditingProduct({
                            ...editingProduct,
                            wholesale_price: calcPriceWithPaystackFee(raw),
                          });
                        } else {
                          setEditingProduct({ ...editingProduct, wholesale_price: raw });
                        }
                      }}
                      className="w-full px-3 py-2 text-xs font-bold border border-slate-300"
                    />
                  </div>

                  {/* Smart Auto-Add 1.95% Paystack Fee Helper (Retail & Wholesale) */}
                  <div className="sm:col-span-2 p-3.5 bg-[#FEFCE8] border border-[#FFD400] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0B2E52] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={autoAddPaystackFee}
                          onChange={(e) => {
                            const nextOn = e.target.checked;
                            setAutoAddPaystackFee(nextOn);
                            if (nextOn) {
                              const seedRet = baseRetailInput || editingProduct.retail_price;
                              const seedWhl = baseWholesaleInput || editingProduct.wholesale_price;
                              setBaseRetailInput(String(seedRet || ''));
                              setBaseWholesaleInput(String(seedWhl || ''));
                              setEditingProduct((prev) => ({
                                ...prev,
                                retail_price: seedRet ? calcPriceWithPaystackFee(seedRet) : prev.retail_price,
                                wholesale_price: seedWhl ? calcPriceWithPaystackFee(seedWhl) : prev.wholesale_price,
                              }));
                            }
                          }}
                          className="accent-[#0B2E52]"
                        />
                        Auto-add 1.95% online Paystack charge to store prices
                      </label>
                      {Number(editingProduct.retail_price) > 0 && (
                        <span className="bg-emerald-700 text-white px-2.5 py-0.5 text-[10.5px] font-bold">
                          Customer Pays: GHS {Number(editingProduct.retail_price).toLocaleString()} · Bulk GHS{' '}
                          {Number(editingProduct.wholesale_price || 0).toLocaleString()}
                        </span>
                      )}
                    </div>
                    {Number(editingProduct.retail_price) > 0 && (() => {
                      const grossRet = Number(editingProduct.retail_price);
                      const feeRet = calcPaystackFee(grossRet);
                      const netRet = Number((grossRet - feeRet).toFixed(2));
                      const grossWhl = Number(editingProduct.wholesale_price || 0);
                      const feeWhl = calcPaystackFee(grossWhl);
                      const netWhl = Number((grossWhl - feeWhl).toFixed(2));
                      return (
                        <p className="text-[11px] text-slate-700 leading-relaxed">
                          Retail MoMo/Card: fee ~<strong>GHS {feeRet.toLocaleString()}</strong> →{' '}
                          <strong className="text-emerald-800">you take home GHS {netRet.toLocaleString()}</strong>.
                          {grossWhl > 0 && (
                            <>
                              {' '}Wholesale: fee ~<strong>GHS {feeWhl.toLocaleString()}</strong> →{' '}
                              <strong className="text-emerald-800">you take home GHS {netWhl.toLocaleString()}/pair</strong>.
                            </>
                          )}{' '}
                          On WhatsApp/Cash orders you keep the full store price.
                        </p>
                      );
                    })()}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Material</label>
                    <input
                      type="text"
                      value={editingProduct.material || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, material: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Color</label>
                    <input
                      type="text"
                      value={editingProduct.color || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, color: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300"
                    />
                  </div>
                </div>

                {/* Available Sizes (Tap Presets OR Enter Any Custom Size!) */}
                <div className="space-y-2.5 p-3 bg-[#F7FAFC] border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-[#0B2E52]">Available Shoe Sizes</label>
                    <div className="flex items-center gap-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setEditingProduct({ ...editingProduct, sizes: ['28', '30', '32', '34', '35'] })}
                        className="px-2 py-0.5 bg-white border border-slate-300 font-bold text-slate-700 hover:border-[#2B9FD9] cursor-pointer"
                      >
                        Kids (28–35)
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingProduct({ ...editingProduct, sizes: ['36', '37', '38', '39', '40', '41'] })}
                        className="px-2 py-0.5 bg-white border border-slate-300 font-bold text-slate-700 hover:border-[#2B9FD9] cursor-pointer"
                      >
                        Ladies (36–41)
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingProduct({ ...editingProduct, sizes: ['40', '41', '42', '43', '44', '45', '46'] })}
                        className="px-2 py-0.5 bg-white border border-slate-300 font-bold text-slate-700 hover:border-[#2B9FD9] cursor-pointer"
                      >
                        Men (40–46)
                      </button>
                    </div>
                  </div>

                  {/* Quick Tap Common Sizes */}
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_SIZE_PRESETS.map((sz) => {
                      const curr = (editingProduct.sizes || []).map(String);
                      const active = curr.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            const next = active ? curr.filter((x) => x !== sz) : [...curr, sz];
                            setEditingProduct({ ...editingProduct, sizes: next });
                          }}
                          className={`px-2.5 py-1 text-xs font-bold border cursor-pointer ${
                            active
                              ? 'bg-[#2B9FD9] text-white border-[#2B9FD9]'
                              : 'bg-white text-slate-600 border-slate-300'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>

                  {/* Add Any Custom Size (e.g. 26, 47, 48, Free Size, S, M, L) */}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={customSizeInput}
                      onChange={(e) => setCustomSizeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const parts = customSizeInput
                            .split(/[,\s]+/)
                            .map((s) => s.trim())
                            .filter(Boolean);
                          if (parts.length > 0) {
                            const curr = (editingProduct.sizes || []).map(String);
                            const merged = Array.from(new Set([...curr, ...parts]));
                            setEditingProduct({ ...editingProduct, sizes: merged });
                            setCustomSizeInput('');
                          }
                        }
                      }}
                      placeholder="Custom size (e.g. 26, 47, 48, Free Size)"
                      className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const parts = customSizeInput
                          .split(/[,\s]+/)
                          .map((s) => s.trim())
                          .filter(Boolean);
                        if (parts.length === 0) return;
                        const curr = (editingProduct.sizes || []).map(String);
                        const merged = Array.from(new Set([...curr, ...parts]));
                        setEditingProduct({ ...editingProduct, sizes: merged });
                        setCustomSizeInput('');
                      }}
                      className="px-3 py-1.5 bg-[#0B2E52] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      + Add Size
                    </button>
                  </div>

                  {/* Active Selected Size Chips (Removable) */}
                  {(editingProduct.sizes || []).length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 pt-1">
                      <span className="text-[10px] font-semibold text-slate-500 mr-1">Selected:</span>
                      {(editingProduct.sizes || []).map((sz) => (
                        <span
                          key={String(sz)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-[#2B9FD9] text-[11px] font-bold text-[#0B2E52]"
                        >
                          <span>{sz}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({
                                ...editingProduct,
                                sizes: (editingProduct.sizes || []).filter((x) => String(x) !== String(sz)),
                              })
                            }
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description</label>
                  <textarea
                    rows={2}
                    value={editingProduct.description || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300"
                  />
                </div>

                {/* 3-State Availability Selector (In Stock / Pre-Order / Out of Stock) */}
                <div className="space-y-2.5 p-3 bg-[#F7FAFC] border border-slate-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0B2E52]">Stock &amp; Pre-Order Status</span>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.featured)}
                        onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                      />
                      <span>Featured Pair</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'in_stock', label: 'In Stock', activeCls: 'bg-emerald-600 text-white border-emerald-600' },
                      { id: 'preorder', label: 'Pre-Order', activeCls: 'bg-[#FFD400] text-[#0B2E52] border-[#0B2E52]' },
                      { id: 'out_of_stock', label: 'Out of Stock', activeCls: 'bg-slate-800 text-white border-slate-800' },
                    ].map((opt) => {
                      const active = getAvailabilityKey(editingProduct) === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setEditingProduct((prev) => ({
                              ...prev,
                              in_stock: opt.id === 'in_stock',
                              is_preorder: opt.id === 'preorder',
                              preorder_eta: prev.preorder_eta || 'Ready in 5–7 days',
                            }))
                          }
                          className={`py-2 text-xs font-bold border transition-colors cursor-pointer ${
                            active ? opt.activeCls : 'bg-white text-slate-600 border-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {editingProduct.is_preorder && (
                    <div>
                      <label className="block text-[11px] font-bold text-[#0B2E52] mb-1">
                        Pre-Order Delivery Note (shown to shoppers)
                      </label>
                      <input
                        type="text"
                        value={editingProduct.preorder_eta || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, preorder_eta: e.target.value })
                        }
                        placeholder="e.g. Ready in 5–7 days · Ships Friday"
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="sticky bottom-0 bg-[#F7FAFC] border-t border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2.5 border border-slate-300 bg-white text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2.5 bg-[#0B2E52] hover:bg-[#071E36] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {savingProduct ? 'Saving...' : 'Save Footwear'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* IPHONE / ANDROID INSTALL GUIDE MODAL */}
      <AnimatePresence>
        {installGuideOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInstallGuideOpen(false)}
              className="fixed inset-0 bg-[#071E36]/60 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              className="relative z-10 w-full max-w-md bg-white border-t-4 border-t-[#FFD400] shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 bg-[#0B2E52] text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src="/icons/admin-icon-180.png"
                    alt="Muabby's Admin"
                    className="w-9 h-9 rounded-lg border border-white/20"
                  />
                  <div>
                    <h3 className="text-sm font-bold">Install Shop Manager on Phone</h3>
                    <p className="text-[11px] text-sky-200">Fullscreen Home Screen App · Free</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInstallGuideOpen(false)}
                  className="p-1.5 text-sky-200 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4 text-xs text-slate-700">
                <div className="bg-[#EEF8FD] border border-[#2B9FD9] p-3.5 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0B2E52]">
                    On iPhone (Use Safari)
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 bg-[#0B2E52] text-[#FFD400] font-bold text-[11px] flex items-center justify-center shrink-0">
                      1
                    </span>
                    <p>
                      Open <strong>muabbys.com/admin</strong> in <strong>Safari</strong> (Apple only lets Safari add fullscreen apps).
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 bg-[#0B2E52] text-[#FFD400] font-bold text-[11px] flex items-center justify-center shrink-0">
                      2
                    </span>
                    <p className="flex items-center flex-wrap gap-1">
                      Tap the <strong>Share</strong> icon{' '}
                      <span className="inline-flex items-center px-1.5 py-0.5 bg-white border border-slate-300 text-[#0B2E52]">
                        <Share className="w-3.5 h-3.5" />
                      </span>{' '}
                      at the bottom of Safari.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 bg-[#0B2E52] text-[#FFD400] font-bold text-[11px] flex items-center justify-center shrink-0">
                      3
                    </span>
                    <p className="flex items-center flex-wrap gap-1">
                      Scroll down and tap{' '}
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-white border border-slate-300 font-bold text-[#0B2E52]">
                        <PlusSquare className="w-3 h-3" /> Add to Home Screen
                      </span>
                      , then tap <strong>Add</strong>.
                    </p>
                  </div>
                </div>

                <div className="bg-[#F7FAFC] border border-slate-200 p-3.5 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0B2E52]">
                    On Android (Chrome)
                  </div>
                  <p>
                    Tap the <strong>3 dots (⋮)</strong> at the top-right of Chrome → tap{' '}
                    <strong>Add to Home screen</strong> or <strong>Install app</strong>.
                  </p>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setInstallGuideOpen(false)}
                    className="px-5 py-2.5 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Got It
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ORDER DETAILS MODAL (WITH PRODUCT IMAGES, DELIVERY LOCATION, CALL & WHATSAPP) */}
      <AnimatePresence>
        {selectedOrder && (() => {
          const ord = selectedOrder;
          const isCorp = String(ord.order_code || '').startsWith('CORP-');
          const custWa = cleanWhatsAppNumber(ord.customer_phone);
          const payBadge = getPaymentBadge(ord.payment_status);
          const totalAmt = Number(ord.total_amount || 0);
          const ordItems = Array.isArray(ord.items) ? ord.items : [];
          const displayEmail =
            ord.customer_email && !String(ord.customer_email).toLowerCase().startsWith('order.')
              ? ord.customer_email
              : '';

          const copyDispatchSlip = () => {
            const lines = [
              `${(settings?.store_name || "MUABBY'S COLLECTION").toUpperCase()} · DISPATCH SLIP`,
              `Order: ${ord.order_code} (${payBadge.label})`,
              `Customer: ${ord.customer_name || 'Shopper'}`,
              ord.customer_phone ? `Phone: ${ord.customer_phone}` : null,
              `Delivery Location: ${[ord.delivery_address, ord.delivery_city].filter(Boolean).join(', ') || 'Not specified'}`,
              ord.notes ? `Notes: ${ord.notes}` : null,
              '',
              ...ordItems.map(
                (it) =>
                  `- ${it.qty || 1}x ${it.name} (${it.sizeBreakdown || `EU ${it.size || '-'}`})${
                    Number(it.line_total || 0) > 0 ? ` — GHS ${Number(it.line_total).toLocaleString()}` : ''
                  }`
              ),
              '',
              `Total: ${totalAmt > 0 ? `GHS ${totalAmt.toLocaleString()}` : 'Quote Pending'}`,
            ].filter((x) => x !== null);
            navigator.clipboard?.writeText(lines.join('\n'));
            notify(`Copied dispatch slip for ${ord.order_code}!`);
          };

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="fixed inset-0 z-[110] bg-[#06182B]/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
            >
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 18, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl bg-white border border-slate-200 border-t-4 border-t-[#0B2E52] shadow-2xl max-h-[92vh] overflow-y-auto"
              >
                {/* Header */}
                <div className="p-4 sm:p-5 border-b border-slate-200 flex items-start justify-between gap-3 sticky top-0 bg-white z-10">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#0B2E52]">
                        {ord.order_code}
                      </h3>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 ${
                          isCorp
                            ? 'bg-[#FEF2F2] text-[#EF232A] border border-rose-200'
                            : ord.order_type === 'wholesale'
                            ? 'bg-[#FEFCE8] text-[#0B2E52] border border-[#FFD400]'
                            : 'bg-[#EEF8FD] text-[#0B2E52] border border-sky-200'
                        }`}
                      >
                        {isCorp ? 'Corporate Quote' : ord.order_type || 'retail'}
                      </span>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 border ${payBadge.badge}`}>
                        {payBadge.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Placed {new Date(ord.created_at).toLocaleString('en-GH')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="p-2 text-slate-400 hover:text-[#0B2E52] hover:bg-slate-100 cursor-pointer"
                    aria-label="Close order details"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  {/* Status Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F7FAFC] border border-slate-200 p-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B2E52]">
                      Fulfillment Status
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={ord.fulfillment_status || 'new'}
                        onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                        className="px-3 py-1.5 text-xs font-bold border border-slate-300 bg-white text-[#0B2E52]"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      {ord.payment_status !== 'paid' && totalAmt > 0 && (
                        <button
                          type="button"
                          onClick={() => handleQuickMarkPaid(ord)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Paid</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Customer & Delivery Location */}
                  <div className="bg-[#F4F9FD] border border-sky-200 border-l-4 border-l-[#2B9FD9] p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#2B9FD9]">
                          Customer &amp; Delivery Location
                        </p>
                        <p className="text-base font-extrabold text-[#0B2E52] mt-0.5">
                          {ord.customer_name || 'Shopper'}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {ord.customer_phone || 'No phone number'}
                          {displayEmail ? ` · ${displayEmail}` : ' · No email provided'}
                        </p>
                      </div>
                      {custWa && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <a
                            href={`tel:+${custWa}`}
                            className="px-3 py-1.5 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#FFD400]" />
                            <span>Call Customer</span>
                          </a>
                          <a
                            href={`https://wa.me/${custWa}?text=${encodeURIComponent(
                              `Hello ${ord.customer_name}, update from ${settings.store_name} regarding order ${ord.order_code}${
                                totalAmt > 0 ? ` (GHS ${totalAmt.toLocaleString()})` : ''
                              }: `
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <WhatsAppLogo className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-sky-200/70 space-y-1 text-xs">
                      <p className="flex items-start gap-1.5 text-[#0B2E52]">
                        <MapPin className="w-4 h-4 text-[#EF232A] shrink-0 mt-0.5" />
                        <span>
                          <strong>Deliver To:</strong>{' '}
                          {[ord.delivery_address, ord.delivery_city].filter(Boolean).join(', ') ||
                            'Not provided — confirm on WhatsApp'}
                        </span>
                      </p>
                      {ord.notes && (
                        <p className="text-slate-700 pl-5">
                          <strong>Order Note:</strong> {ord.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Ordered Items With Product Photos */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0B2E52]">
                      Ordered Items ({ordItems.length})
                    </div>
                    {ordItems.length === 0 ? (
                      <p className="text-xs text-slate-500">No itemized products attached to this order.</p>
                    ) : (
                      <div className="border border-slate-200 divide-y divide-slate-200">
                        {ordItems.map((it, idx) => {
                          const thumb = resolveOrderItemImage(it);
                          return (
                            <div key={idx} className="p-3 flex items-center justify-between gap-3 bg-white">
                              <div className="flex items-center gap-3 min-w-0">
                                {thumb ? (
                                  <img
                                    src={thumb}
                                    alt={it.name || 'Product'}
                                    className="w-14 h-14 object-cover bg-[#F7FAFC] border border-slate-200 shrink-0"
                                  />
                                ) : (
                                  <div className="w-14 h-14 bg-[#F7FAFC] border border-slate-200 flex items-center justify-center shrink-0 text-slate-300">
                                    <Package className="w-5 h-5" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-bold text-[#0B2E52] leading-snug">
                                    {it.qty || 1}× {it.name}
                                  </p>
                                  <p className="text-[11px] text-slate-600 mt-0.5">
                                    {it.sizeBreakdown || (it.size ? `Size EU ${it.size}` : 'Standard')}
                                    {it.mode ? ` · ${String(it.mode).toUpperCase()}` : ''}
                                  </p>
                                  {Number(it.unit_price || 0) > 0 && (
                                    <p className="text-[10.5px] text-slate-500 mt-0.5">
                                      GHS {Number(it.unit_price).toLocaleString()} each
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-sm font-extrabold text-[#0B2E52]">
                                  {Number(it.line_total || 0) > 0
                                    ? `GHS ${Number(it.line_total).toLocaleString()}`
                                    : 'Quote'}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Payment & Totals */}
                  <div className="bg-[#F7FAFC] border border-slate-200 p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Payment Method</span>
                      <span className="font-bold text-[#0B2E52] uppercase">
                        {ord.payment_method || 'WhatsApp / On Delivery'}
                      </span>
                    </div>
                    {ord.payment_reference && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-600">Payment / Waybill Ref</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(ord.payment_reference);
                            notify('Copied reference!');
                          }}
                          className="font-mono text-[11px] font-bold text-[#0B2E52] inline-flex items-center gap-1 underline cursor-pointer"
                        >
                          {ord.payment_reference}
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    {Number(ord.discount_amount || 0) > 0 && (
                      <div className="flex items-center justify-between text-emerald-700 font-semibold">
                        <span>Promo Discount {ord.coupon_code ? `(${ord.coupon_code})` : ''}</span>
                        <span>-GHS {Number(ord.discount_amount).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-[#0B2E52]">
                      <span>Order Total</span>
                      <span>{totalAmt > 0 ? `GHS ${totalAmt.toLocaleString()}` : 'Quote Pending'}</span>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={copyDispatchSlip}
                        className="px-3.5 py-2 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-[#FFD400]" />
                        <span>Copy Dispatch Slip</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openPrintableProforma({
                            settings,
                            docType: isCorp ? 'PROFORMA INVOICE' : 'OFFICIAL RECEIPT',
                            docNumber: ord.order_code,
                            date: new Date(ord.created_at).toLocaleDateString('en-GH', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            }),
                            customerName: ord.customer_name,
                            customerPhone: ord.customer_phone,
                            customerAddress: `${ord.delivery_address || ''}${
                              ord.delivery_city ? `, ${ord.delivery_city}` : ''
                            }`,
                            items: ordItems,
                            subtotal: Number(ord.subtotal || totalAmt),
                            discountAmount: Number(ord.discount_amount || 0),
                            couponCode: ord.coupon_code || '',
                            deliveryFee: Number(ord.delivery_fee || 0),
                            totalAmount: totalAmt,
                            paymentTerms:
                              ord.payment_status === 'paid'
                                ? `PAID IN FULL${ord.payment_reference ? ` · Ref: ${ord.payment_reference}` : ''}. Thank you for your business.`
                                : 'Payment via Paystack (MTN MoMo / Telecel Cash / Card) or Bank Transfer on confirmation.',
                            notes: ord.notes || '',
                          })
                        }
                        className="px-3.5 py-2 border border-slate-300 hover:border-[#0B2E52] text-[#0B2E52] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-[#2B9FD9]" />
                        <span>Print Invoice</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(ord)}
                      className="px-3.5 py-2 bg-[#EF232A] hover:bg-[#D1171E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Order</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* CUSTOM ANIMATED DELETE CONFIRMATION MODAL */}
      <DeleteConfirmModal
        open={Boolean(confirmDialog)}
        busy={confirmBusy}
        eyebrow={confirmDialog?.eyebrow}
        title={confirmDialog?.title}
        highlight={confirmDialog?.highlight}
        description={confirmDialog?.description}
        confirmLabel={confirmDialog?.confirmLabel}
        secondaryLabel={confirmDialog?.secondaryLabel}
        onConfirm={() => runConfirmDialogAction(confirmDialog?.onConfirm)}
        onSecondary={
          confirmDialog?.onSecondary
            ? () => runConfirmDialogAction(confirmDialog.onSecondary)
            : undefined
        }
        onClose={() => !confirmBusy && setConfirmDialog(null)}
      />
    </div>
  );
}
