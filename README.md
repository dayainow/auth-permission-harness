# @repo/harness (Auth Permission Harness)

모노레포 및 프론트엔드 환경에서 **사용자 권한(Role)과 소속 기관(Institution) 정보를 쉽게 모의(Mocking)하여 테스트**할 수 있도록 도와주는 개발용 도구 패키지입니다. 

실제 로그인 프로세스를 거치지 않고도 버튼 클릭만으로 관리자, 매니저, 일반 사용자 등 다양한 권한 상태를 시뮬레이션하여 UI 렌더링 및 접근 제어를 즉각적으로 테스트할 수 있습니다.

---

## 📦 주요 기능
- **직관적인 UI**: 브라우저 우측 하단에 렌더링되는 톱니바퀴 아이콘을 통해 설정 패널 제공
- **즉각적인 상태 전환**: Admin, Manager, User, Guest 등 역할을 실시간 변경 및 적용
- **지속성**: Zustand의 `persist` 미들웨어를 사용하여 새로고침 후에도 선택한 권한 상태가 유지됨
- **개발 환경 전용**: `NODE_ENV === "development"` 환경에서만 동작하도록 설계되어 안전함

---

## 🚀 설치 방법

이 패키지는 모노레포 내부 패키지로 구성되어 있습니다. 사용하고자 하는 앱(예: Next.js, Vite 등)의 `package.json`에 의존성을 추가하세요.

```json
{
  "dependencies": {
    "@repo/harness": "workspace:*" // 모노레포 설정에 맞게 경로/버전 지정
  }
}
```

---

## 💻 사용 가이드 (3가지 실전 패턴)

기존 비즈니스 로직을 최대한 건드리지 않고, 자연스럽게 Mocking 상태를 중간에 끼워 넣는 것이 핵심입니다.

### 1. 전역 Auth Provider에 끼워 넣기 (추천 ⭐️)
가장 권장되는 방식입니다. 프로젝트 내부에 이미 존재하는 커스텀 훅(`useAuth`, `useUser` 등) 내부에서 하네스 상태를 가로채도록(Intercept) 작성합니다.

```tsx
// hooks/useAuth.ts
import { useMockAuthStore } from '@repo/harness';
import { useQuery } from '@tanstack/react-query';

export function useAuth() {
  // 1. 하네스 패키지에서 현재 모의(Mock) 상태 가져오기
  const { isActive, role, institutionCode } = useMockAuthStore();

  // 2. 실제 서버 API에서 유저 정보 가져오기
  const { data: realUser } = useQuery({ queryKey: ['user'], queryFn: fetchUser });

  // 3. Mock이 켜져있다면 가짜 데이터를 만들어서 반환!
  if (isActive) {
    return {
      isLoggedIn: true,
      user: {
        name: `[Mock] ${role} 계정`,
        role: role,
        institution: institutionCode
      }
    };
  }

  // 4. Mock이 꺼져있다면 실제 서버 데이터를 반환
  return {
    isLoggedIn: !!realUser,
    user: realUser
  };
}
```
**효과**: 프로젝트 내의 수많은 화면 컴포넌트들은 유저가 가짜인지 진짜인지 알 필요 없이 기존 `const { user } = useAuth()` 코드 그대로 유지됩니다.

### 2. 컴포넌트 최상단에 하네스 마운트하기
설정 패널(UI)을 띄우기 위해 앱의 최상단 레이아웃 파일에 컴포넌트를 마운트합니다.

**Next.js (App Router) 예시:**
```tsx
// app/layout.tsx
import { RoleSwitcherHarness } from '@repo/harness';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        {children}
        
        {/* 개발 환경에서만 설정 패널이 표시됩니다 */}
        {process.env.NODE_ENV === 'development' && (
          <RoleSwitcherHarness />
        )}
      </body>
    </html>
  );
}
```

### 3. API 헤더에 Mock 상태 주입하기 (Axios/Fetch 연동)
백엔드 API나 MSW(Mock Service Worker)와 통신 시, 서버에서도 이 권한을 인식하게 하려면 API 인터셉터에서 상태를 읽어 헤더에 싣습니다.

```typescript
// lib/api.ts
import axios from 'axios';
import { useMockAuthStore } from '@repo/harness';

const api = axios.create({ baseURL: 'https://api.example.com' });

api.interceptors.request.use((config) => {
  // 컴포넌트 밖이므로 getState()로 읽어옵니다.
  const { isActive, role, institutionCode } = useMockAuthStore.getState();

  if (isActive) {
    // 백엔드 또는 MSW와 약속한 커스텀 헤더 주입
    config.headers['X-Mock-Role'] = role;
    config.headers['X-Mock-Institution'] = institutionCode;
  } else {
    // 실제 로그인 토큰 로직
    config.headers['Authorization'] = `Bearer ${getRealToken()}`;
  }

  return config;
});
```

---

## 🛠 로컬 예제 실행 방법 (Example App)

본 저장소 내부에 테스트용 임시 Vite 앱(`example`)이 구성되어 있습니다.

```bash
cd example
npm install
npm run dev
```
브라우저에서 `http://localhost:5174` (포트는 상황에 따라 다를 수 있음)에 접속하면 즉시 테스트 가능합니다.
