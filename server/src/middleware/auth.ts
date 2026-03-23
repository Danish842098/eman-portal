import { Request, Response, NextFunction } from 'express';

// Demo/mock auth middleware
// In production, replace with real session-based auth
declare module 'express-session' {
  interface SessionData {
    userId: string;
    role: 'client' | 'attorney' | 'paralegal' | 'admin';
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.userId) {
    res.status(401).json({ success: false, data: null, error: 'Unauthorized' });
    return;
  }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.session.userId) {
      res.status(401).json({ success: false, data: null, error: 'Unauthorized' });
      return;
    }
    if (!roles.includes(req.session.role!)) {
      res.status(403).json({ success: false, data: null, error: 'Forbidden' });
      return;
    }
    next();
  };
}

export function isFirmStaff(role: string | undefined): boolean {
  return role === 'attorney' || role === 'paralegal' || role === 'admin';
}
