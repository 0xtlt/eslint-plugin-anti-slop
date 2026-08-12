import type { Rule } from "eslint";
import type { TsNode } from "../types";

function isAnyKeyword(node: TsNode | undefined): boolean {
	return node?.type === "TSAnyKeyword";
}

function isUnknownKeyword(node: TsNode | undefined): boolean {
	return node?.type === "TSUnknownKeyword";
}

const TS_ESCAPE_COMMENT = /@ts-(?:ignore|nocheck|expect-error)(?!\s+\S)/;

const rule: Rule.RuleModule = {
	meta: {
		type: "problem",
		docs: {
			description: "Disallow `as any`, double assertions, and bare @ts-ignore comments.",
		},
		schema: [],
		messages: {
			asAny: "Avoid '{{kind}}' type escapes. Type the value properly instead.",
			doubleAssertion: "Avoid double assertions through unknown. Type the value properly instead.",
			tsComment: "Add a description to this TypeScript suppression, or remove it.",
		},
	},
	create(context) {
		function reportAssertion(node: TsNode): void {
			const annotation = node.typeAnnotation;
			if (isAnyKeyword(annotation)) {
				context.report({
					node: node as never,
					messageId: "asAny",
					data: { kind: node.type === "TSTypeAssertion" ? "<any>" : "as any" },
				});
				return;
			}

			const inner = node.expression;
			if (
				inner &&
				(inner.type === "TSAsExpression" || inner.type === "TSTypeAssertion") &&
				isUnknownKeyword(inner.typeAnnotation)
			) {
				context.report({
					node: node as never,
					messageId: "doubleAssertion",
				});
			}
		}

		return {
			TSAsExpression(node: TsNode) {
				reportAssertion(node);
			},
			TSTypeAssertion(node: TsNode) {
				reportAssertion(node);
			},
			Program() {
				for (const comment of context.sourceCode.getAllComments()) {
					if (TS_ESCAPE_COMMENT.test(comment.value)) {
						context.report({
							loc: comment.loc ?? { start: { line: 1, column: 0 }, end: { line: 1, column: 0 } },
							messageId: "tsComment",
						});
					}
				}
			},
		};
	},
};

export default rule;
