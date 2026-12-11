# FSD-Lite 폴더와 파일 구조

이 저장소에서는 Next.js App Router가 라우팅과 페이지 조합을 맡는다. FSD의 레이어 중 실제 책임이 생긴 레이어만 사용한다. 다음은 이 프로젝트의 배치 기준이다. 현재 파일 위치는 [프로젝트 README](../../README.md)에 있다.

```text
src/
  app/                         # page.tsx, layout.tsx, not-found.tsx, 전역 테마 연결
  widgets/
    space-expedition/          # 항해 지도, 조종석, 지표 탐사
      ui/
      lib/                     # 이 장면에서만 쓰는 Three.js 카메라와 렌더러
      index.ts
  features/
    survey-log/                # 현장 기록 검증과 로컬 저장소
      model/
      index.ts
  entities/
    planet/                    # 태양계 천체 타입, 정적 목록, 조회
  shared/
    ui/                        # 공통화 기준을 충족한 프로젝트 UI
    theme/                     # Astryx 공통 테마 원본
    lib/                       # 도메인 지식 없이 재사용하는 순수 함수
```

## 파일을 어디에 둘까

| 책임 | 현재 위치 |
| --- | --- |
| 항해 지도와 조종석의 라우트 | `app/page.tsx`, `app/expedition/page.tsx` |
| 조작과 계기판, 비행·착륙·도보 상태 전환 | `widgets/space-expedition/ui`, `model` |
| 행성과 지표 생성, 카메라 추적, GPU 자원 해제 | `widgets/space-expedition/lib` |
| 행성별 탐사 기록 조회와 저장 | `features/survey-log/model` |
| 천체 목록과 목적지 조회 | `entities/planet/model` |

슬라이스는 사용자 행동이나 도메인 이름으로 짓는다. 그 안에서 화면은 `ui/`, 상태·검증·계산은 `model/`에 둔다. 폴더는 넣을 파일이 생길 때 만든다. 컴포넌트 파일은 `PascalCase.tsx`, 일반 모듈은 `kebab-case.ts`, 라우트 파일은 Next.js 파일명을 따른다.

## import 방향

- 의존 방향은 `app → widgets → features → entities → shared`다. 상위 레이어는 필요한 하위 레이어를 바로 참조할 수 있다.
- 다른 슬라이스에서 사용할 항목은 해당 슬라이스의 `index.ts`에 이름을 명시해 내보낸다. 외부에서는 `@/entities/planet`처럼 공개 경로를, 내부에서는 상대 경로를 쓴다.
- 같은 레이어의 두 기능을 연결할 때는 상위 위젯이 값을 전달한다. 예를 들어 탐사 기록 기능은 좌표와 행성 ID를 반환하고, 위젯은 그 좌표에 깃발을 배치한다.
- 기존 파일은 해당 기능을 작업할 때 이동한다. 구조 변경 후에도 목적지 선택·비행·착륙·탐사 일지의 동작을 확인한다.

레이어와 슬라이스 용어는 [Feature-Sliced Design의 레이어 설명](https://feature-sliced.design/docs/reference/layers)을 따른다.
