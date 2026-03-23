import 'dotenv/config';
import { db } from './index';
import {
  profiles,
  cases,
  workstreams,
  tasks,
  documents,
  messages,
  timelineEvents,
  intakeSubmissions,
  deadlines,
} from './schema';

async function seed() {
  console.log('Seeding database...');

  // Clear existing data
  await db.delete(timelineEvents);
  await db.delete(messages);
  await db.delete(documents);
  await db.delete(tasks);
  await db.delete(deadlines);
  await db.delete(intakeSubmissions);
  await db.delete(workstreams);
  await db.delete(cases);
  await db.delete(profiles);

  // ─── Profiles ──────────────────────────────────────────────
  const [attorney] = await db
    .insert(profiles)
    .values({
      fullName: 'Sarah Mitchell',
      email: 'attorney@emanlegal.com',
      role: 'attorney',
      phone: '+1 (416) 555-0100',
    })
    .returning();

  const [paralegal] = await db
    .insert(profiles)
    .values({
      fullName: 'James Park',
      email: 'paralegal@emanlegal.com',
      role: 'paralegal',
      phone: '+1 (416) 555-0101',
    })
    .returning();

  const [client1] = await db
    .insert(profiles)
    .values({
      fullName: 'David Chen',
      email: 'david.chen@example.com',
      role: 'client',
      phone: '+1 (604) 555-0200',
    })
    .returning();

  const [client2] = await db
    .insert(profiles)
    .values({
      fullName: 'Maria Santos',
      email: 'maria.santos@example.com',
      role: 'client',
      phone: '+1 (416) 555-0201',
    })
    .returning();

  const [client3] = await db
    .insert(profiles)
    .values({
      fullName: 'Raj Patel',
      email: 'raj.patel@example.com',
      role: 'client',
      phone: '+1 (403) 555-0202',
    })
    .returning();

  // ─── Case 1: David Chen (workstreams stage) ────────────────
  const [case1] = await db
    .insert(cases)
    .values({
      caseNumber: 'E2-2025-0847',
      clientId: client1.id,
      attorneyId: attorney.id,
      status: 'workstreams',
      investmentAmount: 185000,
      investmentType: 'franchise',
      businessName: 'HomeTeam Inspection Services — Vancouver',
      entityType: 'LLC',
      entityState: 'Washington',
      consulate: 'Toronto',
      targetEntryDate: '2026-07-15',
      province: 'British Columbia',
      sourceOfFunds: ['home_equity', 'savings', 'rrsp'],
      spouseName: 'Linda Chen',
      spouseEad: true,
    })
    .returning();

  // Workstreams for case 1
  const [ws1Bus] = await db
    .insert(workstreams)
    .values({
      caseId: case1.id,
      type: 'business_structure',
      status: 'in_progress',
      assignedTo: paralegal.id,
    })
    .returning();

  const [ws1Imm] = await db
    .insert(workstreams)
    .values({
      caseId: case1.id,
      type: 'immigration_filing',
      status: 'in_progress',
      assignedTo: attorney.id,
    })
    .returning();

  const [ws1Tax] = await db
    .insert(workstreams)
    .values({
      caseId: case1.id,
      type: 'tax_compliance',
      status: 'not_started',
      assignedTo: paralegal.id,
    })
    .returning();

  // Tasks for case 1
  await db.insert(tasks).values([
    {
      caseId: case1.id,
      workstreamId: ws1Bus.id,
      title: 'Form LLC in Washington State',
      description: 'File Articles of Organization with WA Secretary of State',
      status: 'complete',
      priority: 'high',
      assignedTo: paralegal.id,
      dueDate: '2026-02-15',
      completedAt: new Date('2026-02-10'),
    },
    {
      caseId: case1.id,
      workstreamId: ws1Bus.id,
      title: 'Obtain EIN from IRS',
      description: 'Apply for Employer Identification Number',
      status: 'complete',
      priority: 'high',
      assignedTo: paralegal.id,
      dueDate: '2026-02-20',
      completedAt: new Date('2026-02-18'),
    },
    {
      caseId: case1.id,
      workstreamId: ws1Bus.id,
      title: 'Open US business bank account',
      description: 'Set up account with Chase or Bank of America. Client needs to provide initial deposit proof.',
      status: 'awaiting_client',
      priority: 'high',
      assignedTo: client1.id,
      dueDate: '2026-04-01',
      requiresClientAction: true,
    },
    {
      caseId: case1.id,
      workstreamId: ws1Imm.id,
      title: 'Draft DS-160 application',
      description: 'Complete the DS-160 nonimmigrant visa application',
      status: 'in_progress',
      priority: 'high',
      assignedTo: attorney.id,
      dueDate: '2026-04-15',
    },
    {
      caseId: case1.id,
      workstreamId: ws1Imm.id,
      title: 'Prepare source of funds documentation',
      description: 'Compile bank statements, RRSP withdrawal records, and home equity evidence',
      status: 'awaiting_client',
      priority: 'urgent',
      assignedTo: client1.id,
      dueDate: '2026-03-25',
      requiresClientAction: true,
    },
    {
      caseId: case1.id,
      workstreamId: ws1Imm.id,
      title: 'Review franchise agreement',
      description: 'Legal review of HomeTeam franchise agreement for E-2 compliance',
      status: 'complete',
      priority: 'high',
      assignedTo: attorney.id,
      dueDate: '2026-03-01',
      completedAt: new Date('2026-02-28'),
    },
    {
      caseId: case1.id,
      workstreamId: ws1Tax.id,
      title: 'Prepare Canadian tax compliance plan',
      description: 'Outline Canadian tax obligations during US visa period',
      status: 'pending',
      priority: 'normal',
      assignedTo: paralegal.id,
      dueDate: '2026-05-01',
    },
    {
      caseId: case1.id,
      workstreamId: ws1Tax.id,
      title: 'File W-7 for ITIN (spouse)',
      description: 'Prepare W-7 application for Linda Chen',
      status: 'pending',
      priority: 'low',
      assignedTo: paralegal.id,
      dueDate: '2026-06-01',
    },
  ]);

  // Documents for case 1
  await db.insert(documents).values([
    {
      caseId: case1.id,
      workstreamId: ws1Bus.id,
      uploadedBy: paralegal.id,
      fileName: 'Articles_of_Organization_WA.pdf',
      filePath: '/documents/case1/articles-of-org.pdf',
      fileSize: 245000,
      mimeType: 'application/pdf',
      category: 'entity_docs',
      status: 'accepted',
      reviewedBy: attorney.id,
      reviewedAt: new Date('2026-02-12'),
    },
    {
      caseId: case1.id,
      workstreamId: ws1Imm.id,
      uploadedBy: client1.id,
      fileName: 'David_Chen_Passport.pdf',
      filePath: '/documents/case1/passport.pdf',
      fileSize: 1200000,
      mimeType: 'application/pdf',
      category: 'passport',
      status: 'accepted',
      reviewedBy: attorney.id,
      reviewedAt: new Date('2026-01-20'),
    },
    {
      caseId: case1.id,
      workstreamId: ws1Imm.id,
      uploadedBy: client1.id,
      fileName: 'HomeTeam_Franchise_Agreement.pdf',
      filePath: '/documents/case1/franchise-agreement.pdf',
      fileSize: 3500000,
      mimeType: 'application/pdf',
      category: 'franchise_agreement',
      status: 'accepted',
      reviewedBy: attorney.id,
      reviewedAt: new Date('2026-02-28'),
    },
    {
      caseId: case1.id,
      workstreamId: ws1Imm.id,
      uploadedBy: client1.id,
      fileName: 'RRSP_Statement_2025.pdf',
      filePath: '/documents/case1/rrsp-statement.pdf',
      fileSize: 890000,
      mimeType: 'application/pdf',
      category: 'source_of_funds',
      status: 'under_review',
    },
    {
      caseId: case1.id,
      workstreamId: ws1Imm.id,
      uploadedBy: client1.id,
      fileName: 'Bank_Statements_Q4_2025.pdf',
      filePath: '/documents/case1/bank-statements.pdf',
      fileSize: 1500000,
      mimeType: 'application/pdf',
      category: 'source_of_funds',
      status: 'revision_requested',
      reviewNotes: 'Please provide statements showing the full 6-month history. Current statements only cover October–December.',
      reviewedBy: attorney.id,
      reviewedAt: new Date('2026-03-15'),
    },
  ]);

  // Messages for case 1 — client thread
  await db.insert(messages).values([
    {
      caseId: case1.id,
      senderId: attorney.id,
      body: 'Welcome to EMAN & Associates, David! I\'m Sarah Mitchell, your attorney for the E-2 visa process. I\'ve reviewed your initial intake and everything looks great. We\'ll begin by setting up your business entity in Washington State.',
      isInternal: false,
    },
    {
      caseId: case1.id,
      senderId: client1.id,
      body: 'Thank you, Sarah! Excited to get started. I have the franchise agreement ready — should I upload it now?',
      isInternal: false,
    },
    {
      caseId: case1.id,
      senderId: attorney.id,
      body: 'Yes, please upload it to the Documents section under "Franchise Agreement." I\'ll review it within 48 hours.',
      isInternal: false,
    },
    {
      caseId: case1.id,
      senderId: client1.id,
      body: 'Done! I\'ve uploaded the franchise agreement and my passport. Also uploaded the RRSP statement. Let me know if you need anything else.',
      isInternal: false,
    },
    {
      caseId: case1.id,
      senderId: attorney.id,
      body: 'Great, I\'ve accepted the franchise agreement and passport. The RRSP statement is under review. I\'ll also need your bank statements showing at least 6 months of history — could you upload those as well?',
      isInternal: false,
    },
    {
      caseId: case1.id,
      senderId: client1.id,
      body: 'I uploaded the bank statements, but I only had Q4 on hand. I\'ll get the full 6-month history from my bank this week.',
      isInternal: false,
    },
  ]);

  // Messages for case 1 — internal thread
  await db.insert(messages).values([
    {
      caseId: case1.id,
      senderId: attorney.id,
      body: 'James — David Chen\'s case is progressing well. The franchise agreement looks solid for E-2 purposes. Can you start the LLC formation in WA?',
      isInternal: true,
    },
    {
      caseId: case1.id,
      senderId: paralegal.id,
      body: 'On it. I\'ll file the Articles of Organization this week. Should have the EIN by end of month.',
      isInternal: true,
    },
    {
      caseId: case1.id,
      senderId: attorney.id,
      body: 'Bank statements are incomplete — only 3 months instead of 6. I\'ve requested revision. Flag if he doesn\'t upload within 5 days.',
      isInternal: true,
    },
  ]);

  // Timeline events for case 1
  await db.insert(timelineEvents).values([
    { caseId: case1.id, eventType: 'custom', title: 'Case created', description: 'E-2 visa case opened for David Chen', createdBy: attorney.id },
    { caseId: case1.id, eventType: 'status_change', title: 'Status changed: Discovery → Engagement', createdBy: attorney.id },
    { caseId: case1.id, eventType: 'custom', title: 'Intake questionnaire submitted', createdBy: client1.id },
    { caseId: case1.id, eventType: 'document_uploaded', title: 'Document uploaded: David_Chen_Passport.pdf', createdBy: client1.id },
    { caseId: case1.id, eventType: 'document_uploaded', title: 'Document uploaded: HomeTeam_Franchise_Agreement.pdf', createdBy: client1.id },
    { caseId: case1.id, eventType: 'status_change', title: 'Status changed: Engagement → Workstreams', createdBy: attorney.id },
    { caseId: case1.id, eventType: 'task_completed', title: 'Task completed: Form LLC in Washington State', createdBy: paralegal.id },
    { caseId: case1.id, eventType: 'task_completed', title: 'Task completed: Obtain EIN from IRS', createdBy: paralegal.id },
    { caseId: case1.id, eventType: 'task_completed', title: 'Task completed: Review franchise agreement', createdBy: attorney.id },
    { caseId: case1.id, eventType: 'document_uploaded', title: 'Document uploaded: RRSP_Statement_2025.pdf', createdBy: client1.id },
  ]);

  // Intake submission for case 1
  await db.insert(intakeSubmissions).values({
    caseId: case1.id,
    submittedBy: client1.id,
    data: {
      personal: {
        fullName: 'David Chen',
        province: 'British Columbia',
        citizenship: 'Canadian',
        spouseName: 'Linda Chen',
        spouseAccompanying: true,
      },
      investment: {
        amount: '150000-200000',
        type: 'franchise',
        businessDescription: 'HomeTeam Inspection Services franchise in the Greater Vancouver / Pacific Northwest area',
      },
      sourceOfFunds: {
        sources: ['home_equity', 'savings', 'rrsp'],
        documentationReady: 'mostly',
      },
      businessIntent: {
        willManage: true,
        priorUSBusiness: false,
        experience: '12 years in property management and inspection services in BC',
      },
      timeline: {
        targetDate: '2026-07-15',
        flexibility: '2-3 months',
        canadianBusinessPlan: 'Will retain rental properties in BC, managed by local property manager',
      },
      documents: {
        passportReady: true,
        taxReturnsReady: true,
        bankStatementsReady: true,
        businessPlanReady: false,
        franchiseAgreementReady: true,
      },
    },
  });

  // Deadlines for case 1
  await db.insert(deadlines).values([
    { caseId: case1.id, title: 'Source of funds docs due from client', dueDate: '2026-03-25', type: 'client_action', createdBy: attorney.id },
    { caseId: case1.id, title: 'DS-160 draft complete', dueDate: '2026-04-15', type: 'internal', createdBy: attorney.id },
    { caseId: case1.id, title: 'Toronto consulate interview', dueDate: '2026-06-10', type: 'consulate', createdBy: attorney.id },
    { caseId: case1.id, title: 'Full petition filing', dueDate: '2026-05-01', type: 'filing', createdBy: attorney.id },
  ]);

  // ─── Case 2: Maria Santos (early stage - discovery) ────────
  const [case2] = await db
    .insert(cases)
    .values({
      caseNumber: 'E2-2025-1203',
      clientId: client2.id,
      attorneyId: attorney.id,
      status: 'discovery',
      investmentAmount: 250000,
      investmentType: 'acquisition',
      businessName: 'TBD — Restaurant Acquisition',
      consulate: 'Toronto',
      targetEntryDate: '2026-11-01',
      province: 'Ontario',
      sourceOfFunds: ['business_proceeds', 'savings'],
    })
    .returning();

  await db.insert(workstreams).values([
    { caseId: case2.id, type: 'business_structure', status: 'not_started' },
    { caseId: case2.id, type: 'immigration_filing', status: 'not_started' },
    { caseId: case2.id, type: 'tax_compliance', status: 'not_started' },
  ]);

  // ─── Case 3: Raj Patel (interview prep stage) ─────────────
  const [case3] = await db
    .insert(cases)
    .values({
      caseNumber: 'E2-2024-0612',
      clientId: client3.id,
      attorneyId: attorney.id,
      status: 'interview_prep',
      investmentAmount: 320000,
      investmentType: 'expansion',
      businessName: 'TechBridge Solutions Inc.',
      entityType: 'C-Corp',
      entityState: 'Delaware',
      consulate: 'Toronto',
      targetEntryDate: '2026-05-01',
      province: 'Alberta',
      sourceOfFunds: ['business_proceeds', 'savings', 'loan'],
      spouseName: 'Priya Patel',
      spouseEad: true,
    })
    .returning();

  const [ws3Bus] = await db
    .insert(workstreams)
    .values({ caseId: case3.id, type: 'business_structure', status: 'complete', assignedTo: paralegal.id })
    .returning();
  const [ws3Imm] = await db
    .insert(workstreams)
    .values({ caseId: case3.id, type: 'immigration_filing', status: 'review_needed', assignedTo: attorney.id })
    .returning();
  const [ws3Tax] = await db
    .insert(workstreams)
    .values({ caseId: case3.id, type: 'tax_compliance', status: 'complete', assignedTo: paralegal.id })
    .returning();

  await db.insert(tasks).values([
    { caseId: case3.id, workstreamId: ws3Imm.id, title: 'Final petition review', status: 'in_progress', priority: 'urgent', assignedTo: attorney.id, dueDate: '2026-03-28' },
    { caseId: case3.id, workstreamId: ws3Imm.id, title: 'Mock interview preparation', status: 'pending', priority: 'high', assignedTo: attorney.id, dueDate: '2026-04-10', requiresClientAction: true },
  ]);

  await db.insert(deadlines).values([
    { caseId: case3.id, title: 'Toronto consulate interview', dueDate: '2026-04-20', type: 'consulate', createdBy: attorney.id },
  ]);

  console.log('Seed complete!');
  console.log('Demo accounts:');
  console.log('  Attorney: attorney@emanlegal.com');
  console.log('  Paralegal: paralegal@emanlegal.com');
  console.log('  Client: david.chen@example.com');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
