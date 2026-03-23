import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { profiles } from '../db/schema';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// GET /api/profiles — list team members (firm only)
router.get('/', requireRole('attorney', 'admin', 'paralegal'), async (_req, res) => {
  try {
    const rows = await db.select().from(profiles);
    res.json({ success: true, data: rows, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// GET /api/profiles/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const [user] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, req.params.id as string))
      .limit(1);

    if (!user) {
      res.status(404).json({ success: false, data: null, error: 'User not found' });
      return;
    }

    res.json({ success: true, data: user, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

export default router;
