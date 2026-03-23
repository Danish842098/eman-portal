import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Download,
  Eye,
  Filter,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react';
import { useCases, useDocuments, useUpdateDocument } from '../../hooks/useQueries';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { format } from 'date-fns';

const CATEGORIES = [
  'source_of_funds', 'tax_return', 'passport', 'business_plan',
  'franchise_agreement', 'purchase_agreement', 'entity_docs',
  'escrow_docs', 'visa_application', 'supporting_exhibit', 'other',
];

export function PortalDocuments() {
  const { data: cases } = useCases();
  const myCase = cases?.[0];
  const { data: documents, isLoading } = useDocuments(myCase?.id);
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (isLoading) return <LoadingSpinner />;

  const filtered = (documents || []).filter((doc: any) => {
    if (filterCategory && doc.category !== filterCategory) return false;
    if (filterStatus && doc.status !== filterStatus) return false;
    if (searchTerm && !doc.fileName.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Documents</h1>
          <p className="text-sm text-stone-500 mt-1">{documents?.length || 0} documents</p>
        </div>
        <button className="btn-primary">
          <Upload className="w-4 h-4" />
          Upload Document
        </button>
      </div>

      {/* Upload area */}
      <div className="card mb-6 border-dashed border-2 border-stone-300 bg-stone-50/50 text-center py-8 cursor-pointer hover:border-teal-400 hover:bg-teal-50/30 transition-all">
        <Upload className="w-8 h-8 text-stone-400 mx-auto mb-2" />
        <p className="text-sm font-medium text-stone-600">Drag & drop files here, or click to browse</p>
        <p className="text-xs text-stone-400 mt-1">PDF, JPG, PNG up to 25MB</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search documents..."
            className="input pl-9 w-64"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="input w-auto"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
            </option>
          ))}
        </select>
        <select
          className="input w-auto"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="uploaded">Uploaded</option>
          <option value="under_review">Under Review</option>
          <option value="accepted">Accepted</option>
          <option value="revision_requested">Revision Requested</option>
        </select>
      </div>

      {/* Document list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-12 h-12 mx-auto" />}
          title="No documents found"
          description="Upload your first document or adjust filters"
        />
      ) : (
        <div className="card !p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50">
                <th className="text-left px-4 py-3 font-medium text-stone-500">File Name</th>
                <th className="text-left px-4 py-3 font-medium text-stone-500">Category</th>
                <th className="text-left px-4 py-3 font-medium text-stone-500">Status</th>
                <th className="text-left px-4 py-3 font-medium text-stone-500">Date</th>
                <th className="text-right px-4 py-3 font-medium text-stone-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc: any) => (
                <React.Fragment key={doc.id}>
                  <tr
                    className="border-b border-stone-100 hover:bg-stone-50 transition-colors cursor-pointer table-row-stripe"
                    onClick={() => setExpandedId(expandedId === doc.id ? null : doc.id)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-stone-400 shrink-0" />
                        <span className="font-medium text-gray-900">{doc.fileName}</span>
                        {doc.version > 1 && (
                          <span className="badge badge-blue text-[10px]">v{doc.version}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={doc.category} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={doc.status} />
                    </td>
                    <td className="px-4 py-3 text-stone-500">
                      {format(new Date(doc.createdAt), 'MMM d, yyyy')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="btn-ghost !p-1.5" title="Preview">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="btn-ghost !p-1.5" title="Download">
                          <Download className="w-4 h-4" />
                        </button>
                        {expandedId === doc.id ? (
                          <ChevronUp className="w-4 h-4 text-stone-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-stone-400" />
                        )}
                      </div>
                    </td>
                  </tr>
                  {expandedId === doc.id && doc.status === 'revision_requested' && doc.reviewNotes && (
                    <tr>
                      <td colSpan={5} className="px-4 py-3 bg-red-50 border-b border-red-100">
                        <div className="flex items-start gap-2">
                          <div className="w-1 h-full bg-danger rounded-full shrink-0 self-stretch" />
                          <div>
                            <p className="text-xs font-medium text-red-700 mb-1">Revision Notes</p>
                            <p className="text-sm text-red-600">{doc.reviewNotes}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
