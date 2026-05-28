import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckCircle, Calendar, ArrowLeft } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { USERS, TASKS } from '../../shared/data';

export default function Records() {
  const navigate = useNavigate();
  const { currentUserId, records, fetchRecords } = useStore();
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    if (!currentUserId) { navigate('/'); return; }
    fetchRecords();
  }, [currentUserId, navigate, fetchRecords]);

  const filteredRecords = useMemo(() => {
    let filtered = [...records];
    if (filter === 'mine') {
      filtered = filtered.filter(r => r.userId === currentUserId);
    } else if (filter !== 'all') {
      filtered = filtered.filter(r => r.userId === filter);
    }
    return filtered.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [records, filter, currentUserId]);

  const getTaskNames = (taskIds: string[]) => {
    return taskIds.map(id => TASKS.find(t => t.id === id)?.name || id).join('、');
  };

  const filters = [
    { id: 'all', label: '全部' },
    { id: 'mine', label: '我的' },
    ...USERS.filter(u => u.id !== currentUserId).map(u => ({ id: u.id, label: u.name })),
  ];

  return (
    <div className="min-h-screen bg-[#FFF8F0] pb-20">
      <div className="bg-white/80 backdrop-blur-sm sticky top-0 z-10 px-4 py-3 flex items-center gap-3 border-b border-[#FF6B35]/10">
        <button onClick={() => navigate('/dashboard')} className="p-1 text-[#1A2E4A]/60 hover:text-[#FF6B35]">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-semibold text-[#1A2E4A]">打卡记录</h1>
      </div>

      <div className="px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar">
        {filters.map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all
              ${filter === f.id ? 'bg-[#FF6B35] text-white shadow-sm' : 'bg-white text-[#1A2E4A]/60 border border-gray-200 hover:border-[#FF6B35]/30'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="px-4 space-y-3">
        {filteredRecords.length === 0 ? (
          <div className="text-center py-12 text-[#1A2E4A]/40">
            <Calendar size={48} className="mx-auto mb-3 opacity-30" />
            <p>暂无打卡记录</p>
          </div>
        ) : (
          filteredRecords.map(record => {
            const user = USERS.find(u => u.id === record.userId);
            const isOwn = record.userId === currentUserId;
            return (
              <div key={record.id} className={`bg-white rounded-xl p-4 border ${isOwn ? 'border-[#FF6B35]/20' : 'border-gray-100'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{user?.emoji}</span>
                    <span className="font-medium text-sm text-[#1A2E4A]">{user?.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-[#FF6B35]">+¥{record.amount}</span>
                </div>
                <div className="text-xs text-[#1A2E4A]/50 mb-1">{record.date}</div>
                <div className="text-xs text-[#1A2E4A]/70 leading-relaxed">{getTaskNames(record.taskIds)}</div>
              </div>
            );
          })
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-2 flex justify-around">
        <button onClick={() => navigate('/dashboard')} className="flex flex-col items-center gap-1 text-[#1A2E4A]/40 hover:text-[#FF6B35] transition-colors">
          <LayoutDashboard size={20} />
          <span className="text-xs">总览</span>
        </button>
        <button onClick={() => navigate('/checkin')} className="flex flex-col items-center gap-1 text-[#1A2E4A]/40 hover:text-[#FF6B35] transition-colors">
          <CheckCircle size={20} />
          <span className="text-xs">打卡</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-[#FF6B35]">
          <Calendar size={20} />
          <span className="text-xs font-medium">记录</span>
        </button>
      </div>
    </div>
  );
}
