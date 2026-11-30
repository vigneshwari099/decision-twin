import React from 'react';
import { AlertTriangle, RefreshCw, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage:
        error?.message || 'An unexpected rendering error occurred in the workspace.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[Decision Twin AI ErrorBoundary]', error?.message, info?.componentStack);
  }

  handleRecover = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  handleResetLocalState = () => {
    try {
      window.localStorage.removeItem('dtip_decision_history_v1');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0D0E17] text-[#F2F0F7] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#171925] border border-[#2E3043] rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-[#F08080] shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h1 className="font-display text-lg font-semibold text-[#F2F0F7]">
                  Workspace Rendering Error Caught
                </h1>
                <p className="text-xs sm:text-sm text-[#A0A3B5] leading-relaxed">
                  Decision Twin AI prevented an unexpected UI crash. Your application shell remains recoverable below.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#0D0E17] border border-[#F08080]/40 text-xs font-mono text-[#F08080] break-words">
              {this.state.errorMessage}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleRecover}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Resume Workspace</span>
              </button>
              <button
                type="button"
                onClick={this.handleResetLocalState}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#D6B77C]"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#D6B77C]" />
                <span>Reset Local Cache & Reload</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
