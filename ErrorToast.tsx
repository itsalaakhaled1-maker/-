'use client';

import { useBenchmarkStore } from '@/hooks/useBenchmarkStore';
import { XCircle, X } from 'lucide-react';

interface Props {
  message: string;
}

export function ErrorToast({ message }: Props) {
  const { setError } = useBenchmarkStore();

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 bg-red-50 border border-red-200 rounded-xl p-4 shadow-lg flex items-start gap-3">
      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-red-900">خطأ</p>
        <p className="text-sm text-red-700 mt-1">{message}</p>
      </div>
      <button onClick={() => setError(null)} className="shrink-0 text-red-400 hover:text-red-600">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
