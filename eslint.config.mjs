import { defineConfig, globalIgnores } from "eslint/config";
import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

export default defineConfig([
  ...coreWebVitals,
  ...typescript,
  globalIgnores([".next/**", "out/**", "src/shared/theme/built/**", "next-env.d.ts"]),
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "arrow-body-style": ["error", "always"],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "no-restricted-syntax": [
        "error",
        {
          selector: "IfStatement > :not(BlockStatement).consequent",
          message: "if 본문은 중괄호로 감싸세요.",
        },
        {
          selector: "IfStatement > IfStatement.alternate",
          message: "else if 대신 앞 조건에서 반환한 뒤 다음 조건을 검사하세요.",
        },
        {
          selector: "IfStatement > BlockStatement.consequent[body.length=0], IfStatement > BlockStatement.consequent > :not(ReturnStatement):last-child",
          message: "if 블록을 return으로 마무리하세요.",
        },
      ],
    },
  },
]);
