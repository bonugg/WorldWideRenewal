# FSD-Lite 폴더와 파일 구조

이 저장소에서는 Next.js App Router가 라우팅과 페이지 조합을 맡는다. FSD의 레이어 중 실제 책임이 생긴 레이어만 사용한다. 다음은 이 프로젝트의 배치 기준이다. 현재 파일 위치는 [프로젝트 README](../../README.md)에 있다.

```text
src/
  app/                         # page.tsx, layout.tsx, not-found.tsx, 전역 테마 연결
  widgets/
    world-explorer/            # 사이드바, 지구본, 계정 패널을 한 화면으로 조합
      ui/
      lib/                     # 이 장면에서만 쓰는 Three.js 카메라와 렌더러
      index.ts
  features/
    account-form/              # 로그인·가입 입력, 검증, 아이디 기억
      ui/
      model/
      index.ts
    explore-country/           # 국가 선택과 선택 이벤트
  entities/
    country/                   # 국가 타입, 정적 목록, 코드로 조회하는 함수
  shared/
    ui/                        # 공통화 기준을 충족한 프로젝트 UI
    theme/                     # Astryx 공통 테마 원본
    lib/                       # 도메인 지식 없이 재사용하는 순수 함수
```

## 파일을 어디에 둘까

| 마이그레이션 전 파일의 책임 | 현재 위치 |
| --- | --- |
| 홈 라우트의 진입점 | `app/page.tsx`에서 `WorldExplorer` 조합 |
| `Explorer.tsx`의 메뉴와 카메라 전환 연결 | `widgets/world-explorer` |
| `Globe.tsx`, `create-globe.ts`, `space-scene.ts`의 렌더링과 자원 해제 | `widgets/world-explorer/ui/`와 `lib/` |
| `AccountPanel.tsx`의 폼과 입력 검증 | `features/account-form/ui/`와 `model/` |
| `countries.ts`의 국가 타입과 목록 | `entities/country/model/` |

슬라이스는 사용자 행동이나 도메인 이름으로 짓는다. 그 안에서 화면은 `ui/`, 상태·검증·계산은 `model/`에 둔다. 폴더는 넣을 파일이 생길 때 만든다. 컴포넌트 파일은 `PascalCase.tsx`, 일반 모듈은 `kebab-case.ts`, 라우트 파일은 Next.js 파일명을 따른다.

## import 방향

- 의존 방향은 `app → widgets → features → entities → shared`다. 상위 레이어는 필요한 하위 레이어를 바로 참조할 수 있다.
- 다른 슬라이스에서 사용할 항목은 해당 슬라이스의 `index.ts`에 이름을 명시해 내보낸다. 외부에서는 `@/entities/country`처럼 공개 경로를, 내부에서는 상대 경로를 쓴다.
- 같은 레이어의 두 기능을 연결할 때는 상위 위젯이 값을 전달한다. 예를 들어 국가 선택 기능은 선택한 국가를 콜백으로 전달하고, 지구본 이동은 위젯이 지시한다. 이렇게 하면 국가 선택이 Three.js에 의존하지 않는다.
- 기존 파일은 해당 기능을 작업할 때 이동한다. 구조 변경 후에도 홈·로그인·회원가입의 카메라 전환과 로컬 전용 동작을 확인한다.

레이어와 슬라이스 용어는 [Feature-Sliced Design의 레이어 설명](https://feature-sliced.design/docs/reference/layers)을 따른다.
