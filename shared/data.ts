import { User, Task } from './types';

export const USERS: User[] = [
  { id: 'dingding', name: '丁丁', emoji: '🧒', target: 5000 },
  { id: 'father', name: '父亲', emoji: '👨', target: 2000 },
  { id: 'lijing', name: '李静', emoji: '👩', target: 2000 },
];

export const TASKS: Task[] = [
  { id: 'steps_5000', name: '5000步达标', category: 'exercise', amount: 10, frequency: 'daily', assignees: [], description: '每日步行5000步' },
  { id: 'steps_10000', name: '10000步达标', category: 'exercise', amount: 20, frequency: 'daily', assignees: [], description: '每日步行10000步' },
  { id: 'calories_dingding', name: '卡路里达标（270千卡）', category: 'exercise', amount: 10, frequency: 'daily', assignees: ['dingding'], description: '丁丁每日消耗270千卡' },
  { id: 'calories_father', name: '卡路里达标（290千卡）', category: 'exercise', amount: 10, frequency: 'daily', assignees: ['father'], description: '父亲每日消耗290千卡' },
  { id: 'sleep_early', name: '10:30前上床', category: 'routine', amount: 10, frequency: 'daily', assignees: ['dingding', 'lijing'], description: '丁丁和李静10:30前上床' },
  { id: 'sleep_early_father', name: '11:30前上床', category: 'routine', amount: 10, frequency: 'daily', assignees: ['father'], description: '父亲11:30前上床' },
  { id: 'no_coffee', name: '停购咖啡奶茶', category: 'saving', amount: 20, frequency: 'weekly', assignees: [], description: '一周不买咖啡奶茶' },
  { id: 'reading', name: '读书+笔记', category: 'learning', amount: 50, frequency: 'per_item', assignees: [], description: '完成一本书的阅读和笔记' },
  { id: 'ai_dev_a', name: 'AI应用开发（A级）', category: 'learning', amount: 500, frequency: 'per_item', assignees: [], description: '完成高难度AI应用开发项目' },
  { id: 'ai_dev_b', name: 'AI应用开发（B级）', category: 'learning', amount: 200, frequency: 'per_item', assignees: [], description: '完成中等难度AI应用开发项目' },
  { id: 'ai_dev_c', name: 'AI应用开发（C级）', category: 'learning', amount: 100, frequency: 'per_item', assignees: [], description: '完成简单AI应用开发项目' },
];

export const TOTAL_TARGET = 9000;
export const INITIAL_FUNDS = 1000;
