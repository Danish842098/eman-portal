import { Router } from 'express';
import { eq, and, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { messages, profiles, timelineEvents } from '../db/schema';
import { requireAuth, isFirmStaff } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const createMessageSchema = z.object({
  caseId: z.string().uuid(),
  body: z.string().min(1),
  isInternal: z.boolean().default(false),
  parentId: z.string().uuid().optional(),
});

// GET /api/messages?caseId=...&internal=true/false
router.get('/', requireAuth, async (req, res) => {
  try {
    const { caseId } = req.query;
    if (!caseId) {
      res.status(400).json({ success: false, data: null, error: 'caseId required' });
      return;
    }

    const conditions = [eq(messages.caseId, caseId as string)];

    // Clients can't see internal messages
    if (req.session.role === 'client') {
      conditions.push(eq(messages.isInternal, false));
    } else if (req.query.internal === 'true') {
      conditions.push(eq(messages.isInternal, true));
    } else if (req.query.internal === 'false') {
      conditions.push(eq(messages.isInternal, false));
    }

    const rows = await db
      .select({
        id: messages.id,
        caseId: messages.caseId,
        senderId: messages.senderId,
        body: messages.body,
        isInternal: messages.isInternal,
        parentId: messages.parentId,
        readBy: messages.readBy,
        createdAt: messages.createdAt,
        senderName: profiles.fullName,
        senderRole: profiles.role,
        senderAvatar: profiles.avatarUrl,
      })
      .from(messages)
      .leftJoin(profiles, eq(messages.senderId, profiles.id))
      .where(and(...conditions))
      .orderBy(messages.createdAt);

    res.json({ success: true, data: rows, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// POST /api/messages
router.post('/', requireAuth, validate(createMessageSchema), async (req, res) => {
  try {
    // Clients can't send internal messages
    if (req.session.role === 'client' && req.body.isInternal) {
      res.status(403).json({ success: false, data: null, error: 'Clients cannot send internal messages' });
      return;
    }

    const [msg] = await db
      .insert(messages)
      .values({ ...req.body, senderId: req.session.userId })
      .returning();

    res.status(201).json({ success: true, data: msg, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

export default router;
