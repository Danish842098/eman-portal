import { Router } from 'express';
import { eq, and, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { documents, cases, timelineEvents } from '../db/schema';
import { requireAuth, isFirmStaff } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const createDocumentSchema = z.object({
  caseId: z.string().uuid(),
  workstreamId: z.string().uuid().optional(),
  fileName: z.string().min(1),
  filePath: z.string().min(1),
  fileSize: z.number().int().optional(),
  mimeType: z.string().optional(),
  category: z.enum([
    'source_of_funds', 'tax_return', 'passport', 'business_plan',
    'franchise_agreement', 'purchase_agreement', 'entity_docs',
    'escrow_docs', 'visa_application', 'supporting_exhibit', 'other',
  ]),
  isClientVisible: z.boolean().default(true),
});

const updateDocumentSchema = z.object({
  status: z
    .enum(['uploaded', 'under_review', 'accepted', 'revision_requested', 'rejected'])
    .optional(),
  reviewNotes: z.string().optional(),
  isClientVisible: z.boolean().optional(),
  category: z.string().optional(),
});

// GET /api/documents?caseId=...
router.get('/', requireAuth, async (req, res) => {
  try {
    const { caseId, workstreamId } = req.query;
    const conditions = [];

    if (caseId) conditions.push(eq(documents.caseId, caseId as string));
    if (workstreamId) conditions.push(eq(documents.workstreamId, workstreamId as string));

    // Clients: only their case, only visible docs
    if (req.session.role === 'client') {
      conditions.push(eq(documents.isClientVisible, true));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const rows = await db
      .select()
      .from(documents)
      .where(where)
      .orderBy(desc(documents.createdAt));

    res.json({ success: true, data: rows, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// POST /api/documents
router.post('/', requireAuth, validate(createDocumentSchema), async (req, res) => {
  try {
    const [doc] = await db
      .insert(documents)
      .values({ ...req.body, uploadedBy: req.session.userId })
      .returning();

    // Timeline event
    await db.insert(timelineEvents).values({
      caseId: doc.caseId,
      eventType: 'document_uploaded',
      title: `Document uploaded: ${doc.fileName}`,
      createdBy: req.session.userId,
    });

    res.status(201).json({ success: true, data: doc, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

// PATCH /api/documents/:id — review a document
router.patch('/:id', requireAuth, validate(updateDocumentSchema), async (req, res) => {
  try {
    const updateData: any = { ...req.body };
    if (req.body.status) {
      updateData.reviewedBy = req.session.userId;
      updateData.reviewedAt = new Date();
    }

    const [updated] = await db
      .update(documents)
      .set(updateData)
      .where(eq(documents.id, req.params.id as string))
      .returning();

    if (!updated) {
      res.status(404).json({ success: false, data: null, error: 'Document not found' });
      return;
    }

    res.json({ success: true, data: updated, error: null });
  } catch {
    res.status(500).json({ success: false, data: null, error: 'Internal server error' });
  }
});

export default router;
