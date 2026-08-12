import { describe, it } from "vitest";
import { ruleTester } from "../test/rule-tester";
import rule from "./no-banner-comments";

describe("no-banner-comments", () => {
	it("flags decorative banners", () => {
		ruleTester.run("no-banner-comments", rule, {
			valid: [
				"// --- 8< --- clip below this line in generated output",
				"/* billing */",
				"// Helpers for retrying idempotent writes.",
			],
			invalid: [
				{
					code: "// ================================\nexport const n = 1;",
					errors: [{ messageId: "banner" }],
				},
				{
					code: "// ===== Helpers =====\nexport const n = 1;",
					errors: [{ messageId: "banner" }],
				},
				{
					code: "/* ---------- utils ---------- */\nexport const n = 1;",
					errors: [{ messageId: "banner" }],
				},
			],
		});
	});
});
