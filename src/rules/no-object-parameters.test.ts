import { noObjectParametersRule } from "./no-object-parameters.js";
import { ruleTester } from "../test/rule-tester.js";

const error = { messageId: "objectParameter" as const };

ruleTester.run("no-object-parameters", noObjectParametersRule, {
  valid: [
    "interface Owner { readonly id: string } function f(value: Owner) {}",
    "function f<Value>(value: Value) {}",
    "function f<Value extends object>(value: Value) {}",
    "function f<Value extends Owner, Owner extends { readonly id: string }>(value: Value) {}",
    "type Owner = { readonly id: string }; function f<Value extends Owner>(value: Value) {}",
    "function f(value: string) {}",
    "const f = (value: Owner) => {};",
    "type Fn = (value: Owner) => void;",
  ],
  invalid: [
    { code: "function f(value: object) {}", errors: [error] },
    { code: "type Alias = object; function f(value: Alias) {}", errors: [error] },
    { code: "type Alias = (object); function f(value: Alias) {}", errors: [error] },
    { code: "const f = (value: object) => {};", errors: [error] },
    { code: "type Fn = (value: object) => void;", errors: [error] },
    { code: "function f(value: object | string) {}", errors: [error] },
    { code: "export type Alias = object; export function f(value: Alias) {}", errors: [error] },
  ],
});
