# Sol Atlas

태양계의 여덟 행성을 탐험하는 로컬 3D 비행 게임입니다. 항해 지도에서 목적지를 고르고 직접 우주선을 조종합니다. 수성·금성·지구·화성에서는 착륙과 도보 탐사를, 목성·토성·천왕성·해왕성에서는 근접 관측을 할 수 있습니다.

## 로컬 실행

Node.js 22.13 이상과 npm이 필요합니다.

```sh
git clone https://github.com/bonugg/WorldWideRenewal.git
cd WorldWideRenewal
npm ci
npm run dev
```

기본 주소는 `http://127.0.0.1:3000`입니다. 의존성을 설치한 뒤에는 인터넷 연결이나 API 키 없이 실행할 수 있습니다. 비행 장면에는 WebGL 2를 지원하는 브라우저가 필요합니다.

## 첫 화성 탐험

1. 항해 지도에서 화성을 선택하고 **탐험 시작**을 누릅니다. 출발할 때 기수는 선택한 행성을 향합니다.
2. **W**를 눌러 접근합니다. **Shift**를 함께 누르면 가속합니다. 표면까지 거리가 15km 이내일 때 **E**로 착륙 절차를 시작합니다.
3. 정면의 착륙장 중앙으로 전진하고 **F**로 하강합니다. 중앙에서 7m 이내, 고도 1.2m 이하에서 이동 키를 놓아 감속하고 **착륙** 버튼이 나타나면 **E**를 누릅니다.
4. **E**로 선외 활동을 시작합니다. 지표를 걸으며 **현장 기록**에서 장소에 이름을 붙이면 해당 위치에 깃발이 생깁니다. 우주선에서 5m 이내로 돌아와 **E**로 탑승한 뒤 **이륙**을 선택합니다.

| 조작 | 기능 |
| --- | --- |
| W / S 또는 ↑ / ↓ | 전진·후진 |
| A / D 또는 ← / → | 좌우 선회 |
| R / F | 상승·하강 |
| Shift | 우주 비행 가속 또는 도보 달리기 |
| E | 접근·착륙·관측·하선·재탑승 중 현재 가능한 행동 |
| 목적지 선택기 | 비행 중 새 목적지로 기수 정렬 |

터치 기기에서는 화면 조종 버튼을 길게 누릅니다. 탐사 일지는 이 브라우저에 최근 100건까지 보관하며, 항해 지도에서 다시 열 수 있습니다. 행성 크기와 거리는 플레이 시간에 맞춰 축소했고, 착륙지의 보행 구역은 게임에 맞게 평탄화했습니다.

## 영상과 모델

은하수 전천 사진과 행성별 지도를 프로젝트에 포함합니다. 화성과 지구의 지평선은 현장 촬영 파노라마로, 수성과 금성의 지형은 USGS 고도 자료로 표현합니다. 아폴로 착륙선과 Z-2 우주복은 NASA 모델을 웹용으로 최적화했습니다. 앱의 **영상 출처** 화면에서 원본 자료와 가공 방식을 확인할 수 있습니다.

## 개발

Next.js App Router와 TypeScript로 화면을 구성합니다. Three.js는 3D 모델과 지형을, Astryx와 Tailwind CSS v4는 계기판과 반응형 배치를 담당합니다. 데이터 조회와 변환에는 FxTS를 사용합니다.

| 경로 | 역할 |
| --- | --- |
| `src/app` | 항해 지도와 조종석 라우트, 공통 레이아웃 |
| `src/widgets/space-expedition` | 항해 지도, 조작 HUD, 비행 상태 전환, 3D 장면 |
| `src/features/survey-log` | 현장 기록 검증·저장·조회 |
| `src/entities/planet` | 천체 목록과 행성 정보 조회 |
| `src/shared/theme` | 공통 Astryx 테마와 생성물 |

테마 변경 후 `npm run theme:build`를 실행합니다. `npm run lint`, `npm run typecheck`, `npm run build`로 프로젝트를 검증하고 `npm start`로 프로덕션 빌드를 실행합니다.

- [FSD-Lite 폴더와 파일 구조](docs/convention/fsd.md)
- [컴포넌트 배치와 공통화 기준](docs/convention/components.md)
- [Astryx 컴포넌트와 공통 테마](docs/convention/design-system.md)
- [TypeScript, FxTS와 조건문 규칙](docs/convention/code-style.md)
- [Git 커밋 규칙](docs/convention/git-commit.md)
