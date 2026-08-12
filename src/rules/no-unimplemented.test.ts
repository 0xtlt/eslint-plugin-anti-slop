import { describe, it } from "vitest";
import { ruleTester } from "../test/rule-tester";
import rule from "./no-unimplemented";

describe("no-unimplemented", () => {
	it("flags unfinished stubs", () => {
		ruleTester.run("no-unimplemented", rule, {
			valid: [
				"throw new Error('invalid email');",
				"throw new TypeError('Expected a string');",
				"function load() { return fetch('/api'); }",
				"// TODO: handle timezone conversion for DST",
				"/** TODO: document the retry budget */\nexport function retry() {}",
			],
			invalid: [
				{
					code: 'function save() { throw new Error("Not implemented"); }',
					errors: [{ messageId: "unimplementedThrow" }],
				},
				{
					code: "const value = notImplemented();",
					errors: [{ messageId: "unimplementedCall" }],
				},
				{
					code: "// TODO: implement this function\nexport function run() {}",
					errors: [{ messageId: "unfinishedTodo" }],
				},
				{
					code: "throw new Error(`coming soon`);",
					errors: [{ messageId: "unimplementedThrow" }],
				},
			],
		});
	});
});
