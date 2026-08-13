import { noForbiddenTermInSymbolNamesRule } from "./no-shape-in-symbol-names.js";
import { ruleTester } from "../test/rule-tester.js";

const error = { messageId: "forbiddenSymbolName" as const };

ruleTester.run("no-shape-in-symbol-names", noForbiddenTermInSymbolNamesRule, {
  valid: [
    "interface User { id: string }",
    "const user = { id: '1' };",
    "function createUser() {}",
    "class Account {}",
    "class Account { #id = 1; }",
  ],
  invalid: [
    {
      code: "interface UserShape { id: string }",
      errors: [{ ...error, data: { name: "UserShape" } }],
    },
    {
      code: "const shape = 1;",
      errors: [{ ...error, data: { name: "shape" } }],
    },
    {
      code: "const SHAPE = 1;",
      errors: [{ ...error, data: { name: "SHAPE" } }],
    },
    {
      code: "function getShape() {}",
      errors: [{ ...error, data: { name: "getShape" } }],
    },
    {
      code: "class UserShape {}",
      errors: [{ ...error, data: { name: "UserShape" } }],
    },
    {
      code: "const obj = { shape: 1 };",
      errors: [{ ...error, data: { name: "shape" } }],
    },
    {
      code: "class Account { #shape = 1; }",
      errors: [{ ...error, data: { name: "shape" } }],
    },
    {
      code: "function Component() { return <Shape />; }",
      filename: "file.tsx",
      languageOptions: {
        parserOptions: {
          ecmaFeatures: { jsx: true },
        },
      },
      errors: [{ ...error, data: { name: "Shape" } }],
    },
  ],
});
