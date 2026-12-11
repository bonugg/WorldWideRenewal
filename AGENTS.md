## 프로젝트 개발 규칙

작업 전에 변경 범위에 해당하는 문서를 읽고 적용한다. 기존 기능을 리팩토링할 때는 로컬 실행과 현재 사용자 동작을 보존한다.

- [FSD-Lite 폴더와 파일 구조](docs/convention/fsd.md)
- [컴포넌트 배치와 공통화 기준](docs/convention/components.md)
- [Astryx 컴포넌트와 공통 테마](docs/convention/design-system.md)
- [TypeScript, FxTS와 조건문 규칙](docs/convention/code-style.md)

매 커밋 전에 [Git 커밋 규칙](docs/convention/git-commit.md)을 읽고 현재 브랜치에서 `git pull origin <현재 브랜치명>`을 실행한 뒤, 문서의 형식에 맞춰 커밋한다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
