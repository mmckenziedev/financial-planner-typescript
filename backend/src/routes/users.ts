import { Router, Request, Response } from 'express';
import { UserRepository } from '../repositories/userRepository';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const { name } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ error: 'Name is required' });
    return;
  }

  const trimmedName = name.trim();
  const userRepo = new UserRepository();
  const user = userRepo.findOrCreate(trimmedName);

  res.status(200).json({ data: { name: user.name } });
});

export default router;
