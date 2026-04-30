import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';

const router = Router();

const SAMPLES_DIR = path.join(__dirname, '../../../samples');

// GET /api/samples — list available sample files
router.get('/', (_req: Request, res: Response) => {
  const samples: { category: string; filename: string; downloadUrl: string }[] =
    [];

  if (!fs.existsSync(SAMPLES_DIR)) {
    res.json({ data: samples });
    return;
  }

  const categories = fs
    .readdirSync(SAMPLES_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);

  for (const category of categories) {
    const categoryDir = path.join(SAMPLES_DIR, category);
    const files = fs.readdirSync(categoryDir).filter(f => f.endsWith('.csv'));
    for (const filename of files) {
      samples.push({
        category,
        filename,
        downloadUrl: `/api/samples/${category}/${filename}`,
      });
    }
  }

  res.json({ data: samples });
});

// GET /api/samples/:category/:filename — download a sample file
router.get('/:category/:filename', (req: Request, res: Response) => {
  const { category, filename } = req.params;

  if (!category || category.length !== 1) {
    res.status(400).json({ error: 'Invalid category' });
    return;
  }

  if (!filename || filename.length !== 1) {
    res.status(400).json({ error: 'Invalid filename' });
    return;
  }

  // Prevent directory traversal
  if (category.includes('..') || filename.includes('..')) {
    res.status(400).json({ error: 'Invalid path' });
    return;
  }

  const filePath = path.join(SAMPLES_DIR, category[0], filename[0]);

  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Sample file not found' });
    return;
  }

  res.download(filePath, filename[0]);
});

export default router;
