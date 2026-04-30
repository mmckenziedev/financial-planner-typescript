import app from './app';
import { getDatabase } from './db/database';

const PORT = process.env.PORT || 3001;

getDatabase();

app.listen(PORT, () => {
  console.log(`Financial Planner API running at http://localhost:${PORT}`);
});
