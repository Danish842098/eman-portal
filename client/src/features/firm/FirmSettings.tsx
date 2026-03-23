import React from 'react';
import {
  Settings,
  Users,
  Mail,
  FileText,
  Bell,
  Building,
} from 'lucide-react';

const SECTIONS = [
  { icon: Users, label: 'Team Management', desc: 'Invite members, assign roles' },
  { icon: Mail, label: 'Email Templates', desc: 'Edit notification templates' },
  { icon: Bell, label: 'Notification Rules', desc: 'Configure alert triggers' },
  { icon: FileText, label: 'Task Templates', desc: 'Pre-built task sets per case type' },
  { icon: Building, label: 'Firm Profile', desc: 'Name, logo, bar number' },
];

export function FirmSettings() {
  return (
    <div>
      <h1 className="font-serif text-2xl text-gray-900 mb-1">Settings</h1>
      <p className="text-sm text-stone-500 mb-6">Manage firm configuration</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SECTIONS.map(({ icon: Icon, label, desc }) => (
          <div
            key={label}
            className="card hover:border-teal-300 hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="p-2.5 bg-navy-50 rounded-lg text-navy-700 w-fit mb-3 group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="font-medium text-gray-900 mb-1">{label}</h3>
            <p className="text-xs text-stone-400">{desc}</p>
          </div>
        ))}
      </div>

      {/* Firm profile section */}
      <div className="card mt-8">
        <h3 className="font-medium text-gray-900 mb-4">Firm Profile</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Firm Name</label>
            <input className="input" defaultValue="EMAN & Associates P.C." />
          </div>
          <div>
            <label className="label">Bar Number</label>
            <input className="input" placeholder="Enter bar number" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address</label>
            <input className="input" placeholder="Enter firm address" />
          </div>
        </div>
        <div className="mt-4">
          <button className="btn-primary">Save Changes</button>
        </div>
      </div>
    </div>
  );
}
