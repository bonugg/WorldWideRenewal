# Astryx 디자인 시스템

일반 UI는 Astryx 컴포넌트를 우선 사용한다. 공통 스타일의 기준은 `shared/theme/`에서 관리하고 앱 루트에서 한 번 적용한다. 원본의 어두운 사이드바, 황금색 강조, 로컬 폰트와 비활성 상태를 테마의 기준으로 삼는다.

## 디자인 변경을 적용할 곳

| 변경 요청 | 적용 위치 |
| --- | --- |
| 버튼 강조색, 입력 테두리, 포커스 링, 비활성 상태 | 공통 테마의 시맨틱 토큰과 해당 컴포넌트의 테마 설정 |
| 기본·보조 버튼처럼 같은 역할에 반복되는 시각적 차이 | 테마에 정의한 변형을 사용처에서 선택 |
| 데스크톱 사이드바 300px, 계정 패널 500px, 모바일 접힘과 배치 | 화면을 소유한 위젯 또는 기능의 레이아웃 스타일 |
| 행성 재질, 별 배경, 카메라 동작 | Three.js 장면 모듈 |

폼을 옮길 때는 `Button`, `TextInput`, `CheckboxInput`, `Selector`, `Field`를 먼저 확인한다. 화면별 CSS에서 Astryx 내부 선택자를 덮거나 컴포넌트마다 같은 색상 값을 복사하지 않는다. 테마 변경은 로그인·가입 양쪽에서 확인한다. 특히 비활성 버튼과 키보드 포커스는 원래의 동작과 식별성을 유지해야 한다.

## Tailwind CSS로 화면 배치하기

화면을 소유한 슬라이스의 JSX에서 Tailwind CSS v4 유틸리티로 간격·크기·정렬·반응형 상태를 작성한다. 예를 들어 계정 패널의 너비는 패널의 `w-full max-w-[31.25rem]`이 담당하고, 패널 안 입력 컨트롤의 공통 높이는 Astryx 테마가 담당한다.

- `src/app/globals.css`에서 Tailwind 테마와 유틸리티를 로드한다. 전역 초기화는 Astryx reset을 사용한다. Turbopack은 이 진입점에서 `src`의 TypeScript 파일을 스캔해 CSS를 생성한다.
- 브랜드 색은 `bg-surface`, `border-line`, `text-accent`처럼 Astryx 토큰을 참조하는 유틸리티를 쓴다. 새 공통 색상은 Astryx 테마에서 정의한다.
- 좁은 화면을 기본으로 두고 `compact-up:`, `form-wide:`, `desktop:`으로 기존 너비 경계인 24.375rem, 26.25rem, 45rem을 **초과할 때** 확장한다. `short-screen:`은 높이가 42.5rem 이하인 화면의 폼 간격에 사용한다.
- 상태에 따라 클래스가 달라지면 각 경우의 클래스 이름 전체를 소스에 쓴다. 지도 핀의 좌표처럼 실행 중 계산되는 값은 인라인 스타일로 전달하고, 포커스·모션 감소처럼 모든 화면에 적용할 규칙은 전역에서 관리한다.

## 이 저장소에서 테마 변경하기

1. `src/shared/theme/worldwide.ts`의 `defineTheme`에서 시맨틱 토큰이나 컴포넌트 변형을 수정한다. 예를 들어 사이드바 메뉴는 `Button`의 `navigation` 변형을 사용한다.
2. `npm run theme:build`로 생성한 `built/`의 스타일시트와 타입을 원본과 함께 반영한다. `npm run theme:build -- --check`로 생성물이 최신인지 확인할 수 있다.
3. `app/layout.tsx`가 로컬 폰트, Astryx 기본 스타일, `WorldWideTheme`을 한 번 연결한다. 화면 및 기능에서는 별도 테마 공급자를 추가하지 않는다.
4. 로그인·가입 화면에서 기본, 포커스, 오류, 비활성 상태를 확인한다. 입력 처리와 제출 차단은 기능 코드가 담당한다.

설치된 릴리스의 세부 설정은 `npx astryx docs use-a-theme`과 `npx astryx docs author-a-theme`에서 확인한다.
