import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  Plus,
  Briefcase,
  LayoutList,
  LayoutGrid,
  Download,
} from 'lucide-react';
import { useCases } from '../../hooks/useQueries';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { format, parseISO } from 'date-fns';

export function FirmCases() {
  const { data: cases, isLoading } = useCases();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  if (isLoading) return <LoadingSpinner />;

  const filtered = (cases || []).filter((c: any) => {
    if (statusFilter && c.status !== statusFilter) return false;
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      return (
        c.caseNumber?.toLowerCase().includes(s) ||
        c.businessName?.toLowerCase().includes(s)
      );
    }
    return true;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Cases</h1>
          <p className="text-sm text-stone-500 mt-1">Manage all your cases</p>
        </div>
        <button className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Case
        </button>
      </div>

      {/* Filter bar — inspired by LegalBridge */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-navy-50 text-navy-700 rounded-full text-sm font-medium">
          <Briefcase className="w-3.5 h-3.5" />
          Active
          <span className="bg-navy-100 px-1.5 py-0.5 rounded-full text-xs">{filtered.length}</span>
        </div>

        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            className="input pl-9"
            placeholder="Search cases..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          className="input w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {['discovery', 'engagement', 'workstreams', 'review', 'interview_prep', 'approved', 'denied', 'on_hold'].map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1 border border-stone-200 rounded-lg p-0.5">
          <button className="p-1.5 rounded bg-white shadow-sm"><LayoutList className="w-4 h-4 text-navy-700" /></button>
          <button className="p-1.5 rounded hover:bg-stone-50"><LayoutGrid className="w-4 h-4 text-stone-400" /></button>
        </div>

        <button className="btn-ghost">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Cases table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No cases found"
          description="Create your first case or adjust filters."
          action={
            <button className="btn-primary mt-2">
              <Plus className="w-4 h-4" />
              Create Case
            </button>
          }
        />
      ) : (
        <div className="card !p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50">
                <th className="text-left px-4 py-3 font-medium text-stone-500">Beneficiary</th>
                <th className="text-left px-4 py-3 font-medium text-stone-500">Business</th>
                <th className="text-left px-4 py-3 font-medium text-stone-500">Visa Type</th>
                <th className="text-left px-4 py-3 font-medium text-stone-500">Case Lead</th>
                <th className="text-left px-4 py-3 font-medium text-stone-500">Status</th>
                <th className="text-left px-4 py-3 font-medium text-stone-500">Progress</th>
                <th className="text-left px-4 py-3 font-medium text-stone-500">Target</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c: any) => {
                const stages = ['discovery', 'engagement', 'workstreams', 'review', 'interview_prep', 'approved'];
                const idx = stages.indexOf(c.status);
                const pct = idx >= 0 ? Math.round(((idx + 1) / stages.length) * 100) : 0;

                return (
                  <tr key={c.id} className="border-b border-stone-100 hover:bg-stone-50 transition-colors table-row-stripe">
                    <td className="px-4 py-3">
                      <Link to={`/firm/cases/${c.id}`} className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-navy-100 flex items-center justify-center text-navy-700 text-xs font-medium">
                          {c.caseNumber?.slice(-2)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{c.caseNumber}</p>
                          <p className="text-xs text-stone-400">{c.province || '—'}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-900">{c.businessName || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="badge badge-navy">E-2 Investor</span>
                    </td>
                    <td className="px-4 py-3 text-stone-500">—</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="w-24">
                        <div className="w-full bg-stone-200 rounded-full h-1.5">
                          <div
                            className="bg-teal-500 h-1.5 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-stone-400 mt-0.5">{pct}%</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-stone-500 text-xs">
                      {c.targetEntryDate ? format(parseISO(c.targetEntryDate), 'MMM d, yyyy') : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="px-4 py-2.5 text-xs text-stone-400 border-t border-stone-100">
            1 to {filtered.length} of {filtered.length} · Page 1 of 1
          </div>
        </div>
      )}
    </div>
  );
}
