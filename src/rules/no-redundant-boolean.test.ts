import { describe, it } from "vitest";
import { ruleTester } from "../test/rule-tester";
import rule from "./no-redundant-boolean";

describe("no-redundant-boolean", () => {
	it("flags true/false wrappers around a condition", () => {
		ruleTester.run("no-redundant-boolean", rule, {
			valid: [
				"function isReady(value) { return value > 0; }",
				"function isReady(value) { if (value) return true; return fallback; }",
				"function isReady(value) { if (value) return false; return true; }",
			],
			invalid: [
				{
					code: "function isReady(value) { return value ? true : false; }",
					output: "function isReady(value) { return value; }",
					errors: [{ messageId: "redundant" }],
				},
				{
					code: "function isReady(value) { if (value) return true; return false; }",
					errors: [{ messageId: "redundant" }],
				},
				{
					code: "function isReady(value) { if (value) { return true; } else { return false; } }",
					errors: [{ messageId: "redundant" }],
				},
			],
		});
	});
});
