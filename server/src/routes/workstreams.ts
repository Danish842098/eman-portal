import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { workstreams } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const updateWorkstreamSchema = z.object({
  status: z
    .enum(['not_started', 'in_progress', 'review_needed', 'complete'])
    .optional(),
  assignedTo: z.string().uuid().nullable().optional(),
  notes: z.string().optional(),
});

// GET /api/workstreams?caseId=...
router.get('/', requireAuth, async (req, res) => {
  try {
    const { caseId } = req.query;
    if (!caseId) {
      res.status(400).json({ success: false, data: null, error: 'caseId required' });
      return;
    }

    const rows = await db
      .select()
      .from(workstreams)
      .where(eq(workstreams.caseId, caseId as string));

    res.json({ success: true, data: rows, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// PATCH /api/workstreams/:id
router.patch('/:id', requireAuth, validate(updateWorkstreamSchema), async (req, res) => {
  try {
    const [updated] = await db
      .update(workstreams)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(workstreams.id, req.params.id as string))
      .returning();

    if (!updated) {
      res.status(404).json({ success: false, data: null, error: 'Workstream not found' });
      return;
    }

    res.json({ success: true, data: updated, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

export default router;
