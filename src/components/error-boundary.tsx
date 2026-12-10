'use client';

import { Component, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle, Home, RotateCcw } from 'lucide-react';
import Link from 'next/link';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  /**
   * Whether to show technical error details (dev only)
   */
  showDetails?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

/**
 * Error Boundary Component
 * 
 * Catches React errors and displays a fallback UI instead of crashing the whole app.
 * 
 * Usage:
 * ```tsx
 * <ErrorBoundary>
 *   <YourComponent />
 * </ErrorBoundary>
 * ```
 * 
 * With custom fallback:
 * ```tsx
 * <ErrorBoundary fallback={<CustomErrorUI />}>
 *   <YourComponent />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to error reporting service (e.g., Sentry)
    if (process.env.NODE_ENV === 'production') {
      // TODO: Send to error monitoring service
      // Sentry.captureException(error, { extra: errorInfo });
    } else {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="flex min-h-[400px] flex-col items-center justify-center px-4 py-16">
          <div className="w-full max-w-md text-center">
            {/* Error icon */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>

            {/* Error message */}
            <h2 className="mt-6 text-2xl font-bold text-slate-900">
              Something went wrong
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              We're sorry for the inconvenience. The page encountered an error and couldn't load properly.
            </p>

            {/* Technical details (dev mode only) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="mt-6 rounded-lg bg-red-50 border border-red-200 p-4 text-left">
                <p className="text-sm font-semibold text-red-800">
                  Error Details (Development Only):
                </p>
                <p className="mt-2 text-xs text-red-700 font-mono break-all">
                  {this.state.error.toString()}
                </p>
                {this.state.errorInfo && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs text-red-700 font-semibold">
                      Component Stack
                    </summary>
                    <pre className="mt-2 text-xs text-red-600 overflow-x-auto">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </details>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button
                onClick={this.handleReset}
                variant="outline"
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Try Again
              </Button>

              <Link href="/">
                <Button className="w-full gap-2 sm:w-auto">
                  <Home className="h-4 w-4" />
                  Go Home
                </Button>
              </Link>
            </div>

            {/* Help text */}
            <p className="mt-6 text-xs text-slate-500">
              If this problem persists, please contact{' '}
              <a
                href="mailto:mdcatstrip@gmail.com"
                className="text-primary hover:underline"
              >
                mdcatstrip@gmail.com
              </a>
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Lightweight Error Boundary for small sections
 * Shows inline error message instead of full page
 */
export function InlineErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      fallback={
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center">
          <AlertCircle className="mx-auto h-6 w-6 text-red-600" />
          <p className="mt-2 text-sm font-medium text-red-800">
            This section encountered an error
          </p>
          <p className="mt-1 text-xs text-red-600">
            Please refresh the page or try again later
          </p>
        </div>
      }
    >
      {children}
    </ErrorBoundary>
  );
}
