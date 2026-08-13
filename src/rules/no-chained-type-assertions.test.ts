import { noChainedTypeAssertionsRule } from "./no-chained-type-assertions.js";
import { ruleTester } from "../test/rule-tester.js";

const error = { messageId: "chained" as const };

ruleTester.run("no-chained-type-assertions", noChainedTypeAssertionsRule, {
  valid: [
    "const user = input as User;",
    "const user = <User>input;",
    "const value = input as const;",
    "const value = (input as const);",
    "const value = (input as const) as const;",
    "const value = ((input as const) as const);",
    "const user = (input as User);",
  ],
  invalid: [
    {
      code: "const user = input as object as User;",
      errors: [error],
    },
    {
      code: "const user = (input as object) as User;",
      errors: [error],
    },
    {
      code: "const user = ((input as object) as User);",
      errors: [error],
    },
    {
      code: "const user = <User><object>input;",
      errors: [error],
    },
    {
      code: "const user = input as unknown as User as Admin;",
      errors: [error],
    },
    {
      code: "const user = (input as const) as User;",
      errors: [error],
    },
  ],
});
