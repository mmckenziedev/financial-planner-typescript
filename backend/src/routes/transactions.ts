import { Router, Request, Response } from 'express';
import multer from 'multer';
import { TransactionRepository } from '../repositories/transactionRepository';
import { parseTransactions } from '../services/csvParser';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload', upload.single('file'), (req: Request, res: Response) => {
  const userName = req.query.userName as string;

  if (!userName || !userName.trim()) {
    res.status(400).json({ error: 'userName query parameter is required' });
    return;
  }

  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }

  const csvContent = req.file.buffer.toString('utf-8');
  const parsed = parseTransactions(csvContent);

  const transactionRepo = new TransactionRepository();
  const importedCount = transactionRepo.insertBatch(
    userName,
    req.file.originalname,
    parsed,
  );

  res.status(200).json({ data: { importedCount } });
});

router.get('/', (req: Request, res: Response) => {
  const userName = req.query.userName as string;

  if (!userName || !userName.trim()) {
    res.status(400).json({ error: 'userName query parameter is required' });
    return;
  }

  const transactionRepo = new TransactionRepository();
  const transactions = transactionRepo.findByUser(userName);

  res.status(200).json({ data: transactions });
});

router.delete('/', (req: Request, res: Response) => {
  const userName = req.query.userName as string;

  if (!userName || !userName.trim()) {
    res.status(400).json({ error: 'userName query parameter is required' });
    return;
  }

  const transactionRepo = new TransactionRepository();
  transactionRepo.deleteByUser(userName);

  res.status(204).send();
});

export default router;
