import type { Rule } from "eslint";
import { commentBody, isJsdoc, isLikelyLicenseHeader } from "../utils/comments";

const NARRATOR = [
	/^(?:ok(?:ay)?[,.]?\s+)?(?:first|next|then|finally|now|here)[,.]?\s+(?:we|let's|i|the)\b/i,
	/^(?:let's|we(?:'ll| will| can| should| need to))\b/i,
	/^this (?:function|method|code|line|block|section|component) (?:will|does|is|checks|handles|ensures|takes)\b/i,
	/^(?:step\s+\d+|note that|important:|make sure (?:to|we)|don't forget)\b/i,
	/^(?:here(?:'s| is) (?:where|how|what))\b/i,
];

function isNarrator(text: string): boolean {
	const normalized = text.replace(/\s+/g, " ").trim();
	if (normalized.length < 8) {
		return false;
	}
	return NARRATOR.some((pattern) => pattern.test(normalized));
}

const rule: Rule.RuleModule = {
	meta: {
		type: "suggestion",
		docs: {
			description: "Disallow step-by-step narrator comments typical of AI-generated code.",
		},
		schema: [],
		messages: {
			narrator:
				"Remove this narrator comment. The code should explain itself, or the comment should add non-obvious context.",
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
					if (isNarrator(commentBody(comment))) {
						context.report({ loc: comment.loc ?? { line: 1, column: 0 }, messageId: "narrator" });
					}
				}
			},
		};
	},
};

export default rule;
