import React from 'react';

const STATUS_STYLES: Record<string, string> = {
  // Case statuses
  discovery: 'badge-gray',
  engagement: 'badge-blue',
  workstreams: 'badge-amber',
  review: 'badge-amber',
  interview_prep: 'badge-teal',
  approved: 'badge-green',
  denied: 'badge-red',
  on_hold: 'badge-gray',
  // Task statuses
  pending: 'badge-gray',
  in_progress: 'badge-blue',
  awaiting_client: 'badge-amber',
  awaiting_attorney: 'badge-amber',
  complete: 'badge-green',
  blocked: 'badge-red',
  // Document statuses
  uploaded: 'badge-gray',
  under_review: 'badge-amber',
  accepted: 'badge-green',
  revision_requested: 'badge-red',
  rejected: 'badge-red',
  // Workstream statuses
  not_started: 'badge-gray',
  review_needed: 'badge-amber',
  // Priority
  low: 'badge-gray',
  normal: 'badge-blue',
  high: 'badge-amber',
  urgent: 'badge-red',
  // Deadline types
  internal: 'badge-blue',
  consulate: 'badge-navy',
  filing: 'badge-teal',
  client_action: 'badge-amber',
};

const LABELS: Record<string, string> = {
  discovery: 'Discovery',
  engagement: 'Engagement',
  workstreams: 'Workstreams',
  review: 'Review',
  interview_prep: 'Interview Prep',
  approved: 'Approved',
  denied: 'Denied',
  on_hold: 'On Hold',
  pending: 'Pending',
  in_progress: 'In Progress',
  awaiting_client: 'Awaiting Client',
  awaiting_attorney: 'Awaiting Attorney',
  complete: 'Complete',
  blocked: 'Blocked',
  uploaded: 'Uploaded',
  under_review: 'Under Review',
  accepted: 'Accepted',
  revision_requested: 'Revision Requested',
  rejected: 'Rejected',
  not_started: 'Not Started',
  review_needed: 'Review Needed',
  low: 'Low',
  normal: 'Normal',
  high: 'High',
  urgent: 'Urgent',
  internal: 'Internal',
  consulate: 'Consulate',
  filing: 'Filing',
  client_action: 'Client Action',
  business_structure: 'Business Structure',
  immigration_filing: 'Immigration Filing',
  tax_compliance: 'Tax & Compliance',
  source_of_funds: 'Source of Funds',
  tax_return: 'Tax Returns',
  passport: 'Passport / ID',
  business_plan: 'Business Plan',
  franchise_agreement: 'Franchise Agreement',
  purchase_agreement: 'Purchase Agreement',
  entity_docs: 'Entity Docs',
  escrow_docs: 'Escrow Docs',
  visa_application: 'Visa Application',
  supporting_exhibit: 'Supporting Exhibit',
  other: 'Other',
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] || 'badge-gray';
  const label = LABELS[status] || status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return <span className={`badge ${style} ${className}`}>{label}</span>;
}
