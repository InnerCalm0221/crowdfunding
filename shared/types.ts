export interface User {
  id: string;
  name: string;
  emoji: string;
  target: number;
}

export interface Task {
  id: string;
  name: string;
  category: 'exercise' | 'routine' | 'saving' | 'learning';
  amount: number;
  frequency: 'daily' | 'weekly' | 'per_item';
  assignees: string[];
  description: string;
}

export interface CheckinRecord {
  id: string;
  userId: string;
  date: string;
  taskIds: string[];
  amount: number;
  createdAt: string;
}

export interface Summary {
  totalRaised: number;
  target: number;
  memberSummaries: {
    userId: string;
    raised: number;
    target: number;
  }[];
}
