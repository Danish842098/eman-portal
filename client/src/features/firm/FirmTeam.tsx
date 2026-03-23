import React from 'react';
import { Users, Plus, Mail, Phone } from 'lucide-react';
import { useProfiles } from '../../hooks/useQueries';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export function FirmTeam() {
  const { data: profiles, isLoading } = useProfiles();

  if (isLoading) return <LoadingSpinner />;

  const team = (profiles || []).filter((p: any) => p.role !== 'client');
  const clients = (profiles || []).filter((p: any) => p.role === 'client');

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Team</h1>
          <p className="text-sm text-stone-500 mt-1">Manage team members and contacts</p>
        </div>
        <button className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-navy-50 text-navy-700 rounded-full text-sm font-medium">
          <Users className="w-3.5 h-3.5" />
          All <span className="bg-navy-100 px-1.5 py-0.5 rounded-full text-xs">{(profiles || []).length}</span>
        </span>
        <span className="px-3 py-1.5 text-sm text-stone-500 cursor-pointer hover:text-stone-700">
          Team <span className="text-xs text-stone-400">{team.length}</span>
        </span>
        <span className="px-3 py-1.5 text-sm text-stone-500 cursor-pointer hover:text-stone-700">
          Clients <span className="text-xs text-stone-400">{clients.length}</span>
        </span>
      </div>

      <div className="card !p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-stone-50">
              <th className="text-left px-4 py-3 font-medium text-stone-500">Name</th>
              <th className="text-left px-4 py-3 font-medium text-stone-500">Role</th>
              <th className="text-left px-4 py-3 font-medium text-stone-500">Email</th>
              <th className="text-left px-4 py-3 font-medium text-stone-500">Phone</th>
            </tr>
          </thead>
          <tbody>
            {(profiles || []).map((p: any) => (
              <tr key={p.id} className="border-b border-stone-100 hover:bg-stone-50 table-row-stripe">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium ${
                      p.role === 'client' ? 'bg-teal-500' : 'bg-navy-700'
                    }`}>
                      {p.fullName.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    <span className="font-medium text-gray-900">{p.fullName}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${p.role === 'client' ? 'badge-teal' : p.role === 'attorney' ? 'badge-navy' : 'badge-blue'}`}>
                    {p.role.charAt(0).toUpperCase() + p.role.slice(1)}
                  </span>
                </td>
                <td className="px-4 py-3 text-stone-500">{p.email}</td>
                <td className="px-4 py-3 text-stone-500">{p.phone || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
