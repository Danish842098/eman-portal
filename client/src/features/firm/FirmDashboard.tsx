import React from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  AlertTriangle,
  Clock,
  Users,
  Calendar,
  FileText,
  CheckCircle2,
  MessageSquare,
  ArrowRightLeft,
  Star,
  MapPin,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useCases, useTasks, useRecentTimeline, useDeadlines } from '../../hooks/useQueries';
import { MetricCard } from '../../components/ui/MetricCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { format, isPast, parseISO, differenceInHours } from 'date-fns';

const EVENT_ICONS: Record<string, React.ReactNode> = {
  status_change: <ArrowRightLeft className="w-3.5 h-3.5" />,
  document_uploaded: <FileText className="w-3.5 h-3.5" />,
  task_completed: <CheckCircle2 className="w-3.5 h-3.5" />,
  message_sent: <MessageSquare className="w-3.5 h-3.5" />,
  custom: <Star className="w-3.5 h-3.5" />,
};

export function FirmDashboard() {
  const { user } = useAuthStore();
  const { data: cases, isLoading } = useCases();
  const { data: allTasks } = useTasks(cases?.[0]?.id); // We'll compute metrics from cases
  const { data: timeline } = useRecentTimeline();
  const { data: deadlines } = useDeadlines();

  if (isLoading) return <LoadingSpinner />;

  const allCases = cases || [];
  const activeCases = allCases.filter((c: any) => !['approved', 'denied', 'on_hold'].includes(c.status));
  const inWorkstreams = allCases.filter((c: any) => c.status === 'workstreams');
  const interviewPrep = allCases.filter((c: any) => c.status === 'interview_prep');

  const upcomingDeadlines = (deadlines || [])
    .filter((d: any) => !d.completed)
    .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">
            Welcome back, {user?.fullName?.split(' ')[0]}
          </h1>
          <p className="text-sm text-stone-500">Here's your overview for today</p>
        </div>
        <Link to="/firm/cases" className="btn-primary">
          <Briefcase className="w-4 h-4" />
          View All Cases
        </Link>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <MetricCard
          label="Active Cases"
          value={activeCases.length}
          icon={<Briefcase className="w-5 h-5" />}
        />
        <MetricCard
          label="In Workstreams"
          value={inWorkstreams.length}
          icon={<Clock className="w-5 h-5" />}
        />
        <MetricCard
          label="Awaiting Client"
          value={0}
          icon={<Users className="w-5 h-5" />}
          trend="Action items pending"
        />
        <MetricCard
          label="Overdue Tasks"
          value={0}
          icon={<AlertTriangle className="w-5 h-5" />}
        />
        <MetricCard
          label="Interview Prep"
          value={interviewPrep.length}
          icon={<MapPin className="w-5 h-5" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Cases table — 3/5 */}
        <div className="lg:col-span-3">
          <div className="card !p-0 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200">
              <h3 className="font-medium text-gray-900">All Cases</h3>
              <Link to="/firm/cases" className="text-xs text-teal-600 hover:text-teal-700">
                View all →
              </Link>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50">
                  <th className="text-left px-4 py-2.5 font-medium text-stone-500">Case #</th>
                  <th className="text-left px-4 py-2.5 font-medium text-stone-500">Client</th>
                  <th className="text-left px-4 py-2.5 font-medium text-stone-500">Status</th>
                  <th className="text-left px-4 py-2.5 font-medium text-stone-500">Target</th>
                </tr>
              </thead>
              <tbody>
                {allCases.map((c: any) => (
                  <tr key={c.id} className="border-b border-stone-100 hover:bg-stone-50 transition-colors table-row-stripe">
                    <td className="px-4 py-2.5">
                      <Link to={`/firm/cases/${c.id}`} className="font-mono text-xs text-teal-600 hover:text-teal-700">
                        {c.caseNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-gray-900">{c.businessName || '—'}</td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-2.5 text-stone-500">
                      {c.targetEntryDate ? format(parseISO(c.targetEntryDate), 'MMM d, yyyy') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right sidebar — 2/5 */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upcoming deadlines */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-stone-400" />
                Upcoming Deadlines
              </h3>
              <Link to="/firm/deadlines" className="text-xs text-teal-600">View all →</Link>
            </div>
            {upcomingDeadlines.length === 0 ? (
              <p className="text-sm text-stone-400">No upcoming deadlines</p>
            ) : (
              <div className="space-y-2">
                {upcomingDeadlines.map((dl: any) => {
                  const isOverdue = isPast(parseISO(dl.dueDate));
                  return (
                    <div
                      key={dl.id}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg ${
                        isOverdue ? 'bg-red-50 border border-red-100' : 'bg-stone-50'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">{dl.title}</p>
                        <StatusBadge status={dl.type} />
                      </div>
                      <div className="text-right">
                        <p className={`text-xs font-medium ${isOverdue ? 'text-red-600' : 'text-stone-500'}`}>
                          {format(parseISO(dl.dueDate), 'MMM d')}
                        </p>
                        {isOverdue && (
                          <span className="text-[10px] text-red-500 font-medium">Overdue</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent activity */}
          <div className="card">
            <h3 className="font-medium text-gray-900 mb-3">Recent Activity</h3>
            {!timeline || timeline.length === 0 ? (
              <p className="text-sm text-stone-400">No recent activity</p>
            ) : (
              <div className="space-y-3">
                {timeline.slice(0, 10).map((ev: any) => (
                  <div key={ev.id} className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 shrink-0 mt-0.5">
                      {EVENT_ICONS[ev.eventType] || <Star className="w-3 h-3" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 line-clamp-1">{ev.title}</p>
                      <p className="text-[11px] text-stone-400">
                        {ev.authorName && `${ev.authorName} · `}
                        {format(new Date(ev.createdAt), 'MMM d, h:mm a')}
                      </p>
                    </div>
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
