// Shared types between client and server

export type UserRole = 'client' | 'attorney' | 'paralegal' | 'admin';

export type CaseStatus =
  | 'discovery'
  | 'engagement'
  | 'workstreams'
  | 'review'
  | 'interview_prep'
  | 'approved'
  | 'denied'
  | 'on_hold';

export type WorkstreamType = 'business_structure' | 'immigration_filing' | 'tax_compliance';

export type WorkstreamStatus = 'not_started' | 'in_progress' | 'review_needed' | 'complete';

export type TaskStatus =
  | 'pending'
  | 'in_progress'
  | 'awaiting_client'
  | 'awaiting_attorney'
  | 'complete'
  | 'blocked';

export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';

export type DocumentCategory =
  | 'source_of_funds'
  | 'tax_return'
  | 'passport'
  | 'business_plan'
  | 'franchise_agreement'
  | 'purchase_agreement'
  | 'entity_docs'
  | 'escrow_docs'
  | 'visa_application'
  | 'supporting_exhibit'
  | 'other';

export type DocumentStatus =
  | 'uploaded'
  | 'under_review'
  | 'accepted'
  | 'revision_requested'
  | 'rejected';

export type InvestmentType = 'franchise' | 'acquisition' | 'expansion';
export type EntityType = 'LLC' | 'C-Corp';
export type SourceOfFunds =
  | 'home_equity'
  | 'rrsp'
  | 'business_proceeds'
  | 'savings'
  | 'gift'
  | 'inheritance'
  | 'loan';

export type DeadlineType = 'internal' | 'consulate' | 'filing' | 'client_action';

export type TimelineEventType =
  | 'status_change'
  | 'document_uploaded'
  | 'task_completed'
  | 'message_sent'
  | 'custom';

export const CASE_STATUS_LABELS: Record<CaseStatus, string> = {
  discovery: 'Discovery',
  engagement: 'Engagement',
  workstreams: 'Workstreams',
  review: 'Review',
  interview_prep: 'Interview Prep',
  approved: 'Approved',
  denied: 'Denied',
  on_hold: 'On Hold',
};

export const CASE_PIPELINE_STAGES: CaseStatus[] = [
  'discovery',
  'engagement',
  'workstreams',
  'review',
  'interview_prep',
  'approved',
];

export const WORKSTREAM_LABELS: Record<WorkstreamType, string> = {
  business_structure: 'Business Structure',
  immigration_filing: 'Immigration Filing',
  tax_compliance: 'Tax & Compliance',
};

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  source_of_funds: 'Source of Funds',
  tax_return: 'Tax Returns',
  passport: 'Passport / ID',
  business_plan: 'Business Plan',
  franchise_agreement: 'Franchise Agreement',
  purchase_agreement: 'Purchase Agreement',
  entity_docs: 'Entity Documents',
  escrow_docs: 'Escrow Documents',
  visa_application: 'Visa Application',
  supporting_exhibit: 'Supporting Exhibit',
  other: 'Other',
};

// API response envelope
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
}
