import { Loader2 } from 'lucide-react';

export function LoadingOverlay() {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 flex flex-col items-center gap-4 shadow-2xl">
        <Loader2 className="w-10 h-10 text-primary-700 animate-spin" />
        <p className="text-lg font-semibold text-gray-900">جاري المعالجة...</p>
        <p className="text-sm text-gray-500">قد يستغرق هذا بضع دقائق</p>
      </div>
    </div>
  );
}
