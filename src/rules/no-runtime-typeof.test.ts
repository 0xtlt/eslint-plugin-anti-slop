import { noRuntimeTypeofRule } from "./no-runtime-typeof.js";
import { ruleTester } from "../test/rule-tester.js";

const error = { messageId: "runtimeTypeof" as const };

ruleTester.run("no-runtime-typeof", noRuntimeTypeofRule, {
  valid: [
    'if (input === "string") { useName(input); }',
    "if (isString(input)) { useName(input); }",
    "const kind = input.constructor;",
  ],
  invalid: [
    {
      code: 'if (typeof input === "string") { useName(input); }',
      errors: [error],
    },
    {
      code: "const kind = typeof input;",
      errors: [error],
    },
    {
      code: 'return typeof value === "number";',
      errors: [error],
    },
  ],
});
