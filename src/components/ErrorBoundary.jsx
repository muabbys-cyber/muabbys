import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { reportDevError } from '../lib/errorMonitor';
import WhatsAppLogo from './WhatsAppLogo';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Application ErrorBoundary caught:', error, info);
    reportDevError('ReactErrorBoundary', error, {
      componentStack: String(info?.componentStack || '').slice(0, 600),
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7FAFC] flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 border-t-4 border-t-[#FFD400] max-w-md w-full p-6 sm:p-8 text-center shadow-sm">
            <img
              src="/brand/muabbys-crest.webp"
              alt="Muabby's Collection"
              className="w-14 h-14 mx-auto object-contain mb-3"
            />
            <div className="w-10 h-10 mx-auto bg-[#FEF2F2] text-[#EF232A] flex items-center justify-center mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B2E52]">
              Let&apos;s Refresh This Page
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              Something temporary interrupted the screen. Don&apos;t worry — your shopping bag and saved pairs are safe. Our team has been notified automatically.
            </p>
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full py-3 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Storefront</span>
              </button>
              <a
                href="https://wa.me/233597535543?text=Hello%20Muabby's%20Collection!%20I%20need%20quick%20help%20with%20an%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 border border-slate-300 bg-white hover:border-[#25D366] text-[#0B2E52] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppLogo className="w-4 h-4" />
                <span>Chat on WhatsApp Instead</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
