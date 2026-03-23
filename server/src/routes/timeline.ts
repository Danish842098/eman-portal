import { Router } from 'express';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { timelineEvents, profiles } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const createEventSchema = z.object({
  caseId: z.string().uuid(),
  eventType: z.enum([
    'status_change', 'document_uploaded', 'task_completed', 'message_sent', 'custom',
  ]),
  title: z.string().min(1),
  description: z.string().optional(),
});

// GET /api/timeline?caseId=...
router.get('/', requireAuth, async (req, res) => {
  try {
    const { caseId } = req.query;
    if (!caseId) {
      res.status(400).json({ success: false, data: null, error: 'caseId required' });
      return;
    }

    const rows = await db
      .select({
        id: timelineEvents.id,
        caseId: timelineEvents.caseId,
        eventType: timelineEvents.eventType,
        title: timelineEvents.title,
        description: timelineEvents.description,
        createdBy: timelineEvents.createdBy,
        createdAt: timelineEvents.createdAt,
        authorName: profiles.fullName,
        authorAvatar: profiles.avatarUrl,
      })
      .from(timelineEvents)
      .leftJoin(profiles, eq(timelineEvents.createdBy, profiles.id))
      .where(eq(timelineEvents.caseId, caseId as string))
      .orderBy(desc(timelineEvents.createdAt));

    res.json({ success: true, data: rows, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// POST /api/timeline — manual timeline entry
router.post('/', requireAuth, validate(createEventSchema), async (req, res) => {
  try {
    const [event] = await db
      .insert(timelineEvents)
      .values({ ...req.body, createdBy: req.session.userId })
      .returning();

    res.status(201).json({ success: true, data: event, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// GET /api/timeline/recent — recent events across all cases (firm dashboard)
router.get('/recent', requireAuth, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: timelineEvents.id,
        caseId: timelineEvents.caseId,
        eventType: timelineEvents.eventType,
        title: timelineEvents.title,
        description: timelineEvents.description,
        createdAt: timelineEvents.createdAt,
        authorName: profiles.fullName,
      })
      .from(timelineEvents)
      .leftJoin(profiles, eq(timelineEvents.createdBy, profiles.id))
      .orderBy(desc(timelineEvents.createdAt))
      .limit(20);

    res.json({ success: true, data: rows, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

export default router;
