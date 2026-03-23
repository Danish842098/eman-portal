import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  date,
  timestamp,
  jsonb,
} from 'drizzle-orm/pg-core';

// ─── Profiles ────────────────────────────────────────────────
export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  role: text('role', {
    enum: ['client', 'attorney', 'paralegal', 'admin'],
  }).notNull(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull().unique(),
  avatarUrl: text('avatar_url'),
  phone: text('phone'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─── Cases ───────────────────────────────────────────────────
export const cases = pgTable('cases', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseNumber: text('case_number').unique().notNull(),
  clientId: uuid('client_id')
    .references(() => profiles.id)
    .notNull(),
  attorneyId: uuid('attorney_id').references(() => profiles.id),
  status: text('status', {
    enum: [
      'discovery',
      'engagement',
      'workstreams',
      'review',
      'interview_prep',
      'approved',
      'denied',
      'on_hold',
    ],
  })
    .default('discovery')
    .notNull(),
  investmentAmount: integer('investment_amount'),
  investmentType: text('investment_type', {
    enum: ['franchise', 'acquisition', 'expansion'],
  }),
  businessName: text('business_name'),
  entityType: text('entity_type', { enum: ['LLC', 'C-Corp'] }),
  entityState: text('entity_state'),
  consulate: text('consulate').default('Toronto'),
  targetEntryDate: date('target_entry_date'),
  province: text('province'),
  sourceOfFunds: text('source_of_funds').array(),
  spouseName: text('spouse_name'),
  spouseEad: boolean('spouse_ead').default(false),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─── Workstreams ─────────────────────────────────────────────
export const workstreams = pgTable('workstreams', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id')
    .references(() => cases.id, { onDelete: 'cascade' })
    .notNull(),
  type: text('type', {
    enum: ['business_structure', 'immigration_filing', 'tax_compliance'],
  }).notNull(),
  status: text('status', {
    enum: ['not_started', 'in_progress', 'review_needed', 'complete'],
  })
    .default('not_started')
    .notNull(),
  assignedTo: uuid('assigned_to').references(() => profiles.id),
  notes: text('notes'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─── Tasks ───────────────────────────────────────────────────
export const tasks = pgTable('tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id')
    .references(() => cases.id, { onDelete: 'cascade' })
    .notNull(),
  workstreamId: uuid('workstream_id').references(() => workstreams.id),
  title: text('title').notNull(),
  description: text('description'),
  status: text('status', {
    enum: [
      'pending',
      'in_progress',
      'awaiting_client',
      'awaiting_attorney',
      'complete',
      'blocked',
    ],
  })
    .default('pending')
    .notNull(),
  priority: text('priority', {
    enum: ['low', 'normal', 'high', 'urgent'],
  })
    .default('normal')
    .notNull(),
  assignedTo: uuid('assigned_to').references(() => profiles.id),
  dueDate: date('due_date'),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  requiresClientAction: boolean('requires_client_action').default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─── Documents ───────────────────────────────────────────────
export const documents = pgTable('documents', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id')
    .references(() => cases.id, { onDelete: 'cascade' })
    .notNull(),
  workstreamId: uuid('workstream_id').references(() => workstreams.id),
  uploadedBy: uuid('uploaded_by')
    .references(() => profiles.id)
    .notNull(),
  fileName: text('file_name').notNull(),
  filePath: text('file_path').notNull(),
  fileSize: integer('file_size'),
  mimeType: text('mime_type'),
  category: text('category', {
    enum: [
      'source_of_funds',
      'tax_return',
      'passport',
      'business_plan',
      'franchise_agreement',
      'purchase_agreement',
      'entity_docs',
      'escrow_docs',
      'visa_application',
      'supporting_exhibit',
      'other',
    ],
  }).notNull(),
  status: text('status', {
    enum: ['uploaded', 'under_review', 'accepted', 'revision_requested', 'rejected'],
  })
    .default('uploaded')
    .notNull(),
  reviewNotes: text('review_notes'),
  reviewedBy: uuid('reviewed_by').references(() => profiles.id),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  version: integer('version').default(1),
  isClientVisible: boolean('is_client_visible').default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─── Messages ────────────────────────────────────────────────
export const messages = pgTable('messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id')
    .references(() => cases.id, { onDelete: 'cascade' })
    .notNull(),
  senderId: uuid('sender_id')
    .references(() => profiles.id)
    .notNull(),
  body: text('body').notNull(),
  isInternal: boolean('is_internal').default(false),
  parentId: uuid('parent_id'),
  readBy: text('read_by').array(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─── Timeline Events ────────────────────────────────────────
export const timelineEvents = pgTable('timeline_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id')
    .references(() => cases.id, { onDelete: 'cascade' })
    .notNull(),
  eventType: text('event_type', {
    enum: [
      'status_change',
      'document_uploaded',
      'task_completed',
      'message_sent',
      'custom',
    ],
  }).notNull(),
  title: text('title').notNull(),
  description: text('description'),
  createdBy: uuid('created_by').references(() => profiles.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─── Intake Submissions ─────────────────────────────────────
export const intakeSubmissions = pgTable('intake_submissions', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id').references(() => cases.id),
  submittedBy: uuid('submitted_by').references(() => profiles.id),
  data: jsonb('data').notNull(),
  submittedAt: timestamp('submitted_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─── Deadlines ───────────────────────────────────────────────
export const deadlines = pgTable('deadlines', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id')
    .references(() => cases.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  dueDate: date('due_date').notNull(),
  type: text('type', {
    enum: ['internal', 'consulate', 'filing', 'client_action'],
  }).notNull(),
  completed: boolean('completed').default(false),
  createdBy: uuid('created_by').references(() => profiles.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
