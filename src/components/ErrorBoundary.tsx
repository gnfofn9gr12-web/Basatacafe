import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع في التطبيق.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Basata ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F6EDE1] text-[#26160E] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-[#FBF5EE] border border-[#DFC9B0] rounded-2xl p-6 text-center shadow-sm">
            <div className="mx-auto w-12 h-12 rounded-full bg-[#3A2216] text-[#E5C399] flex items-center justify-center mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold mb-2">عذراً، حدث خطأ تقني</h1>
            <p className="text-sm text-[#5B4333] mb-5 leading-relaxed">
              واجهنا مشكلة مؤقتة أثناء عرض الصفحة. يرجى إعادة التحميل والمحاولة مرة أخرى.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#26160E] text-[#FAF3EA] text-sm font-semibold hover:bg-[#3A2216] transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
