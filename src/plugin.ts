import type { ESLint, Linter } from "eslint";
import noBannerComments from "./rules/no-banner-comments";
import noNarratorComments from "./rules/no-narrator-comments";
import noPlaceholderCopy from "./rules/no-placeholder-copy";
import noRedundantBoolean from "./rules/no-redundant-boolean";
import noSwallowedError from "./rules/no-swallowed-error";
import noTypeEscape from "./rules/no-type-escape";
import noUnimplemented from "./rules/no-unimplemented";

const rules = {
	"no-unimplemented": noUnimplemented,
	"no-swallowed-error": noSwallowedError,
	"no-type-escape": noTypeEscape,
	"no-placeholder-copy": noPlaceholderCopy,
	"no-narrator-comments": noNarratorComments,
	"no-banner-comments": noBannerComments,
	"no-redundant-boolean": noRedundantBoolean,
} as const;

const plugin = {
	meta: {
		name: "@0xtlt/eslint-plugin-anti-slop",
		version: "0.1.0",
		namespace: "anti-slop",
	},
	rules,
	configs: {} as Record<string, Linter.Config[]>,
} satisfies ESLint.Plugin;

const recommendedRules: Linter.RulesRecord = {
	"anti-slop/no-unimplemented": "error",
	"anti-slop/no-swallowed-error": "error",
	"anti-slop/no-type-escape": "error",
	"anti-slop/no-placeholder-copy": "warn",
	"anti-slop/no-narrator-comments": "warn",
	"anti-slop/no-banner-comments": "warn",
	"anti-slop/no-redundant-boolean": "warn",
};

const strictRules: Linter.RulesRecord = Object.fromEntries(
	Object.keys(recommendedRules).map((name) => [name, "error"]),
);

plugin.configs.recommended = [
	{
		name: "anti-slop/recommended",
		plugins: {
			"anti-slop": plugin,
		},
		rules: recommendedRules,
	},
];

plugin.configs.strict = [
	{
		name: "anti-slop/strict",
		plugins: {
			"anti-slop": plugin,
		},
		rules: strictRules,
	},
];

export default plugin;
