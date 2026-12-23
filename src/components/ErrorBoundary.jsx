import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Something unexpected happened while loading this screen.',
    };
  }

  componentDidCatch(error, info) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7FAFC] flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 border-t-4 border-t-[#FFD400] max-w-md w-full p-6 sm:p-8 text-center shadow-sm">
            <div className="w-12 h-12 mx-auto bg-[#FEF2F2] text-[#EF232A] flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B2E52]">
              Oops — Let’s Refresh That
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              Something temporary interrupted the page. Your bag and saved pairs are safe. Tap below to reload cleanly.
            </p>
            {this.state.errorMessage && (
              <div className="mt-3 p-2.5 bg-slate-50 border border-slate-200 text-[11px] text-slate-500 break-words">
                {this.state.errorMessage}
              </div>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 w-full py-3 bg-[#2B9FD9] hover:bg-[#1B86BC] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
