import { describe, it } from "vitest";
import { ruleTester } from "../test/rule-tester";
import rule from "./no-type-escape";

describe("no-type-escape", () => {
	it("flags any casts and bare suppressions", () => {
		ruleTester.run("no-type-escape", rule, {
			valid: [
				"const value = data as User;",
				"const value = data as unknown;",
				"// @ts-expect-error -- Date is branded in this module\nconst stamp = value as Timestamp;",
				"const value = Number(input);",
			],
			invalid: [
				{
					code: "const value = data as any;",
					errors: [{ messageId: "asAny" }],
				},
				{
					code: "const value = <any>data;",
					errors: [{ messageId: "asAny" }],
				},
				{
					code: "const value = data as unknown as User;",
					errors: [{ messageId: "doubleAssertion" }],
				},
				{
					code: "// @ts-ignore\nconst value = data.foo;",
					errors: [{ messageId: "tsComment" }],
				},
				{
					code: "// @ts-expect-error\nconst value = data.foo;",
					errors: [{ messageId: "tsComment" }],
				},
			],
		});
	});
});
