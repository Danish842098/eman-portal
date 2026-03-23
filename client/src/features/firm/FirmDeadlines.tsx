import React from 'react';
import { Calendar, Plus, CheckCircle2 } from 'lucide-react';
import { useDeadlines } from '../../hooks/useQueries';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { format, parseISO, isPast } from 'date-fns';

export function FirmDeadlines() {
  const { data: deadlines, isLoading } = useDeadlines();

  if (isLoading) return <LoadingSpinner />;

  const sorted = [...(deadlines || [])].sort(
    (a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );
  const upcoming = sorted.filter((d: any) => !d.completed);
  const completed = sorted.filter((d: any) => d.completed);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Deadlines</h1>
          <p className="text-sm text-stone-500 mt-1">
            {upcoming.length} upcoming · {completed.length} completed
          </p>
        </div>
        <button className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Deadline
        </button>
      </div>

      {upcoming.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-12 h-12 mx-auto" />}
          title="No upcoming deadlines"
          description="Create your first deadline to start tracking."
        />
      ) : (
        <div className="space-y-2">
          {upcoming.map((dl: any) => {
            const overdue = isPast(parseISO(dl.dueDate));
            return (
              <div
                key={dl.id}
                className={`card !py-3 flex items-center gap-4 ${overdue ? '!border-red-200 !bg-red-50' : ''}`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${
                  overdue ? 'bg-red-100 text-red-600' : 'bg-navy-50 text-navy-700'
                }`}>
                  {format(parseISO(dl.dueDate), 'd')}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{dl.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <StatusBadge status={dl.type} />
                    {overdue && <span className="text-xs text-red-600 font-medium">Overdue</span>}
                  </div>
                </div>
                <span className={`text-sm font-medium ${overdue ? 'text-red-600' : 'text-stone-500'}`}>
                  {format(parseISO(dl.dueDate), 'MMM d, yyyy')}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {completed.length > 0 && (
        <div className="mt-8">
          <h3 className="text-sm font-medium text-stone-400 mb-3 uppercase tracking-wide">Completed</h3>
          <div className="space-y-2">
            {completed.map((dl: any) => (
              <div key={dl.id} className="card !py-3 flex items-center gap-4 opacity-60">
                <CheckCircle2 className="w-5 h-5 text-teal-500" />
                <div className="flex-1">
                  <p className="text-sm text-stone-500 line-through">{dl.title}</p>
                </div>
                <span className="text-xs text-stone-400">
                  {format(parseISO(dl.dueDate), 'MMM d, yyyy')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
