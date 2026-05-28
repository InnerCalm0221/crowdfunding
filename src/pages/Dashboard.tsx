import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckCircle, Calendar, LogOut } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { USERS, INITIAL_FUNDS } from '../../shared/data';

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentUserId, records, fetchRecords, getSummary, logout } = useStore();
  const summary = getSummary();
  const currentUser = USERS.find(u => u.id === currentUserId);

  useEffect(() => {
    if (!currentUserId) { navigate('/'); return; }
    fetchRecords();
  }, [currentUserId, navigate, fetchRecords]);

  if (!currentUser) return null;

  const percentage = Math.min((summary.totalRaised / summary.target) * 100, 100);
  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecords = records.filter(r => r.date === todayStr);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen bg-[#FFF8F0] pb-20">
      <div className="bg-white/80 backdrop-blur-sm sticky top-0 z-10 px-4 py-3 flex items-center justify-between border-b border-[#FF6B35]/10">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{currentUser.emoji}</span>
          <span className="font-semibold text-[#1A2E4A]">{currentUser.name}</span>
        </div>
        <button onClick={handleLogout} className="p-2 text-[#1A2E4A]/60 hover:text-[#FF6B35] transition-colors">
          <LogOut size={20} />
        </button>
      </div>

      <div className="flex flex-col items-center pt-8 pb-6">
        <div className="relative">
          <svg width="200" height="200" className="transform -rotate-90">
            <circle cx="100" cy="100" r="80" stroke="#e5e7eb" strokeWidth="12" fill="none" />
            <circle cx="100" cy="100" r="80" stroke="#FF6B35" strokeWidth="12" fill="none"
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-[#1A2E4A]">¥{summary.totalRaised.toLocaleString()}</span>
            <span className="text-sm text-[#1A2E4A]/60">目标 ¥{summary.target.toLocaleString()}</span>
            <span className="text-xs text-[#FF6B35] font-medium mt-1">{percentage.toFixed(1)}%</span>
          </div>
        </div>
        <p className="text-xs text-[#1A2E4A]/40 mt-2">含初始资金 ¥{INITIAL_FUNDS.toLocaleString()}</p>
      </div>

      <div className="px-4 mb-4">
        <h2 className="text-sm font-medium text-[#1A2E4A]/60 mb-2">今日打卡状态</h2>
        <div className="grid grid-cols-3 gap-3">
          {USERS.map(user => {
            const userToday = todayRecords.filter(r => r.userId === user.id);
            const todayAmount = userToday.reduce((sum, r) => sum + r.amount, 0);
            const hasChecked = userToday.length > 0;
            return (
              <div key={user.id} className={`bg-white rounded-xl p-3 text-center border ${hasChecked ? 'border-green-200 bg-green-50/50' : 'border-gray-100'}`}>
                <span className="text-2xl">{user.emoji}</span>
                <div className="text-xs font-medium text-[#1A2E4A] mt-1">{user.name}</div>
                <div className={`text-xs mt-1 ${hasChecked ? 'text-green-600' : 'text-gray-400'}`}>
                  {hasChecked ? `+¥${todayAmount}` : '未打卡'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="px-4">
        <h2 className="text-sm font-medium text-[#1A2E4A]/60 mb-2">成员贡献</h2>
        <div className="space-y-3">
          {summary.memberSummaries.map(ms => {
            const user = USERS.find(u => u.id === ms.userId)!;
            const pct = Math.min((ms.raised / ms.target) * 100, 100);
            return (
              <div key={ms.userId} className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{user.emoji}</span>
                    <span className="font-medium text-[#1A2E4A]">{user.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-[#FF6B35]">¥{ms.raised.toLocaleString()}</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#FF6B35] to-[#FFB800] rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
                <div className="text-xs text-[#1A2E4A]/40 mt-1 text-right">目标 ¥{ms.target.toLocaleString()}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-2 flex justify-around">
        <button className="flex flex-col items-center gap-1 text-[#FF6B35]">
          <LayoutDashboard size={20} />
          <span className="text-xs font-medium">总览</span>
        </button>
        <button onClick={() => navigate('/checkin')} className="flex flex-col items-center gap-1 text-[#1A2E4A]/40 hover:text-[#FF6B35] transition-colors">
          <CheckCircle size={20} />
          <span className="text-xs">打卡</span>
        </button>
        <button onClick={() => navigate('/records')} className="flex flex-col items-center gap-1 text-[#1A2E4A]/40 hover:text-[#FF6B35] transition-colors">
          <Calendar size={20} />
          <span className="text-xs">记录</span>
        </button>
      </div>
    </div>
  );
}
