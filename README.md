# Auth Permission Harness

프론트엔드 모노레포(Monorepo) 생태계에서 **사용자 권한(Role)과 소속 기관(Institution) 정보를 전역적으로 쉽게 모의(Mocking)하여 테스트**할 수 있도록 설계된 강력한 사내용/개발용 도구 패키지입니다.

기획자, 디자이너, 프론트엔드 개발자가 매번 여러 개의 테스트 계정으로 로그인/로그아웃하는 번거로운 과정 없이, 브라우저 화면 내에서 즉각적으로 다양한 권한 상태를 시뮬레이션할 수 있습니다.

---

## 🌟 왜 만들었나요? (Why this Harness?)

여러 개의 서비스(B2C 앱, B2B 어드민, 파트너 대시보드 등)를 개발하는 **모노레포(Monorepo) 환경**에서는 각 서비스마다 요구하는 권한과 인증 방식이 복잡하게 얽혀 있습니다. 
단일 하네스 패키지(`@repo/harness`)를 구축해 두면, 모노레포 내의 **어떤 프론트엔드 프로젝트든 상관없이 패키지를 의존성으로 추가하여 통일된 모의(Mock) 인증 환경을 제공**할 수 있습니다.

- 🧩 **모노레포 최적화**: 여러 웹 앱(admin-web, user-web 등)에 한 번만 주입하면 모두 동일한 Mock UI와 로직을 재사용합니다.
- ⚡️ **개발 생산성 극대화**: API가 완성되지 않았거나 세팅이 번거로운 인가(Authorization) 로직을 프론트엔드에서 버튼 클릭 하나로 우회할 수 있습니다.
- 🔒 **안전성**: `process.env.NODE_ENV === "development"` 환경에서만 렌더링되므로, 프로덕션 빌드 시에는 완전히 배제됩니다.

---

## 🚀 설치 방법

이 패키지는 모노레포(Turborepo, Nx, Yarn Workspaces 등) 내부 패키지로 구성되어 있습니다. 사용하고자 하는 앱의 `package.json`에 의존성을 추가하세요.

```json
{
  "dependencies": {
    "@repo/harness": "workspace:*"
  }
}
```

---

## 💻 실전 적용 패턴 (다양한 Use Cases)

이 하네스를 다양한 프론트엔드 환경 및 비즈니스 로직에 결합하여 사용하는 5가지 주요 패턴입니다.

### Case 1. 전역 Auth Provider에서 가로채기 (가장 권장됨 ⭐️)
가장 이상적인 패턴입니다. 프로젝트 내의 `useAuth` 훅이나 Context에서 이 하네스의 상태를 먼저 검사하여, Mock이 켜져 있으면 가짜 데이터를 반환합니다.

```tsx
// hooks/useAuth.ts
import { useMockAuthStore } from '@repo/harness';
import { useQuery } from '@tanstack/react-query';

export function useAuth() {
  const { isActive, role, institutionCode } = useMockAuthStore();
  const { data: realUser } = useQuery({ queryKey: ['user'], queryFn: fetchUser });

  // 하네스가 활성화되어 있다면 (Mock 상태라면)
  if (isActive) {
    return {
      isLoggedIn: true,
      user: { name: `[Mock] ${role}`, role, institutionCode }
    };
  }

  // 비활성화 상태라면 실제 서버 데이터 반환
  return { isLoggedIn: !!realUser, user: realUser };
}
```

### Case 2. API 헤더 (Axios / Fetch) 인터셉터에 주입
서버나 MSW(Mock Service Worker) 단에서도 가짜 권한을 인식해야 할 때, API 요청이 나가는 시점에 상태를 읽어 커스텀 헤더를 실어 보냅니다.

```typescript
// lib/api.ts
import axios from 'axios';
import { useMockAuthStore } from '@repo/harness';

const api = axios.create({ baseURL: 'https://api.example.com' });

api.interceptors.request.use((config) => {
  // 상태 관리자(Zustand)의 getState()를 사용해 React 컴포넌트 외부에서 접근
  const { isActive, role } = useMockAuthStore.getState();

  if (isActive) {
    config.headers['X-Mock-Role'] = role; // Mock API나 백엔드가 약속된 헤더를 인식하도록 처리
  } else {
    config.headers['Authorization'] = `Bearer ${getRealToken()}`;
  }

  return config;
});
```

### Case 3. UI/라우팅 조건부 렌더링에 직접 사용
간단한 프로젝트나 특정 컴포넌트 단위의 테스트를 진행할 때, 컴포넌트에서 직접 Store를 불러와 화면을 분기 처리할 수 있습니다.

```tsx
import { useMockAuthStore } from '@repo/harness';

function Dashboard() {
  const { isActive, role } = useMockAuthStore();

  if (isActive && role === 'Admin') {
    return <AdminDashboard />;
  }

  return <UserDashboard />;
}
```

### Case 4. Next.js (App Router) 환경 적용 가이드
Next.js의 Client Component를 위한 전역 Layout 설정 예시입니다. SSR(Server Side Rendering) 중에는 접근할 수 없으므로, 클라이언트 사이드 마운트 용도로 렌더링합니다.

```tsx
// app/layout.tsx
import { RoleSwitcherHarness } from '@repo/harness';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        {children}
        
        {/* 개발 모드에서만 화면 우측 하단에 설정 패널(톱니바퀴) 표시 */}
        {process.env.NODE_ENV === 'development' && <RoleSwitcherHarness />}
      </body>
    </html>
  );
}
```

### Case 5. Storybook 등 UI 테스트 환경에서 활용
Storybook의 글로벌 데코레이터(Decorator)에 마운트해두면, 스토리북 상에서도 버튼 하나로 여러 Role의 UI가 어떻게 변하는지 컴포넌트 단위로 쉽게 시각화하고 테스트할 수 있습니다.

```tsx
// .storybook/preview.tsx
import { RoleSwitcherHarness } from '@repo/harness';

export const decorators = [
  (Story) => (
    <>
      <Story />
      <RoleSwitcherHarness />
    </>
  ),
];
```

---

## 🛠 로컬 예제 실행 (Example Sandbox)

패키지가 잘 작동하는지 본 저장소 내부의 임시 Vite 환경에서 테스트해볼 수 있습니다.

```bash
cd example
npm install
npm run dev
```
브라우저에서 `http://localhost:5174` (포트 가변)에 접속한 뒤 우측 하단의 아이콘을 눌러 실시간으로 적용되는 패턴을 경험해 보세요!
