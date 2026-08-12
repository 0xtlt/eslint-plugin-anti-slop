import tsParser from "@typescript-eslint/parser";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";
import plugin from "./plugin";

describe("plugin", () => {
	it("exposes recommended and strict configs", () => {
		expect(plugin.meta?.name).toBe("@0xtlt/eslint-plugin-anti-slop");
		expect(plugin.configs.recommended).toHaveLength(1);
		expect(plugin.configs.strict).toHaveLength(1);
		expect(Object.keys(plugin.rules ?? {})).toEqual([
			"no-unimplemented",
			"no-swallowed-error",
			"no-type-escape",
			"no-placeholder-copy",
			"no-narrator-comments",
			"no-banner-comments",
			"no-redundant-boolean",
		]);
	});

	it("lints a sample file with the recommended config", async () => {
		const eslint = new ESLint({
			overrideConfigFile: true,
			overrideConfig: [
				{
					files: ["**/*.ts", "**/*.tsx"],
					languageOptions: {
						parser: tsParser,
						parserOptions: {
							ecmaFeatures: { jsx: true },
						},
					},
				},
				...(plugin.configs.recommended ?? []),
			],
		});

		const [result] = await eslint.lintText(
			`
				// First, we validate the input
				export function save(data: unknown) {
					try {
						return data as any;
					} catch (error) {
						console.error(error);
						return null;
					}
				}
			`,
			{ filePath: "sample.ts" },
		);

		const ruleIds = new Set(result.messages.map((message) => message.ruleId));
		expect(ruleIds.has("anti-slop/no-narrator-comments")).toBe(true);
		expect(ruleIds.has("anti-slop/no-type-escape")).toBe(true);
		expect(ruleIds.has("anti-slop/no-swallowed-error")).toBe(true);
	});
});
