import { useEffect, useState } from 'react';
import { RoleSwitcherHarness } from '../../src/components/RoleSwitcherHarness';
import { useMockAuthStore } from '../../src/stores/useMockAuthStore';
import './index.css';

// -----------------------------------------------------
// 1. 실제 유저 데이터를 가져오는 함수 (서버 API 통신 가정)
// -----------------------------------------------------
const fetchRealUser = async () => {
  // 실제로는 axios.get('/api/me') 등을 호출합니다.
  // 테스트를 위해 의도적으로 느리게(0.5초) 동작하도록 만듦.
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        name: '진짜 로그인 유저',
        role: 'User',
        institution: 'default_org',
        profileImg: '👤',
      });
    }, 500);
  });
};

// -----------------------------------------------------
// 2. 전역 Auth Provider 훅 (실전 적용 패턴)
// -----------------------------------------------------
function useAuth() {
  const [realUser, setRealUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // 패키지에서 상태 가져오기
  const { isActive, role, institutionCode } = useMockAuthStore();

  useEffect(() => {
    // 앱 진입 시 실제 유저 데이터 로드
    fetchRealUser().then((data) => {
      setRealUser(data);
      setIsLoading(false);
    });
  }, []);

  // [핵심 로직] 하네스가 켜져있으면 Mock 데이터를 반환, 아니면 진짜 유저 반환!
  if (isActive) {
    return {
      isLoading: false,
      isLoggedIn: true,
      user: {
        name: `[Mock] ${role} 테스트 계정`,
        role: role,
        institution: institutionCode,
        profileImg: '🤖', // 가짜 계정 표시
      }
    };
  }

  return {
    isLoading,
    isLoggedIn: !!realUser,
    user: realUser,
  };
}

// -----------------------------------------------------
// 3. 앱 컴포넌트
// -----------------------------------------------------
function App() {
  // 앱 내의 모든 컴포넌트는 오직 useAuth() 만 호출합니다.
  const { user, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        
        {/* 상단 네비게이션 헤더 */}
        <header className="bg-slate-900 text-white p-6 flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-tight">🚀 My App (Demo)</h1>
          <div className="flex items-center gap-3">
            {isLoading ? (
              <span className="text-slate-400 text-sm">로딩중...</span>
            ) : (
              <>
                <span className="text-2xl">{user.profileImg}</span>
                <div className="text-right">
                  <div className="text-sm font-semibold">{user.name}</div>
                  <div className="text-xs text-slate-300 bg-slate-800 px-2 rounded-full inline-block mt-1">
                    {user.role} ({user.institution})
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        {/* 본문 영역 - 권한에 따른 UI 분기 처리 */}
        <main className="p-8 space-y-6">
          <section className="bg-blue-50 border border-blue-100 p-5 rounded-xl">
            <h2 className="text-lg font-bold text-blue-900 mb-2">공지사항 (전체 공개)</h2>
            <p className="text-blue-700 text-sm">이 영역은 누구나 볼 수 있습니다. 현재 권한에 따라 아래 패널이 다르게 표시됩니다.</p>
          </section>

          {/* 권한별 UI */}
          {user?.role === 'Admin' && (
            <section className="bg-red-50 border border-red-200 p-5 rounded-xl animate-in fade-in slide-in-from-bottom-2">
              <h2 className="text-lg font-bold text-red-900 mb-2">👑 시스템 관리자 전용 대시보드</h2>
              <p className="text-red-700 text-sm">최상위 관리자(Admin)에게만 노출되는 기밀 영역입니다. 서버 설정 및 모든 유저 데이터를 열람할 수 있습니다.</p>
              <button className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg shadow-sm hover:bg-red-700 font-medium text-sm">
                시스템 초기화
              </button>
            </section>
          )}

          {user?.role === 'Manager' && (
            <section className="bg-purple-50 border border-purple-200 p-5 rounded-xl animate-in fade-in slide-in-from-bottom-2">
              <h2 className="text-lg font-bold text-purple-900 mb-2">📊 소속 기관({user?.institution}) 매니저 화면</h2>
              <p className="text-purple-700 text-sm">해당 기관의 매니저 권한입니다. 콘텐츠 승인 및 통계 데이터를 열람할 수 있습니다.</p>
              <button className="mt-4 bg-purple-600 text-white px-4 py-2 rounded-lg shadow-sm hover:bg-purple-700 font-medium text-sm">
                통계 다운로드
              </button>
            </section>
          )}

          {user?.role === 'User' && (
            <section className="bg-green-50 border border-green-200 p-5 rounded-xl animate-in fade-in slide-in-from-bottom-2">
              <h2 className="text-lg font-bold text-green-900 mb-2">👋 일반 사용자 화면</h2>
              <p className="text-green-700 text-sm">서비스를 이용하는 일반 사용자 화면입니다. 내 정보 수정 및 기본 기능을 사용할 수 있습니다.</p>
            </section>
          )}

          {user?.role === 'Guest' && (
            <section className="bg-slate-100 border border-slate-200 p-5 rounded-xl text-center">
              <h2 className="text-lg font-bold text-slate-600 mb-2">로그인이 필요합니다</h2>
              <p className="text-slate-500 text-sm mb-4">일부 기능은 로그인 후 이용할 수 있습니다.</p>
              <button className="bg-slate-900 text-white px-6 py-2 rounded-lg font-medium text-sm">
                로그인 하러가기
              </button>
            </section>
          )}
        </main>
      </div>
      
      {/* 하네스 컴포넌트 마운트 */}
      <RoleSwitcherHarness />
    </div>
  );
}

export default App;
