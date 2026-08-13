import { noUnknownParametersRule } from "./no-unknown-parameters.js";
import { ruleTester } from "../test/rule-tester.js";

const error = { messageId: "unknownParameter" as const };

ruleTester.run("no-unknown-parameters", noUnknownParametersRule, {
  valid: [
    "function handle(cause: unknown) {}",
    "function handle(input: string) {}",
    "function handle(input: User) {}",
    "const handle = (cause: unknown) => {};",
    "type Handler = (cause: unknown) => void;",
    "function handle(input?: string) {}",
    "function handle(...args: string[]) {}",
  ],
  invalid: [
    { code: "function handle(input: unknown) {}", errors: [error] },
    { code: "const handle = (input: unknown) => {};", errors: [error] },
    { code: "type Handler = (input: unknown) => void;", errors: [error] },
    { code: "function handle(input: unknown, cause: unknown) {}", errors: [error] },
    { code: "function handle(...input: unknown) {}", errors: [error] },
    {
      code: "interface Api { handle(input: unknown): void }",
      errors: [error],
    },
  ],
});
