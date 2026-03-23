import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { profiles } from '../db/schema';
import { validate } from '../middleware/validation';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
});

// POST /api/auth/login — demo login by email
router.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email } = req.body;
    const [user] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.email, email))
      .limit(1);

    if (!user) {
      res.status(401).json({ success: false, data: null, error: 'User not found' });
      return;
    }

    req.session.userId = user.id;
    req.session.role = user.role as 'client' | 'attorney' | 'paralegal' | 'admin';

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      error: null,
    });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true, data: null, error: null });
  });
});

// GET /api/auth/me — current session user
router.get('/me', async (req, res) => {
  if (!req.session.userId) {
    res.json({ success: true, data: null, error: null });
    return;
  }

  try {
    const [user] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, req.session.userId))
      .limit(1);

    if (!user) {
      res.json({ success: true, data: null, error: null });
      return;
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      error: null,
    });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// GET /api/auth/demo-users — list demo accounts for role switcher
router.get('/demo-users', async (_req, res) => {
  try {
    const users = await db
      .select({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        role: profiles.role,
      })
      .from(profiles);

    res.json({ success: true, data: users, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

export default router;
