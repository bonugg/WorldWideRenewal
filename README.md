# WorldWideRenewal

WorldChatProjectReact의 지구본 홈 화면을 Next.js App Router와 TypeScript로 옮긴 로컬 실행용 프로젝트입니다. 원본의 로고, 지구·구름 텍스처, 우주 배경과 도시 좌표를 사용합니다.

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

- 지구본을 드래그하면 회전하고 휠 또는 두 손가락으로 확대·축소할 수 있습니다.
- 국가를 고르면 원본에 등록된 해당 도시로 시점이 이동하고 위치 마커와 좌표가 바뀝니다.
- WebGL을 사용할 수 없는 환경에서는 같은 좌표를 2D 지도에 표시합니다.

로그인·회원가입·OAuth, 친구 및 프로필 관리, 실시간 채팅·번역·파일 전송, 음성·영상 통화 등 외부 서비스나 백엔드에 의존하는 기능은 이 버전의 범위에서 제외했습니다.

## 코드 구조

| 경로 | 역할 |
| --- | --- |
| `src/app` | 홈과 404 라우트, 레이아웃과 전역 스타일 |
| `src/components/Explorer.tsx` | 국가 선택과 도시 정보 |
| `src/components/Globe.tsx` | 지구본 초기화와 2D 대체 화면 |
| `src/lib/create-globe.ts` | Three.js 장면, 궤도 조작과 도시 포커스 |
| `src/lib/countries.ts` | 국가와 도시의 정적 데이터 |
| `public/images` | 로고, 해상도를 조정한 지구·구름·우주 이미지 |

## 검증 및 프로덕션 실행

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

원본 기준 커밋은 [WorldChatProjectReact 4a9f7b5](https://github.com/bonugg/WorldChatProjectReact/tree/4a9f7b539573a9391f3ae9983660f9f20d660ce2/srcapp)입니다.
