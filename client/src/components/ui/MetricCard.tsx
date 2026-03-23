import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  className?: string;
}

export function MetricCard({ label, value, icon, trend, className = '' }: MetricCardProps) {
  return (
    <div className={`card flex items-start gap-4 ${className}`}>
      <div className="p-2.5 bg-navy-50 rounded-lg text-navy-700">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-stone-500 truncate">{label}</p>
        <p className="text-2xl font-semibold text-gray-900 mt-0.5">{value}</p>
        {trend && <p className="text-xs text-stone-400 mt-1">{trend}</p>}
      </div>
    </div>
  );
}
