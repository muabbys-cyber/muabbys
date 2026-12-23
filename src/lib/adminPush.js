import { supabase } from './supabase';

export function isPushSupported() {
  return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'Notification' in window;
}

export function isIosBrowserNotInstalled() {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true;
  return isIos && !isStandalone;
}

export async function registerAdminServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    let reg = await navigator.serviceWorker.getRegistration('/sw.js');
    if (!reg) reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    return reg;
  } catch {
    return null;
  }
}

export function getNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function enableBrowserAlerts(userEmail = '') {
  if (!isPushSupported()) {
    return {
      ok: false,
      message: isIosBrowserNotInstalled()
        ? 'On iPhone, tap Share → Add to Home Screen first, then open Muabby’s Admin from your Home Screen to enable alerts.'
        : 'This browser does not support phone notifications.',
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      ok: false,
      message: 'Notifications were blocked. Please allow notifications in your phone or browser settings.',
    };
  }

  const reg = await registerAdminServiceWorker();
  try {
    if (reg?.showNotification) {
      await reg.showNotification("Muabby's Shop Manager Alerts Active", {
        body: 'You will now hear a chime and get instant alerts whenever a new order or corporate quote arrives.',
        icon: '/icons/admin-icon-192.png',
        badge: '/icons/admin-icon-192.png',
        tag: 'muabbys-alerts-ready',
      });
    } else {
      new Notification("Muabby's Shop Manager Alerts Active", {
        body: 'Live order & corporate quote notifications are now turned on.',
        icon: '/icons/admin-icon-192.png',
      });
    }
  } catch {
    // ignore OS notification preview quirk
  }

  // Record device preference cleanly
  if (userEmail) {
    supabase
      .from('push_subscriptions')
      .upsert(
        {
          endpoint: `browser-local://${window.location.origin}/${userEmail}`,
          p256dh: 'browser-notification-api',
          auth: 'active',
          user_email: userEmail,
          device_label: /Android/i.test(navigator.userAgent)
            ? 'Android Phone'
            : /iPhone|iPad/i.test(navigator.userAgent)
            ? 'iPhone / iPad'
            : 'Computer Browser',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'endpoint' }
      )
      .then(() => {})
      .catch(() => {});
  }

  return { ok: true };
}

export async function showLiveOrderSystemNotification(order) {
  if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }
  const isCorp = String(order?.order_code || '').startsWith('CORP-');
  const title = isCorp
    ? `New Corporate Quote · ${order.order_code}`
    : `New Order · ${order.order_code}`;
  const body = `${order.customer_name || 'Customer'} (${order.delivery_city || 'Ghana'})${
    Number(order.total_amount) > 0 ? ` — GHS ${Number(order.total_amount).toLocaleString()}` : ''
  }`;
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg?.showNotification) {
      await reg.showNotification(title, {
        body,
        icon: '/icons/admin-icon-192.png',
        badge: '/icons/admin-icon-192.png',
        vibrate: [140, 70, 140],
        tag: order.order_code || 'muabbys-new-order',
        renotify: true,
        data: { url: '/admin' },
      });
    } else {
      new Notification(title, { body, icon: '/icons/admin-icon-192.png' });
    }
  } catch {
    // ignore
  }
}

export function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [880, 1174.66, 1318.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);
      gain.gain.setValueAtTime(0.001, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.1 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.1 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.38);
    });
  } catch {
    // autoplay blocked before user interaction
  }
}

export function formatRelativeTime(iso) {
  if (!iso) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}
