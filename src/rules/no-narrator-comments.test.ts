import { describe, it } from "vitest";
import { ruleTester } from "../test/rule-tester";
import rule from "./no-narrator-comments";

describe("no-narrator-comments", () => {
	it("flags AI narrator comments", () => {
		ruleTester.run("no-narrator-comments", rule, {
			valid: [
				"// Preserve the previous cursor when the list is filtered.",
				"/** Loads the current workspace billing profile. */\nexport function load() {}",
				"// SPDX-License-Identifier: MIT\nexport const n = 1;",
			],
			invalid: [
				{
					code: "// First, we validate the input\nconst value = parse(input);",
					errors: [{ messageId: "narrator" }],
				},
				{
					code: "// Let's iterate over the items\nfor (const item of items) {}",
					errors: [{ messageId: "narrator" }],
				},
				{
					code: "// This function will handle the request\nexport function handle() {}",
					errors: [{ messageId: "narrator" }],
				},
				{
					code: "// Note that we need to clone the object\nconst next = { ...value };",
					errors: [{ messageId: "narrator" }],
				},
			],
		});
	});
});
