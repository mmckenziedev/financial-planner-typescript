import express from 'express';
import cors from 'cors';
import path from 'path';
import userRoutes from './routes/users';
import transactionRoutes from './routes/transactions';
import samplesRoutes from './routes/samples';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/users/login', userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/samples', samplesRoutes);
app.use(errorHandler);

export default app;
