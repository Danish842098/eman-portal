import { Router } from 'express';
import { eq, desc, and, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { cases, profiles, workstreams, tasks } from '../db/schema';
import { requireAuth, requireRole, isFirmStaff } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const createCaseSchema = z.object({
  caseNumber: z.string().min(1),
  clientId: z.string().uuid(),
  attorneyId: z.string().uuid().optional(),
  investmentAmount: z.number().int().positive().optional(),
  investmentType: z.enum(['franchise', 'acquisition', 'expansion']).optional(),
  businessName: z.string().optional(),
  entityType: z.enum(['LLC', 'C-Corp']).optional(),
  entityState: z.string().optional(),
  consulate: z.string().default('Toronto'),
  targetEntryDate: z.string().optional(),
  province: z.string().optional(),
  sourceOfFunds: z.array(z.string()).optional(),
  spouseName: z.string().optional(),
  spouseEad: z.boolean().default(false),
});

const updateCaseSchema = createCaseSchema.partial().extend({
  status: z
    .enum([
      'discovery', 'engagement', 'workstreams', 'review',
      'interview_prep', 'approved', 'denied', 'on_hold',
    ])
    .optional(),
  notes: z.string().optional(),
});

// GET /api/cases — list cases (firm: all, client: own)
router.get('/', requireAuth, async (req, res) => {
  try {
    const isStaff = isFirmStaff(req.session.role);
    const conditions = isStaff ? undefined : eq(cases.clientId, req.session.userId!);

    const rows = await db
      .select()
      .from(cases)
      .where(conditions)
      .orderBy(desc(cases.updatedAt));

    res.json({ success: true, data: rows, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// GET /api/cases/:id — single case with workstreams
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const [caseRow] = await db
      .select()
      .from(cases)
      .where(eq(cases.id, req.params.id as string))
      .limit(1);

    if (!caseRow) {
      res.status(404).json({ success: false, data: null, error: 'Case not found' });
      return;
    }

    // Clients can only view their own case
    if (req.session.role === 'client' && caseRow.clientId !== req.session.userId) {
      res.status(403).json({ success: false, data: null, error: 'Forbidden' });
      return;
    }

    const caseWorkstreams = await db
      .select()
      .from(workstreams)
      .where(eq(workstreams.caseId, caseRow.id));

    const client = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, caseRow.clientId))
      .limit(1);

    const attorney = caseRow.attorneyId
      ? await db
          .select()
          .from(profiles)
          .where(eq(profiles.id, caseRow.attorneyId))
          .limit(1)
      : [];

    res.json({
      success: true,
      data: {
        ...caseRow,
        workstreams: caseWorkstreams,
        client: client[0] || null,
        attorney: attorney[0] || null,
      },
      error: null,
    });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// POST /api/cases — create case (firm only)
router.post(
  '/',
  requireRole('attorney', 'admin'),
  validate(createCaseSchema),
  async (req, res) => {
    try {
      const [newCase] = await db.insert(cases).values(req.body).returning();

      // Auto-create 3 workstreams
      const wsTypes = ['business_structure', 'immigration_filing', 'tax_compliance'] as const;
      await db.insert(workstreams).values(
        wsTypes.map((type) => ({
          caseId: newCase.id,
          type,
          status: 'not_started' as const,
        }))
      );

      res.status(201).json({ success: true, data: newCase, error: null });
    } catch (err: any) {
      if (err?.code === '23505') {
        res.status(409).json({ success: false, data: null, error: 'Case number already exists' });
        return;
      }
      res.status(500).json({ success: false, data: null, error: 'Internal server error' });
    }
  }
);

// PATCH /api/cases/:id — update case
router.patch(
  '/:id',
  requireRole('attorney', 'admin', 'paralegal'),
  validate(updateCaseSchema),
  async (req, res) => {
    try {
      const [updated] = await db
        .update(cases)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(cases.id, req.params.id as string))
        .returning();

      if (!updated) {
        res.status(404).json({ success: false, data: null, error: 'Case not found' });
        return;
      }

      res.json({ success: true, data: updated, error: null });
    } catch {
      res.status(500).json({ success: false, data: null, error: 'Internal server error' });
    }
  }
);

// GET /api/cases/stats/overview — firm dashboard metrics
router.get('/stats/overview', requireRole('attorney', 'admin', 'paralegal'), async (_req, res) => {
  try {
    const allCases = await db.select().from(cases);
    const allTasks = await db.select().from(tasks);

    const activeCases = allCases.filter(
      (c) => !['approved', 'denied', 'on_hold'].includes(c.status)
    );
    const inWorkstreams = allCases.filter((c) => c.status === 'workstreams');
    const awaitingClient = allTasks.filter((t) => t.status === 'awaiting_client');
    const overdueTasks = allTasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'complete'
    );
    const interviewPrep = allCases.filter((c) => c.status === 'interview_prep');

    res.json({
      success: true,
      data: {
        totalActive: activeCases.length,
        inWorkstreams: inWorkstreams.length,
        awaitingClient: awaitingClient.length,
        overdueTasks: overdueTasks.length,
        interviewPrep: interviewPrep.length,
      },
      error: null,
    });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

export default router;
