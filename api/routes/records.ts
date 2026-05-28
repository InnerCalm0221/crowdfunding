import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { CheckinRecord } from '../../shared/types.js';
import { TASKS } from '../../shared/data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'records.json');

const router = Router();

const isVercel = !!process.env.KV_REST_API_URL;

async function getKv() {
  const { kv } = await import('@vercel/kv');
  return kv;
}

function ensureDataFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

async function readRecords(): Promise<CheckinRecord[]> {
  if (isVercel) {
    const kvClient = await getKv();
    const records = await kvClient.get<CheckinRecord[]>('records');
    return records || [];
  }
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw) as CheckinRecord[];
}

async function writeRecords(records: CheckinRecord[]): Promise<void> {
  if (isVercel) {
    const kvClient = await getKv();
    await kvClient.set('records', records);
    return;
  }
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

router.get('/records', async (req: Request, res: Response): Promise<void> => {
  const records = await readRecords();
  const { userId } = req.query;
  if (userId && typeof userId === 'string') {
    res.json({ records: records.filter((r) => r.userId === userId) });
    return;
  }
  res.json({ records });
});

router.post('/records', async (req: Request, res: Response): Promise<void> => {
  const { userId, date, taskIds } = req.body;

  if (!userId || !date || !Array.isArray(taskIds) || taskIds.length === 0) {
    res.status(400).json({ success: false, error: 'Missing required fields' });
    return;
  }

  const records = await readRecords();

  for (const taskId of taskIds) {
    const duplicate = records.find(
      (r) => r.userId === userId && r.date === date && r.taskIds.includes(taskId)
    );
    if (duplicate) {
      res.status(409).json({
        success: false,
        error: `Duplicate record: user ${userId} already checked in task ${taskId} on ${date}`,
      });
      return;
    }
  }

  const amount = taskIds.reduce((sum: number, taskId: string) => {
    const task = TASKS.find((t) => t.id === taskId);
    return sum + (task ? task.amount : 0);
  }, 0);

  const record: CheckinRecord = {
    id: uuidv4(),
    userId,
    date,
    taskIds,
    amount,
    createdAt: new Date().toISOString(),
  };

  records.push(record);
  await writeRecords(records);

  res.status(201).json(record);
});

router.get('/summary', async (_req: Request, res: Response): Promise<void> => {
  const records = await readRecords();
  const totalRaised = records.reduce((sum, r) => sum + r.amount, 0);
  res.json({ totalRaised });
});

export default router;
