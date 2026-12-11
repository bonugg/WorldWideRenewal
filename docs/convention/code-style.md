# TypeScript와 함수형 로직

애플리케이션 코드는 TypeScript로 작성하고 현재의 `strict: true` 설정을 유지한다. JSX를 포함하면 `.tsx`, 순수 함수·타입·데이터는 `.ts`를 사용한다. 컴포넌트 props와 도메인의 경계에는 타입을 명시하고 내부 계산은 타입 추론을 활용한다. 외부에서 들어오는 불확실한 값은 `unknown`으로 받아 좁힌다.

## FxTS를 사용하는 범위

`@fxts/core`는 런타임 의존성으로 설치되어 있다. 조회·필터링·변환은 FxTS의 `find`, `filter`, `map` 등으로 작성하고, 여러 변환은 `pipe`로 입력부터 결과까지 읽히도록 연결한다. 입력 컬렉션을 변경하지 않고 결과를 반환한다. 지연 평가 결과는 배열이 필요한 경계에서만 `toArray`로 구체화한다. [FxTS 공식 저장소](https://github.com/marpple/FxTS)

예를 들어 국가는 정적 목록에서 찾고, 빈 코드와 미등록 코드는 모두 현재 앱의 미선택 값인 `null`로 돌려준다.

```ts
import { find } from "@fxts/core";
import type { Country } from "./countries";

export function findCountryByCode(
  countries: readonly Country[],
  code: string,
): Country | null {
  if (code === "") {
    return null;
  }

  return find((country) => country.code === code, countries) ?? null;
}
```

## 조건문과 early return

- 모든 `if` 본문은 한 줄이어도 `{}`로 감싸고 블록 안에서 `return`한다. 값을 돌려주지 않는 함수에서는 `return;`을 사용한다.
- `else if`는 사용하지 않는다. 예외·빈 입력·처리 불가 상태를 앞에서 각각 반환하고 정상 흐름은 마지막에 둔다.
- 조건 처리 뒤에도 반드시 실행해야 하는 작업이 있으면, 조건 판단을 작은 함수로 분리하고 호출부에서 후속 작업을 이어간다. 중괄호 규칙을 맞추려고 호출부까지 조기 종료해서 동작을 바꾸지 않는다.

## UI와 부수 효과의 경계

폼 검증과 다음 상태 계산은 기능의 `model/`에 둔다. React 이벤트에서 계산 결과를 받아 상태를 반영하고, 브라우저 저장소 접근은 아이디 기억 기능에 모은다. WebGL 렌더링·카메라 갱신·자원 해제는 장면 모듈이 담당한다. 이런 효과를 컬렉션 변환 콜백 안에 숨기지 않는다.

기존 코드를 옮길 때는 빈 값, 미등록 코드, 저장소 접근 실패처럼 이미 지원하던 경우의 결과까지 보존한다. 코드 변경은 관련 동작을 확인하고 `npm run typecheck`와 `npm run lint`로 검증한다. ESLint는 TypeScript 소스의 중괄호, 블록 끝의 반환문, `else if` 사용 여부도 검사한다.
