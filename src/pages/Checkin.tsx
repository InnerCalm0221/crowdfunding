import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckCircle, Calendar, ArrowLeft } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { USERS, TASKS } from '../../shared/data';

const CATEGORY_LABELS: Record<string, string> = {
  exercise: '🏃 运动类',
  routine: '🌙 作息类',
  saving: '💰 节流类',
  learning: '📚 学习类',
};

export default function Checkin() {
  const navigate = useNavigate();
  const { currentUserId, records, fetchRecords, submitCheckin } = useStore();
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const currentUser = USERS.find(u => u.id === currentUserId);

  useEffect(() => {
    if (!currentUserId) { navigate('/'); return; }
    fetchRecords();
  }, [currentUserId, navigate, fetchRecords]);

  const availableTasks = useMemo(() => {
    return TASKS.filter(task => task.assignees.length === 0 || task.assignees.includes(currentUserId || ''));
  }, [currentUserId]);

  const checkedTaskIds = useMemo(() => {
    return records
      .filter(r => r.userId === currentUserId && r.date === selectedDate)
      .flatMap(r => r.taskIds);
  }, [records, currentUserId, selectedDate]);

  const toggleTask = (taskId: string) => {
    if (checkedTaskIds.includes(taskId)) return;
    setSelectedTasks(prev => prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]);
  };

  const totalAmount = selectedTasks.reduce((sum, id) => {
    const task = TASKS.find(t => t.id === id);
    return sum + (task?.amount || 0);
  }, 0);

  const handleSubmit = async () => {
    if (selectedTasks.length === 0) return;
    setSubmitting(true);
    const success = await submitCheckin(selectedDate, selectedTasks);
    setSubmitting(false);
    if (success) {
      setSelectedTasks([]);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }
  };

  const groupedTasks = useMemo(() => {
    const groups: Record<string, typeof availableTasks> = {};
    availableTasks.forEach(task => {
      if (!groups[task.category]) groups[task.category] = [];
      groups[task.category].push(task);
    });
    return groups;
  }, [availableTasks]);

  if (!currentUser) return null;

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-[#FFF8F0] pb-24">
      <div className="bg-white/80 backdrop-blur-sm sticky top-0 z-10 px-4 py-3 flex items-center gap-3 border-b border-[#FF6B35]/10">
        <button onClick={() => navigate('/dashboard')} className="p-1 text-[#1A2E4A]/60 hover:text-[#FF6B35]">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-semibold text-[#1A2E4A]">打卡</h1>
        {selectedDate !== today && (
          <span className="ml-auto text-xs bg-[#FFB800]/20 text-[#FFB800] px-2 py-0.5 rounded-full font-medium">补打卡</span>
        )}
      </div>

      <div className="px-4 py-4">
        <div className="flex items-center gap-3 mb-4">
          <label className="text-sm text-[#1A2E4A]/60">选择日期：</label>
          <input
            type="date"
            value={selectedDate}
            max={today}
            onChange={e => { setSelectedDate(e.target.value); setSelectedTasks([]); }}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-[#1A2E4A] focus:outline-none focus:border-[#FF6B35]"
          />
        </div>

        {Object.entries(groupedTasks).map(([category, tasks]) => (
          <div key={category} className="mb-5">
            <h3 className="text-sm font-medium text-[#1A2E4A]/70 mb-2">{CATEGORY_LABELS[category] || category}</h3>
            <div className="space-y-2">
              {tasks.map(task => {
                const isChecked = checkedTaskIds.includes(task.id);
                const isSelected = selectedTasks.includes(task.id);
                return (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    disabled={isChecked}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all duration-150
                      ${isChecked ? 'bg-green-50 border-green-200 opacity-70' : isSelected ? 'bg-[#FF6B35]/5 border-[#FF6B35] shadow-sm' : 'bg-white border-gray-100 hover:border-[#FF6B35]/30'}`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
                      ${isChecked ? 'border-green-500 bg-green-500' : isSelected ? 'border-[#FF6B35] bg-[#FF6B35]' : 'border-gray-300'}`}>
                      {(isChecked || isSelected) && <CheckCircle size={12} className="text-white" />}
                    </div>
                    <span className={`flex-1 text-left text-sm ${isChecked ? 'text-green-700 line-through' : 'text-[#1A2E4A]'}`}>{task.name}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${isChecked ? 'bg-green-100 text-green-600' : 'bg-[#FFB800]/20 text-[#FFB800]'}`}>
                      +¥{task.amount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {selectedTasks.length > 0 && (
        <div className="fixed bottom-16 left-0 right-0 px-4 pb-4">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full bg-gradient-to-r from-[#FF6B35] to-[#FFB800] text-white font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
          >
            {submitting ? '提交中...' : `提交打卡 (+¥${totalAmount})`}
          </button>
        </div>
      )}

      {showSuccess && (
        <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div className="bg-green-500 text-white px-6 py-3 rounded-xl shadow-xl text-lg font-medium animate-bounce">
            ✅ 打卡成功！
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-2 flex justify-around">
        <button onClick={() => navigate('/dashboard')} className="flex flex-col items-center gap-1 text-[#1A2E4A]/40 hover:text-[#FF6B35] transition-colors">
          <LayoutDashboard size={20} />
          <span className="text-xs">总览</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-[#FF6B35]">
          <CheckCircle size={20} />
          <span className="text-xs font-medium">打卡</span>
        </button>
        <button onClick={() => navigate('/records')} className="flex flex-col items-center gap-1 text-[#1A2E4A]/40 hover:text-[#FF6B35] transition-colors">
          <Calendar size={20} />
          <span className="text-xs">记录</span>
        </button>
      </div>
    </div>
  );
}
