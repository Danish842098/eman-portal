import { Router } from 'express';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { intakeSubmissions, timelineEvents } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const createIntakeSchema = z.object({
  caseId: z.string().uuid().optional(),
  data: z.record(z.any()),
});

// GET /api/intake?caseId=...
router.get('/', requireAuth, async (req, res) => {
  try {
    const { caseId } = req.query;
    if (!caseId) {
      res.status(400).json({ success: false, data: null, error: 'caseId required' });
      return;
    }

    const rows = await db
      .select()
      .from(intakeSubmissions)
      .where(eq(intakeSubmissions.caseId, caseId as string))
      .orderBy(desc(intakeSubmissions.submittedAt));

    res.json({ success: true, data: rows, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// POST /api/intake
router.post('/', requireAuth, validate(createIntakeSchema), async (req, res) => {
  try {
    const [submission] = await db
      .insert(intakeSubmissions)
      .values({ ...req.body, submittedBy: req.session.userId })
      .returning();

    // Timeline event
    if (req.body.caseId) {
      await db.insert(timelineEvents).values({
        caseId: req.body.caseId,
        eventType: 'custom',
        title: 'Intake questionnaire submitted',
        createdBy: req.session.userId,
      });
    }

    res.status(201).json({ success: true, data: submission, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// PATCH /api/intake/:id — update (save progress)
router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const [updated] = await db
      .update(intakeSubmissions)
      .set({ data: req.body.data })
      .where(eq(intakeSubmissions.id, req.params.id as string))
      .returning();

    if (!updated) {
      res.status(404).json({ success: false, data: null, error: 'Submission not found' });
      return;
    }

    res.json({ success: true, data: updated, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

export default router;
