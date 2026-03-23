import { Router } from 'express';
import { eq, and, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { tasks, cases, timelineEvents } from '../db/schema';
import { requireAuth, isFirmStaff } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const createTaskSchema = z.object({
  caseId: z.string().uuid(),
  workstreamId: z.string().uuid().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  status: z
    .enum(['pending', 'in_progress', 'awaiting_client', 'awaiting_attorney', 'complete', 'blocked'])
    .default('pending'),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
  assignedTo: z.string().uuid().optional(),
  dueDate: z.string().optional(),
  requiresClientAction: z.boolean().default(false),
});

const updateTaskSchema = createTaskSchema.partial();

// GET /api/tasks?caseId=...&workstreamId=...
router.get('/', requireAuth, async (req, res) => {
  try {
    const { caseId, workstreamId } = req.query;
    const conditions = [];

    if (caseId) conditions.push(eq(tasks.caseId, caseId as string));
    if (workstreamId) conditions.push(eq(tasks.workstreamId, workstreamId as string));

    // Clients can only see tasks for their cases
    if (req.session.role === 'client') {
      const clientCases = await db
        .select({ id: cases.id })
        .from(cases)
        .where(eq(cases.clientId, req.session.userId!));
      const caseIds = clientCases.map((c) => c.id);

      if (caseId && !caseIds.includes(caseId as string)) {
        res.status(403).json({ success: false, data: null, error: 'Forbidden' });
        return;
      }
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const rows = await db.select().from(tasks).where(where).orderBy(desc(tasks.createdAt));

    res.json({ success: true, data: rows, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// POST /api/tasks
router.post('/', requireAuth, validate(createTaskSchema), async (req, res) => {
  try {
    const [newTask] = await db.insert(tasks).values(req.body).returning();
    res.status(201).json({ success: true, data: newTask, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// PATCH /api/tasks/:id
router.patch('/:id', requireAuth, validate(updateTaskSchema), async (req, res) => {
  try {
    const updateData: any = { ...req.body, updatedAt: new Date() };

    // If completing a task, set completedAt
    if (req.body.status === 'complete') {
      updateData.completedAt = new Date();
    }

    const [updated] = await db
      .update(tasks)
      .set(updateData)
      .where(eq(tasks.id, req.params.id as string))
      .returning();

    if (!updated) {
      res.status(404).json({ success: false, data: null, error: 'Task not found' });
      return;
    }

    // Log timeline event if completed
    if (req.body.status === 'complete') {
      await db.insert(timelineEvents).values({
        caseId: updated.caseId,
        eventType: 'task_completed',
        title: `Task completed: ${updated.title}`,
        createdBy: req.session.userId,
      });
    }

    res.json({ success: true, data: updated, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const [deleted] = await db
      .delete(tasks)
      .where(eq(tasks.id, req.params.id as string))
      .returning();

    if (!deleted) {
      res.status(404).json({ success: false, data: null, error: 'Task not found' });
      return;
    }

    res.json({ success: true, data: deleted, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

export default router;
