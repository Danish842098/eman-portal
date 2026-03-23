import { Router } from 'express';
import { eq, and, gte, lte, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { deadlines, cases } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const createDeadlineSchema = z.object({
  caseId: z.string().uuid(),
  title: z.string().min(1),
  dueDate: z.string(),
  type: z.enum(['internal', 'consulate', 'filing', 'client_action']),
});

const updateDeadlineSchema = z.object({
  title: z.string().optional(),
  dueDate: z.string().optional(),
  type: z.enum(['internal', 'consulate', 'filing', 'client_action']).optional(),
  completed: z.boolean().optional(),
});

// GET /api/deadlines?caseId=...&from=...&to=...
router.get('/', requireAuth, async (req, res) => {
  try {
    const { caseId, from, to } = req.query;
    const conditions = [];

    if (caseId) conditions.push(eq(deadlines.caseId, caseId as string));
    if (from) conditions.push(gte(deadlines.dueDate, from as string));
    if (to) conditions.push(lte(deadlines.dueDate, to as string));

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const rows = await db
      .select()
      .from(deadlines)
      .where(where)
      .orderBy(deadlines.dueDate);

    res.json({ success: true, data: rows, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// POST /api/deadlines
router.post('/', requireAuth, validate(createDeadlineSchema), async (req, res) => {
  try {
    const [dl] = await db
      .insert(deadlines)
      .values({ ...req.body, createdBy: req.session.userId })
      .returning();

    res.status(201).json({ success: true, data: dl, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// PATCH /api/deadlines/:id
router.patch('/:id', requireAuth, validate(updateDeadlineSchema), async (req, res) => {
  try {
    const [updated] = await db
      .update(deadlines)
      .set(req.body)
      .where(eq(deadlines.id, req.params.id as string))
      .returning();

    if (!updated) {
      res.status(404).json({ success: false, data: null, error: 'Deadline not found' });
      return;
    }

    res.json({ success: true, data: updated, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

export default router;
