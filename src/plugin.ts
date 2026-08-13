import type { ESLint, Linter } from "eslint";
import tsParser from "@typescript-eslint/parser";

import { noChainedTypeAssertionsRule } from "./rules/no-chained-type-assertions.js";
import { noConditionalEmptyObjectSpreadRule } from "./rules/no-conditional-empty-object-spread.js";
import { noKnownValueWideningRule } from "./rules/no-known-value-widening.js";
import { noObjectParametersRule } from "./rules/no-object-parameters.js";
import { noRuntimeTypeofRule } from "./rules/no-runtime-typeof.js";
import { noForbiddenTermInSymbolNamesRule } from "./rules/no-shape-in-symbol-names.js";
import { noUnknownParametersRule } from "./rules/no-unknown-parameters.js";
import { noUnknownTypeAliasesRule } from "./rules/no-unknown-type-aliases.js";
import { noUnsafeDictionaryTypeRule } from "./rules/no-unsafe-dictionary-type.js";
import { noWidenThenAssertRule } from "./rules/no-widen-then-assert.js";

export const rules = {
  "no-chained-type-assertions": noChainedTypeAssertionsRule,
  "no-conditional-empty-object-spread": noConditionalEmptyObjectSpreadRule,
  "no-known-value-widening": noKnownValueWideningRule,
  "no-object-parameters": noObjectParametersRule,
  "no-runtime-typeof": noRuntimeTypeofRule,
  "no-shape-in-symbol-names": noForbiddenTermInSymbolNamesRule,
  "no-unknown-parameters": noUnknownParametersRule,
  "no-unknown-type-aliases": noUnknownTypeAliasesRule,
  "no-unsafe-dictionary-type": noUnsafeDictionaryTypeRule,
  "no-widen-then-assert": noWidenThenAssertRule,
} as const;

const recommendedRuleSettings = {
  "anti-slop/no-chained-type-assertions": "error",
  "anti-slop/no-conditional-empty-object-spread": "error",
  "anti-slop/no-known-value-widening": "error",
  "anti-slop/no-object-parameters": "error",
  "anti-slop/no-runtime-typeof": "error",
  "anti-slop/no-shape-in-symbol-names": "error",
  "anti-slop/no-unknown-parameters": "error",
  "anti-slop/no-unknown-type-aliases": "error",
  "anti-slop/no-unsafe-dictionary-type": "error",
  "anti-slop/no-widen-then-assert": "error",
} satisfies Linter.RulesRecord;

export const plugin = {
  meta: {
    name: "eslint-plugin-anti-slop",
    version: "0.1.0",
    namespace: "anti-slop",
  },
  configs: {} as Record<string, Linter.Config[]>,
  rules: rules as unknown as ESLint.Plugin["rules"],
} satisfies ESLint.Plugin;

const recommended: Linter.Config = {
  name: "anti-slop/recommended",
  plugins: {
    "anti-slop": plugin,
  },
  languageOptions: {
    parser: tsParser,
  },
  rules: recommendedRuleSettings,
};

Object.assign(plugin.configs, {
  recommended: [recommended],
});

export default plugin;
