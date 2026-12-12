import { Component, type ErrorInfo, type ReactNode } from 'react';
import { COMPANY_INFO } from '../data/siteData';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-canvas text-ink flex items-center justify-center p-6">
          <div className="max-w-md text-center space-y-4 rounded-2xl border border-divider-subtle bg-white/60 p-8">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-brand-green">
              Galaxy World Travels
            </p>
            <h1 className="font-display text-3xl text-ink">
              Something went wrong displaying this view.
            </h1>
            <p className="text-sm text-body leading-relaxed">
              Reload the page or reach our Kathmandu team directly on WhatsApp.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium"
              >
                Reload Page
              </button>
              <a
                href={COMPANY_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-full border border-brand-green text-brand-green text-xs font-medium"
              >
                WhatsApp Desk
              </a>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
