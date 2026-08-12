import { describe, it } from "vitest";
import { ruleTester } from "../test/rule-tester";
import rule from "./no-placeholder-copy";

describe("no-placeholder-copy", () => {
	it("flags dummy user-facing copy", () => {
		ruleTester.run("no-placeholder-copy", rule, {
			valid: [
				'const title = "Invoice settings";',
				'const email = "billing@acme.test";',
				"export function Heading() { return <h1>Usage this month</h1>; }",
			],
			invalid: [
				{
					code: 'const copy = "Lorem ipsum dolor sit amet";',
					errors: [{ messageId: "placeholder" }],
				},
				{
					code: 'const name = "John Doe";',
					errors: [{ messageId: "placeholder" }],
				},
				{
					code: "export function Banner() { return <p>Coming soon</p>; }",
					errors: [{ messageId: "placeholder" }],
				},
				{
					code: 'const hint = "Your text here";',
					errors: [{ messageId: "placeholder" }],
				},
			],
		});
	});
});
