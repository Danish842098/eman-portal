import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  CheckSquare,
  MessageSquare,
  Clock,
  ClipboardList,
  Columns3,
  Info,
  Calendar,
  DollarSign,
  MapPin,
  Building,
  User,
  Send,
  Paperclip,
  Plus,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Star,
  ArrowRightLeft,
} from 'lucide-react';
import {
  useCase,
  useTasks,
  useDocuments,
  useMessages,
  useSendMessage,
  useTimeline,
  useIntake,
  useUpdateTask,
  useUpdateDocument,
  useWorkstreams,
} from '../../hooks/useQueries';
import { useAuthStore } from '../../stores/authStore';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ProgressSteps } from '../../components/ui/ProgressSteps';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { format, parseISO, isPast } from 'date-fns';

const TABS = [
  { key: 'overview', label: 'Overview', icon: Info },
  { key: 'workstreams', label: 'Workstreams', icon: Columns3 },
  { key: 'documents', label: 'Documents', icon: FileText },
  { key: 'tasks', label: 'Tasks', icon: CheckSquare },
  { key: 'messages', label: 'Messages', icon: MessageSquare },
  { key: 'timeline', label: 'Timeline', icon: Clock },
  { key: 'intake', label: 'Intake', icon: ClipboardList },
];

export function FirmCaseDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const { data: caseData, isLoading } = useCase(id!);
  const { data: tasks } = useTasks(id);
  const { data: documents } = useDocuments(id);
  const { data: clientMessages } = useMessages(id, false);
  const { data: internalMessages } = useMessages(id, true);
  const { data: timeline } = useTimeline(id);
  const { data: intakeData } = useIntake(id);
  const { data: workstreams } = useWorkstreams(id);
  const updateTask = useUpdateTask();
  const updateDocument = useUpdateDocument();
  const sendMessage = useSendMessage();
  const [tab, setTab] = useState('overview');
  const [msgBody, setMsgBody] = useState('');
  const [msgInternal, setMsgInternal] = useState(false);

  if (isLoading) return <LoadingSpinner />;
  if (!caseData) return <EmptyState title="Case not found" />;

  const c = caseData;

  const handleSendMsg = () => {
    if (!msgBody.trim()) return;
    sendMessage.mutate(
      { caseId: id, body: msgBody.trim(), isInternal: msgInternal },
      { onSuccess: () => setMsgBody('') }
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link to="/firm/cases" className="btn-ghost !p-2">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-xl text-gray-900">
              {c.businessName || c.caseNumber}
            </h1>
            <span className="font-mono text-xs bg-navy-50 text-navy-700 px-2 py-0.5 rounded">
              {c.caseNumber}
            </span>
            <StatusBadge status={c.status} />
          </div>
          <p className="text-sm text-stone-500 mt-0.5">
            {c.client?.fullName} · {c.investmentType || '—'} · ${((c.investmentAmount || 0) / 1000).toFixed(0)}K
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-stone-200 mb-6 overflow-x-auto">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
              tab === key
                ? 'border-teal-500 text-teal-600'
                : 'border-transparent text-stone-500 hover:text-stone-700 hover:border-stone-300'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-medium text-gray-900 mb-4">Client Information</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Name', c.client?.fullName],
                ['Email', c.client?.email],
                ['Phone', c.client?.phone],
                ['Province', c.province],
                ['Spouse', c.spouseName || '—'],
                ['Spouse EAD', c.spouseEad ? 'Yes' : 'No'],
              ].map(([label, val]) => (
                <div key={label as string}>
                  <p className="text-xs text-stone-400">{label}</p>
                  <p className="text-gray-900 mt-0.5">{val || '—'}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-medium text-gray-900 mb-4">Case Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Investment', c.investmentAmount ? `$${c.investmentAmount.toLocaleString()}` : '—'],
                ['Type', c.investmentType || '—'],
                ['Entity', c.entityType ? `${c.entityType} (${c.entityState})` : '—'],
                ['Consulate', c.consulate],
                ['Target Date', c.targetEntryDate ? format(parseISO(c.targetEntryDate), 'MMM d, yyyy') : '—'],
                ['Source of Funds', (c.sourceOfFunds || []).join(', ') || '—'],
              ].map(([label, val]) => (
                <div key={label as string}>
                  <p className="text-xs text-stone-400">{label}</p>
                  <p className="text-gray-900 mt-0.5">{val}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card lg:col-span-2">
            <h3 className="font-medium text-gray-900 mb-4">Progress</h3>
            <ProgressSteps currentStatus={c.status} />
          </div>

          <div className="card lg:col-span-2">
            <h3 className="font-medium text-gray-900 mb-2">Internal Notes</h3>
            <textarea
              className="input min-h-[80px]"
              placeholder="Add internal notes about this case..."
              defaultValue={c.notes || ''}
            />
          </div>
        </div>
      )}

      {tab === 'workstreams' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {(workstreams || c.workstreams || []).map((ws: any) => {
            const wsTasks = (tasks || []).filter((t: any) => t.workstreamId === ws.id);
            return (
              <div key={ws.id} className="card">
                <div className="flex items-center justify-between mb-3">
                  <StatusBadge status={ws.type} />
                  <StatusBadge status={ws.status} />
                </div>
                <div className="space-y-2">
                  {wsTasks.map((t: any) => (
                    <div key={t.id} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${
                      t.status === 'complete' ? 'bg-stone-50 border-stone-100' : 'bg-white border-stone-200'
                    }`}>
                      {t.status === 'complete' ? (
                        <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-stone-300 shrink-0" />
                      )}
                      <span className={`flex-1 ${t.status === 'complete' ? 'line-through text-stone-400' : 'text-gray-900'}`}>
                        {t.title}
                      </span>
                      <StatusBadge status={t.priority} />
                    </div>
                  ))}
                  {wsTasks.length === 0 && (
                    <p className="text-sm text-stone-400 text-center py-4">No tasks</p>
                  )}
                </div>
                <button className="btn-ghost w-full mt-3 text-xs">
                  <Plus className="w-3 h-3" />
                  Add Task
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'documents' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-stone-500">{documents?.length || 0} documents</p>
            <button className="btn-primary"><Plus className="w-4 h-4" />Upload</button>
          </div>
          <div className="card !p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-stone-50">
                  <th className="text-left px-4 py-2.5 font-medium text-stone-500">File</th>
                  <th className="text-left px-4 py-2.5 font-medium text-stone-500">Category</th>
                  <th className="text-left px-4 py-2.5 font-medium text-stone-500">Status</th>
                  <th className="text-left px-4 py-2.5 font-medium text-stone-500">Date</th>
                  <th className="text-left px-4 py-2.5 font-medium text-stone-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(documents || []).map((doc: any) => (
                  <tr key={doc.id} className="border-b border-stone-100 hover:bg-stone-50 table-row-stripe">
                    <td className="px-4 py-2.5 font-medium text-gray-900">{doc.fileName}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={doc.category} /></td>
                    <td className="px-4 py-2.5"><StatusBadge status={doc.status} /></td>
                    <td className="px-4 py-2.5 text-stone-500">{format(new Date(doc.createdAt), 'MMM d')}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex gap-1">
                        <button className="btn-ghost !p-1 text-xs" onClick={() => updateDocument.mutate({ id: doc.id, data: { status: 'accepted' } })}>Accept</button>
                        <button className="btn-ghost !p-1 text-xs text-amber-600" onClick={() => updateDocument.mutate({ id: doc.id, data: { status: 'revision_requested', reviewNotes: 'Please revise' } })}>Revision</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'tasks' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-2 flex-wrap">
              {['All', 'Pending', 'In Progress', 'Awaiting Client', 'Complete', 'Overdue'].map((chip) => (
                <span key={chip} className="px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-stone-200 text-stone-600 cursor-pointer hover:border-teal-300">
                  {chip}
                </span>
              ))}
            </div>
            <button className="btn-primary"><Plus className="w-4 h-4" />Add Task</button>
          </div>
          <div className="space-y-2">
            {(tasks || []).map((t: any) => {
              const isOverdue = t.dueDate && isPast(parseISO(t.dueDate)) && t.status !== 'complete';
              return (
                <div key={t.id} className={`card !py-3 flex items-center gap-3 ${isOverdue ? '!border-red-200 !bg-red-50' : ''}`}>
                  <button onClick={() => t.status !== 'complete' && updateTask.mutate({ id: t.id, data: { status: 'complete' } })}>
                    {t.status === 'complete' ? <CheckCircle2 className="w-5 h-5 text-teal-500" /> : <Circle className="w-5 h-5 text-stone-300" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${t.status === 'complete' ? 'line-through text-stone-400' : 'text-gray-900'}`}>{t.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <StatusBadge status={t.status} />
                      <StatusBadge status={t.priority} />
                      {t.requiresClientAction && <span className="badge badge-amber">Client Action</span>}
                    </div>
                  </div>
                  {t.dueDate && (
                    <span className={`text-xs ${isOverdue ? 'text-red-600 font-medium' : 'text-stone-400'}`}>
                      {isOverdue && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                      {format(parseISO(t.dueDate), 'MMM d')}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'messages' && (
        <div>
          {/* Sub-tabs for client / internal */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setMsgInternal(false)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!msgInternal ? 'bg-navy-700 text-white' : 'bg-stone-100 text-stone-600'}`}
            >
              Client Thread
            </button>
            <button
              onClick={() => setMsgInternal(true)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${msgInternal ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 text-stone-600'}`}
            >
              Internal Thread
            </button>
          </div>

          <div className="card !p-0 overflow-hidden">
            <div className={`h-[400px] overflow-y-auto p-4 space-y-3 ${msgInternal ? 'bg-amber-50/30' : 'bg-white'}`}>
              {(msgInternal ? internalMessages : clientMessages)?.map((msg: any) => {
                const isMe = msg.senderId === user?.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className="max-w-[70%]">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs text-stone-400">
                          {msg.senderName} · {format(new Date(msg.createdAt), 'MMM d, h:mm a')}
                        </span>
                      </div>
                      <div className={`px-4 py-2.5 rounded-2xl text-sm ${
                        isMe
                          ? msgInternal ? 'bg-amber-600 text-white rounded-br-md' : 'bg-navy-700 text-white rounded-br-md'
                          : msgInternal ? 'bg-amber-100 text-amber-900 rounded-bl-md' : 'bg-stone-100 text-gray-900 rounded-bl-md'
                      }`}>
                        {msg.body}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-stone-200 p-3 flex gap-2">
              <input
                className="input flex-1"
                placeholder={msgInternal ? 'Internal note...' : 'Reply to client...'}
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMsg(); } }}
              />
              <button className={msgInternal ? 'btn-primary !bg-amber-600 hover:!bg-amber-700' : 'btn-teal'} onClick={handleSendMsg}>
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'timeline' && (
        <div className="relative">
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-stone-200" />
          <div className="space-y-0">
            {(timeline || []).map((ev: any) => (
              <div key={ev.id} className="relative flex gap-4 pb-5">
                <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 shrink-0 z-10">
                  {ev.eventType === 'status_change' ? <ArrowRightLeft className="w-4 h-4" /> :
                   ev.eventType === 'document_uploaded' ? <FileText className="w-4 h-4" /> :
                   ev.eventType === 'task_completed' ? <CheckCircle2 className="w-4 h-4" /> :
                   <Star className="w-4 h-4" />}
                </div>
                <div className="flex-1 pt-2">
                  <p className="text-sm font-medium text-gray-900">{ev.title}</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {ev.authorName && `${ev.authorName} · `}
                    {format(new Date(ev.createdAt), 'MMM d, h:mm a')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'intake' && (
        <div>
          {intakeData && intakeData.length > 0 ? (
            <div className="space-y-4">
              {Object.entries((intakeData[0].data || {}) as Record<string, any>).map(([section, fields]: [string, any]) => (
                <div key={section} className="card">
                  <h3 className="font-medium text-gray-900 capitalize mb-3">
                    {section.replace(/([A-Z])/g, ' $1').trim()}
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(fields).map(([key, value]: [string, any]) => (
                      <div key={key}>
                        <p className="text-xs text-stone-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                        <p className="text-sm text-gray-900 mt-0.5">
                          {Array.isArray(value) ? value.join(', ') : typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No intake submitted" description="The client hasn't completed their intake questionnaire yet." />
          )}
        </div>
      )}
    </div>
  );
}
