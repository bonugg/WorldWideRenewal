# WorldWideRenewal

WorldChatProjectReact의 비로그인 홈 화면을 Next.js App Router와 TypeScript로 옮긴 로컬 실행용 프로젝트입니다. 원본 로고와 텍스처로 왼쪽 사이드바, 오른쪽 3D 우주 장면과 계정 입력 패널을 구성합니다.

## 로컬 실행

Node.js 22.13 이상과 npm이 필요합니다.

```sh
git clone https://github.com/bonugg/WorldWideRenewal.git
cd WorldWideRenewal
npm ci
npm run dev
```

터미널에 표시된 로컬 주소를 엽니다. 기본 주소는 `http://127.0.0.1:3000`입니다. 의존성 설치 후에는 별도 백엔드, 인터넷 연결, 환경 변수 또는 API 키 없이 화면을 사용할 수 있습니다. 이미지도 로컬 파일에서 읽습니다.

## 화면과 조작

- **Home** 또는 로고를 누르면 지구로 돌아갑니다. 장면을 드래그해 회전하고 휠이나 두 손가락으로 확대·축소할 수 있습니다.
- **Login**은 화성, **SignUp**은 태양으로 이동하며 원본의 계정 입력 패널을 표시합니다. 입력은 브라우저에서 처리합니다. Remember Account를 선택하면 아이디만 이 기기에 저장하며, 체크를 해제하면 삭제합니다. 로그인·가입 제출, 중복 확인, Google OAuth는 비활성화되어 있습니다.
- 처음 열었을 때는 원본의 Home 복귀 시점을 사용합니다. 지구를 중심으로 위쪽에 화성과 태양, 아래쪽에 고리 행성이 보입니다. 같은 장면에 소행성 네 개와 별도 배치되어 있습니다.
- 사이드바의 국가 탐색에서 9개 국가 중 하나를 선택하면 해당 도시로 이동합니다. WebGL을 사용할 수 없는 환경에서는 2D 지도에 도시를 표시합니다.

친구·프로필 관리, 실시간 채팅·번역·파일 전송, 음성·영상 통화 등 백엔드가 필요한 기능은 포함하지 않습니다.

## 개발 규칙

아래 문서는 이후 구현과 리팩토링의 기준이다. FxTS와 Astryx는 각각 첫 로직·UI 적용 단계에서 도입한다.

- [FSD-Lite 폴더와 파일 구조](docs/convention/fsd.md)
- [컴포넌트 배치와 공통화 기준](docs/convention/components.md)
- [Astryx 컴포넌트와 공통 테마](docs/convention/design-system.md)
- [TypeScript, FxTS와 조건문 규칙](docs/convention/code-style.md)

## 현재 코드 구조

| 경로 | 역할 |
| --- | --- |
| `src/app` | 홈과 404 라우트, 레이아웃과 전역 스타일 |
| `src/components/Explorer.tsx` | 사이드바, 화면 전환과 국가 탐색 |
| `src/components/AccountPanel.tsx` | 로컬 로그인·가입 입력 화면 |
| `src/components/Globe.tsx` | 지구본 초기화와 2D 대체 화면 |
| `src/lib/create-globe.ts` | 카메라 전환, 궤도 조작과 렌더링 |
| `src/lib/space-scene.ts` | 원본 좌표에 배치한 천체, 광원, 별과 배경 |
| `src/lib/countries.ts` | 국가와 도시의 정적 데이터 |
| `public/images` | 원본 로고와 폼 이미지, 해상도를 조정한 우주·천체 텍스처 |

## 검증 및 프로덕션 실행

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

원본 기준 커밋은 [WorldChatProjectReact 4a9f7b5](https://github.com/bonugg/WorldChatProjectReact/tree/4a9f7b539573a9391f3ae9983660f9f20d660ce2/srcapp)입니다.
