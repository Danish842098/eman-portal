import React from 'react';
import {
  FileText,
  CheckCircle2,
  MessageSquare,
  ArrowRightLeft,
  Star,
  Clock,
} from 'lucide-react';
import { useCases, useTimeline } from '../../hooks/useQueries';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { format } from 'date-fns';

const EVENT_ICONS: Record<string, React.ReactNode> = {
  status_change: <ArrowRightLeft className="w-4 h-4" />,
  document_uploaded: <FileText className="w-4 h-4" />,
  task_completed: <CheckCircle2 className="w-4 h-4" />,
  message_sent: <MessageSquare className="w-4 h-4" />,
  custom: <Star className="w-4 h-4" />,
};

const EVENT_COLORS: Record<string, string> = {
  status_change: 'bg-blue-100 text-blue-600',
  document_uploaded: 'bg-amber-100 text-amber-600',
  task_completed: 'bg-emerald-100 text-emerald-600',
  message_sent: 'bg-navy-100 text-navy-600',
  custom: 'bg-purple-100 text-purple-600',
};

export function PortalTimeline() {
  const { data: cases } = useCases();
  const myCase = cases?.[0];
  const { data: events, isLoading } = useTimeline(myCase?.id);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="font-serif text-2xl text-gray-900 mb-1">Case Timeline</h1>
      <p className="text-sm text-stone-500 mb-6">A chronological record of your case activity</p>

      {!events || events.length === 0 ? (
        <EmptyState
          icon={<Clock className="w-12 h-12 mx-auto" />}
          title="No timeline events yet"
          description="Events will appear as your case progresses."
        />
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-stone-200" />

          <div className="space-y-0">
            {events.map((event: any, i: number) => (
              <div key={event.id} className="relative flex gap-4 pb-6">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 ${
                    EVENT_COLORS[event.eventType] || 'bg-stone-100 text-stone-500'
                  }`}
                >
                  {EVENT_ICONS[event.eventType] || <Star className="w-4 h-4" />}
                </div>
                <div className="flex-1 pt-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{event.title}</p>
                      {event.description && (
                        <p className="text-xs text-stone-400 mt-0.5">{event.description}</p>
                      )}
                      {event.authorName && (
                        <p className="text-xs text-stone-400 mt-1">by {event.authorName}</p>
                      )}
                    </div>
                    <span className="text-xs text-stone-400 whitespace-nowrap shrink-0">
                      {format(new Date(event.createdAt), 'MMM d, h:mm a')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
