import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="text-center py-12">
      <div className="mx-auto mb-4 text-stone-300">
        {icon || <Inbox className="w-12 h-12 mx-auto" />}
      </div>
      <h3 className="text-lg font-medium text-stone-600 mb-1">{title}</h3>
      {description && <p className="text-sm text-stone-400 mb-4">{description}</p>}
      {action}
    </div>
  );
}
