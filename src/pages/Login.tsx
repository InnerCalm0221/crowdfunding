import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { USERS } from '../../shared/data';

export default function Login() {
  const navigate = useNavigate();
  const setCurrentUser = useStore(s => s.setCurrentUser);

  const handleSelect = (userId: string) => {
    setCurrentUser(userId);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#FFF8F0] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#1A2E4A] mb-2">📷 摄影设备众筹打卡</h1>
          <p className="text-[#1A2E4A]/60">选择你的身份开始打卡</p>
        </div>
        <div className="space-y-4">
          {USERS.map(user => (
            <button
              key={user.id}
              onClick={() => handleSelect(user.id)}
              className="w-full bg-white rounded-2xl p-6 shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 flex items-center gap-4 border border-[#FF6B35]/10"
            >
              <span className="text-4xl">{user.emoji}</span>
              <div className="text-left">
                <div className="text-xl font-semibold text-[#1A2E4A]">{user.name}</div>
                <div className="text-sm text-[#FF6B35]">目标：¥{user.target.toLocaleString()}</div>
              </div>
            </button>
          ))}
        </div>
        <p className="text-center text-xs text-[#1A2E4A]/40 mt-6">家庭众筹目标：¥9,000</p>
      </div>
    </div>
  );
}
