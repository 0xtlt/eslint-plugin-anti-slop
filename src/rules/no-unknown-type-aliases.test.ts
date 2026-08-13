import { noUnknownTypeAliasesRule } from "./no-unknown-type-aliases.js";
import { ruleTester } from "../test/rule-tester.js";

const error = { messageId: "unknownAlias" as const };

ruleTester.run("no-unknown-type-aliases", noUnknownTypeAliasesRule, {
  valid: [
    "type User = { id: string };",
    "type ExternalValue = string | number;",
    "type Box<T> = T;",
    "type Result = unknown | string;",
    "interface Owner { readonly cause: unknown }",
    "type Json = string | number | boolean | null;",
  ],
  invalid: [
    {
      code: "type ExternalValue = unknown;",
      errors: [{ ...error, data: { alias: "ExternalValue" } }],
    },
    {
      code: "type ExternalValue = (unknown);",
      errors: [{ ...error, data: { alias: "ExternalValue" } }],
    },
    {
      code: "type A = unknown; type B = A;",
      errors: [
        { ...error, data: { alias: "A" } },
        { ...error, data: { alias: "B" } },
      ],
    },
    {
      code: "export type ExternalValue = unknown;",
      errors: [{ ...error, data: { alias: "ExternalValue" } }],
    },
  ],
});
