import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/auth';
import casesRoutes from './routes/cases';
import tasksRoutes from './routes/tasks';
import documentsRoutes from './routes/documents';
import messagesRoutes from './routes/messages';
import workstreamsRoutes from './routes/workstreams';
import timelineRoutes from './routes/timeline';
import deadlinesRoutes from './routes/deadlines';
import intakeRoutes from './routes/intake';
import profilesRoutes from './routes/profiles';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
const isDev = process.env.NODE_ENV !== 'production';
app.use(cors({ origin: isDev ? 'http://localhost:5173' : undefined, credentials: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'eman-dev-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/cases', casesRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/workstreams', workstreamsRoutes);
app.use('/api/timeline', timelineRoutes);
app.use('/api/deadlines', deadlinesRoutes);
app.use('/api/intake', intakeRoutes);
app.use('/api/profiles', profilesRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static client build in production
const clientDist = path.resolve(process.cwd(), '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (_req, res, next) => {
  if (_req.path.startsWith('/api')) return next();
  res.sendFile(path.join(clientDist, 'index.html'));
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, data: null, error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`EMAN Portal API running on http://localhost:${PORT}`);
});
