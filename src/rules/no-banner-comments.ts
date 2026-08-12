import type { Rule } from "eslint";
import { commentBody, isJsdoc, isLikelyLicenseHeader } from "../utils/comments";

const BANNER = [
	/^\s*[-*=/#]{5,}\s*$/,
	/^\s*[-*=/#]{3,}\s+.+\s+[-*=/#]{3,}\s*$/,
	/^\s*(?:#{3,}|\*{3,})\s*[A-Za-z].*$/,
];

function isBanner(text: string): boolean {
	const lines = text
		.split("\n")
		.map((line) => line.trim())
		.filter(Boolean);
	if (lines.length === 0) {
		return false;
	}
	return lines.every((line) => BANNER.some((pattern) => pattern.test(line)));
}

const rule: Rule.RuleModule = {
	meta: {
		type: "suggestion",
		docs: {
			description: "Disallow decorative section-banner comments.",
		},
		schema: [],
		messages: {
			banner: "Remove this decorative banner comment.",
		},
	},
	create(context) {
		const programStart = context.sourceCode.ast.range?.[0];
		return {
			Program() {
				for (const comment of context.sourceCode.getAllComments()) {
					if (isJsdoc(comment) || isLikelyLicenseHeader(comment, programStart)) {
						continue;
					}
					if (isBanner(commentBody(comment))) {
						context.report({ loc: comment.loc ?? { line: 1, column: 0 }, messageId: "banner" });
					}
				}
			},
		};
	},
};

export default rule;
