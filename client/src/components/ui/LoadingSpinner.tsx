import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center py-12 ${className}`}>
      <Loader2 className="w-8 h-8 text-teal-500 animate-spin" />
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface">
      <div className="text-center">
        <Loader2 className="w-10 h-10 text-teal-500 animate-spin mx-auto mb-3" />
        <p className="text-stone-500 text-sm">Loading...</p>
      </div>
    </div>
  );
}
