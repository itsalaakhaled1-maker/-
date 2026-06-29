'use client';

import { useBenchmarkStore } from '@/hooks/useBenchmarkStore';
import { STEPS } from '@/lib/utils';

export function Stepper() {
  const { step } = useBenchmarkStore();

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sticky top-24">
      <h3 className="text-sm font-bold text-gray-900 mb-4">مراحل التقرير</h3>
      <div className="space-y-2">
        {STEPS.map((s) => (
          <div
            key={s.id}
            className={step === s.id ? 'step-active' : 'step-inactive'}
          >
            <span className="text-lg">{s.icon}</span>
            <span className="text-sm">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
