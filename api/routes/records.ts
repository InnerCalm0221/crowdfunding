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

function ensureDataFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

function readRecords(): CheckinRecord[] {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw) as CheckinRecord[];
}

function writeRecords(records: CheckinRecord[]): void {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

router.get('/records', (req: Request, res: Response): void => {
  const records = readRecords();
  const { userId } = req.query;
  if (userId && typeof userId === 'string') {
    res.json({ records: records.filter((r) => r.userId === userId) });
    return;
  }
  res.json({ records });
});

router.post('/records', (req: Request, res: Response): void => {
  const { userId, date, taskIds } = req.body;

  if (!userId || !date || !Array.isArray(taskIds) || taskIds.length === 0) {
    res.status(400).json({ success: false, error: 'Missing required fields' });
    return;
  }

  const records = readRecords();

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
  writeRecords(records);

  res.status(201).json(record);
});

router.get('/summary', (_req: Request, res: Response): void => {
  const records = readRecords();
  const totalRaised = records.reduce((sum, r) => sum + r.amount, 0);
  res.json({ totalRaised });
});

export default router;
