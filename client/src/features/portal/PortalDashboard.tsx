import React from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  MapPin,
  Calendar,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FileText,
  MessageSquare,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useCases, useTasks, useDocuments, useMessages } from '../../hooks/useQueries';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ProgressSteps } from '../../components/ui/ProgressSteps';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { differenceInDays, format } from 'date-fns';

export function PortalDashboard() {
  const { user } = useAuthStore();
  const { data: cases, isLoading: casesLoading } = useCases();
  const myCase = cases?.[0]; // Client has one case
  const { data: allTasks } = useTasks(myCase?.id);
  const { data: docs } = useDocuments(myCase?.id);
  const { data: msgs } = useMessages(myCase?.id, false);

  if (casesLoading) return <LoadingSpinner />;
  if (!myCase) {
    return (
      <div className="text-center py-20">
        <h2 className="font-serif text-2xl text-gray-900 mb-2">Welcome to EMAN & Associates</h2>
        <p className="text-stone-500">Your case has not been set up yet. Please contact your attorney.</p>
      </div>
    );
  }

  const daysToTarget = myCase.targetEntryDate
    ? differenceInDays(new Date(myCase.targetEntryDate), new Date())
    : null;
  const clientActions = allTasks?.filter(
    (t: any) => t.requiresClientAction && t.status === 'awaiting_client'
  ) || [];
  const recentDocs = docs?.slice(0, 3) || [];
  const recentMsgs = msgs?.slice(-2) || [];

  return (
    <div>
      {/* Header */}
      <div className="card mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-serif text-2xl text-gray-900 mb-1">
              Welcome back, {user?.fullName?.split(' ')[0]}
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <span className="font-mono text-sm bg-navy-50 text-navy-700 px-2.5 py-1 rounded-md">
                {myCase.caseNumber}
              </span>
              <StatusBadge status={myCase.status} />
            </div>
          </div>
          {daysToTarget !== null && daysToTarget > 0 && (
            <div className="text-right">
              <p className="text-3xl font-semibold text-teal-600">{daysToTarget}</p>
              <p className="text-xs text-stone-400">days to target move date</p>
            </div>
          )}
        </div>
      </div>

      {/* Progress tracker */}
      <div className="card mb-6">
        <h3 className="text-sm font-medium text-stone-500 mb-4 uppercase tracking-wide">Case Progress</h3>
        <ProgressSteps currentStatus={myCase.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left column — 3/5 */}
        <div className="lg:col-span-3 space-y-6">
          {/* Key stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { icon: DollarSign, label: 'Investment', value: myCase.investmentAmount ? `$${(myCase.investmentAmount / 1000).toFixed(0)}K` : '—' },
              { icon: MapPin, label: 'Consulate', value: myCase.consulate || '—' },
              { icon: Clock, label: 'Days Active', value: differenceInDays(new Date(), new Date(myCase.createdAt)) },
              { icon: Calendar, label: 'Target Date', value: myCase.targetEntryDate ? format(new Date(myCase.targetEntryDate), 'MMM d, yyyy') : '—' },
            ].map((stat) => (
              <div key={stat.label} className="card !p-4">
                <stat.icon className="w-4 h-4 text-stone-400 mb-1.5" />
                <p className="text-xs text-stone-400">{stat.label}</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Workstream cards */}
          {myCase.workstreams?.map((ws: any) => {
            const wsTasks = allTasks?.filter((t: any) => t.workstreamId === ws.id) || [];
            return (
              <div key={ws.id} className="card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900">
                    <StatusBadge status={ws.type} />
                  </h3>
                  <StatusBadge status={ws.status} />
                </div>
                {wsTasks.length === 0 ? (
                  <p className="text-sm text-stone-400">No tasks yet</p>
                ) : (
                  <div className="space-y-2">
                    {wsTasks.map((task: any) => (
                      <div
                        key={task.id}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg ${
                          task.status === 'complete'
                            ? 'bg-stone-50 text-stone-400'
                            : task.status === 'awaiting_client'
                            ? 'bg-teal-50 border border-teal-200'
                            : 'bg-white border border-stone-100'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            task.status === 'complete' ? 'text-teal-500' : 'text-stone-300'
                          }`}
                        />
                        <span
                          className={`text-sm flex-1 ${
                            task.status === 'complete' ? 'line-through' : ''
                          }`}
                        >
                          {task.title}
                        </span>
                        {task.status === 'awaiting_client' && (
                          <Link
                            to="/portal/tasks"
                            className="text-xs font-medium text-teal-600 hover:text-teal-700 flex items-center gap-1"
                          >
                            Action required <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right column — 2/5 */}
        <div className="lg:col-span-2 space-y-6">
          {/* Action items */}
          {clientActions.length > 0 && (
            <div className="card border-teal-200 bg-teal-50/30">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-teal-600" />
                <h3 className="text-sm font-semibold text-teal-700">Your Action Items</h3>
              </div>
              <div className="space-y-2">
                {clientActions.map((task: any) => (
                  <Link
                    key={task.id}
                    to="/portal/tasks"
                    className="block px-3 py-2 bg-white rounded-lg border border-teal-100 hover:border-teal-300 transition-all"
                  >
                    <p className="text-sm font-medium text-gray-900">{task.title}</p>
                    {task.dueDate && (
                      <p className="text-xs text-stone-400 mt-0.5">
                        Due {format(new Date(task.dueDate), 'MMM d')}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Recent messages */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-stone-400" />
                Recent Messages
              </h3>
              <Link to="/portal/messages" className="text-xs text-teal-600 hover:text-teal-700">
                View all →
              </Link>
            </div>
            {recentMsgs.length === 0 ? (
              <p className="text-sm text-stone-400">No messages yet</p>
            ) : (
              <div className="space-y-3">
                {recentMsgs.map((msg: any) => (
                  <div key={msg.id} className="text-sm">
                    <p className="font-medium text-navy-700">{msg.senderName}</p>
                    <p className="text-stone-500 line-clamp-2">{msg.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent documents */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-stone-400" />
                Recent Documents
              </h3>
              <Link to="/portal/documents" className="text-xs text-teal-600 hover:text-teal-700">
                View all →
              </Link>
            </div>
            {recentDocs.length === 0 ? (
              <p className="text-sm text-stone-400">No documents yet</p>
            ) : (
              <div className="space-y-2">
                {recentDocs.map((doc: any) => (
                  <div key={doc.id} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-stone-400 shrink-0" />
                      <span className="text-sm truncate">{doc.fileName}</span>
                    </div>
                    <StatusBadge status={doc.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
