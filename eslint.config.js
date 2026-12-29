// Flat config (ESLint 9+). Tradução direta do .eslintrc.json anterior:
// mesmos plugins, mesmas regras, mesmos overrides — nada foi afrouxado nem endurecido aqui.
import js from "@eslint/js";
import globals from "globals";
import tseslint from "@typescript-eslint/eslint-plugin";
import tsparser from "@typescript-eslint/parser";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";
import importPlugin from "eslint-plugin-import";
import prettier from "eslint-config-prettier";

export default [
  {
    ignores: [
      "dist/**",
      "build/**",
      "coverage/**",
      "node_modules/**",
      "**/*.min.js",
      "**/*.min.css",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.{mjs,cjs}"],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.es2022,
      },
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsparser,
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
        ...globals.es2022,
        ...globals.node,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
      react,
      "react-hooks": reactHooks,
      "jsx-a11y": jsxA11y,
      import: importPlugin,
    },
    settings: {
      react: { version: "detect" },
    },
    rules: {
      ...tseslint.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,

      // Regras do .eslintrc.json original
      "react/react-in-jsx-scope": "off",
      // prop-types n?o se aplica a TypeScript: os tipos j? validam as props.
      // Recomenda??o oficial do typescript-eslint (mesma l?gica do no-undef abaixo).
      "react/prop-types": "off",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      "import/order": [
        "error",
        { groups: ["builtin", "external", "internal", "parent", "sibling", "index"] },
      ],
      "no-console": ["warn", { allow: ["warn", "error"] }],

      // no-undef é ruído em TypeScript: o compilador já cobre isso, e a regra
      // não conhece os tipos globais do TS. Recomendação oficial do typescript-eslint.
      "no-undef": "off",
    },
  },
  // E146 — Blindagem do padrão visual. A auditoria encontrou 294 cores soltas
  // (bg-slate-500, text-red-600...) e 94 tamanhos de letra avulsos (text-[13px]).
  // Esses utilitários saem do tema e quebram no tema escuro; a partir daqui nenhum
  // arquivo novo pode introduzi-los. O que já existe continua congelado no
  // scripts/ci/eslint-baseline.json — o gate (node scripts/ci/lint-ratchet.mjs) só
  // reprova ocorrência nova. Ver docs/auditoria-design/PADRAO-ALVO.md.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      "src/test/**",
      "src/**/*.test.{ts,tsx}",
      "src/**/*.spec.{ts,tsx}",
      "src/**/__tests__/**",
    ],
    rules: {
      // As classes do Tailwind aparecem em texto, template literal e className.
      // A regra olha o conteúdo das strings, não o nome do arquivo.
      "no-restricted-syntax": [
        "error",
        {
          selector: String.raw`Literal[value=/\b(?:bg|text|border|ring|from|via|to|fill|stroke|divide|outline|accent|caret|decoration|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|blue|sky|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\b/]`,
          message:
            "Cor solta do Tailwind. Use as cores do tema (primary, secondary, success, warning, destructive, muted, card, popover) — ver docs/auditoria-design/PADRAO-ALVO.md.",
        },
        {
          selector: String.raw`TemplateElement[value.raw=/\b(?:bg|text|border|ring|from|via|to|fill|stroke|divide|outline|accent|caret|decoration|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|blue|sky|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\b/]`,
          message:
            "Cor solta do Tailwind. Use as cores do tema (primary, secondary, success, warning, destructive, muted, card, popover) — ver docs/auditoria-design/PADRAO-ALVO.md.",
        },
        {
          selector: String.raw`Literal[value=/\btext-\[[0-9.]+(?:px|rem)\]/]`,
          message:
            "Tamanho de letra avulso. Use a escala do tema (text-2xs, text-xs, text-sm, text-base, text-lg, text-xl, text-2xl) — ver docs/auditoria-design/PADRAO-ALVO.md.",
        },
        {
          selector: String.raw`TemplateElement[value.raw=/\btext-\[[0-9.]+(?:px|rem)\]/]`,
          message:
            "Tamanho de letra avulso. Use a escala do tema (text-2xs, text-xs, text-sm, text-base, text-lg, text-xl, text-2xl) — ver docs/auditoria-design/PADRAO-ALVO.md.",
        },
      ],
    },
  },
  prettier,
];
