'use client';

import { useBenchmarkStore } from '@/hooks/useBenchmarkStore';
import { BarChart3 } from 'lucide-react';

export function Header() {
  const { refNum } = useBenchmarkStore();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-700 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">نظام المقارنة المعيارية المؤسسي</h1>
            <p className="text-xs text-gray-500">الإصدار 6.0</p>
          </div>
        </div>
        <div className="text-sm text-gray-600">
          <span className="font-semibold">الرقم المرجعي:</span>{' '}
          <span className="font-mono text-primary-700">{refNum || '---'}</span>
        </div>
      </div>
    </header>
  );
}
