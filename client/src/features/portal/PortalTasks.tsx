import React from 'react';
import {
  CheckCircle2,
  Circle,
  AlertTriangle,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { useCases, useTasks, useWorkstreams, useUpdateTask } from '../../hooks/useQueries';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { format, isPast, parseISO } from 'date-fns';

export function PortalTasks() {
  const { data: cases } = useCases();
  const myCase = cases?.[0];
  const { data: tasks, isLoading } = useTasks(myCase?.id);
  const { data: workstreams } = useWorkstreams(myCase?.id);
  const updateTask = useUpdateTask();

  if (isLoading) return <LoadingSpinner />;

  const clientTasks = (tasks || []).filter(
    (t: any) => t.requiresClientAction || t.assignedTo === myCase?.clientId
  );

  const wsMap = new Map((workstreams || []).map((ws: any) => [ws.id, ws]));

  // Group by workstream
  const grouped = new Map<string, any[]>();
  for (const task of clientTasks) {
    const wsKey = task.workstreamId || 'unassigned';
    if (!grouped.has(wsKey)) grouped.set(wsKey, []);
    grouped.get(wsKey)!.push(task);
  }

  const handleComplete = (taskId: string) => {
    updateTask.mutate({ id: taskId, data: { status: 'complete' } });
  };

  if (clientTasks.length === 0) {
    return (
      <div>
        <h1 className="font-serif text-2xl text-gray-900 mb-6">Your Tasks</h1>
        <EmptyState
          title="No tasks assigned to you"
          description="Your attorney will assign tasks as your case progresses."
        />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Your Tasks</h1>
          <p className="text-sm text-stone-500 mt-1">
            {clientTasks.filter((t: any) => t.status !== 'complete').length} pending
            {' · '}
            {clientTasks.filter((t: any) => t.status === 'complete').length} completed
          </p>
        </div>
      </div>

      {/* Quick filter chips */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { label: 'All', count: clientTasks.length },
          { label: 'Action Required', count: clientTasks.filter((t: any) => t.status === 'awaiting_client').length },
          {
            label: 'Overdue',
            count: clientTasks.filter((t: any) => t.dueDate && isPast(parseISO(t.dueDate)) && t.status !== 'complete').length,
          },
          { label: 'Completed', count: clientTasks.filter((t: any) => t.status === 'complete').length },
        ].map((chip) => (
          <span
            key={chip.label}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-stone-200 text-stone-600 cursor-pointer hover:border-teal-300 hover:text-teal-700 transition-all"
          >
            {chip.label}
            <span className="bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded-full text-[10px]">
              {chip.count}
            </span>
          </span>
        ))}
      </div>

      {/* Grouped by workstream */}
      <div className="space-y-6">
        {Array.from(grouped.entries()).map(([wsId, wsTasks]) => {
          const ws = wsMap.get(wsId);
          return (
            <div key={wsId} className="card">
              <div className="flex items-center gap-2 mb-4">
                <StatusBadge status={ws?.type || 'other'} />
                <StatusBadge status={ws?.status || 'not_started'} />
              </div>
              <div className="space-y-2">
                {wsTasks.map((task: any) => {
                  const isOverdue =
                    task.dueDate && isPast(parseISO(task.dueDate)) && task.status !== 'complete';
                  const isComplete = task.status === 'complete';

                  return (
                    <div
                      key={task.id}
                      className={`flex items-start gap-3 px-4 py-3 rounded-lg border transition-all ${
                        isOverdue
                          ? 'border-red-200 bg-red-50'
                          : task.status === 'awaiting_client'
                          ? 'border-teal-200 bg-teal-50/50'
                          : isComplete
                          ? 'border-stone-100 bg-stone-50'
                          : 'border-stone-100 bg-white'
                      }`}
                    >
                      <button
                        onClick={() => !isComplete && handleComplete(task.id)}
                        className={`mt-0.5 shrink-0 ${isComplete ? 'text-teal-500' : 'text-stone-300 hover:text-teal-500'}`}
                        disabled={isComplete}
                      >
                        {isComplete ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${isComplete ? 'line-through text-stone-400' : 'text-gray-900'}`}>
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-stone-400 mt-0.5 line-clamp-2">{task.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2">
                          {task.dueDate && (
                            <span className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-600 font-medium' : 'text-stone-400'}`}>
                              {isOverdue && <AlertTriangle className="w-3 h-3" />}
                              <Calendar className="w-3 h-3" />
                              {format(parseISO(task.dueDate), 'MMM d')}
                              {isOverdue && ' · Overdue'}
                            </span>
                          )}
                          <StatusBadge status={task.priority} />
                        </div>
                      </div>
                      {task.status === 'awaiting_client' && !isComplete && (
                        <span className="badge badge-teal shrink-0 self-center">
                          Action Required
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
