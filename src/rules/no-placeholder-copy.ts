import type { Rule } from "eslint";
import type { Node } from "estree";
import type { JsxTextNode } from "../types";
import { getStringLiteralValue } from "../utils/ast";

const PLACEHOLDER_COPY = [
	/\blorem ipsum\b/i,
	/\b(?:your|insert|put) (?:text|content|title|name|email|company|copy) here\b/i,
	/\bplaceholder(?:\s+text)?\b/i,
	/\bcoming soon\b/i,
	/\bfoo bar baz\b/i,
	/\bjohn doe\b/i,
	/\bjane doe\b/i,
	/\b(?:user|test|foo)@(?:example|email|test)\.com\b/i,
	/\breplace (?:this|me)\b/i,
];

function isPlaceholder(value: string): boolean {
	const trimmed = value.trim();
	if (trimmed.length < 4) {
		return false;
	}
	return PLACEHOLDER_COPY.some((pattern) => pattern.test(trimmed));
}

function reportIfPlaceholder(
	context: Rule.RuleContext,
	node: Node | JsxTextNode,
	value: string | null,
): void {
	if (value && isPlaceholder(value)) {
		context.report({ node: node as Node, messageId: "placeholder" });
	}
}

const rule: Rule.RuleModule = {
	meta: {
		type: "suggestion",
		docs: {
			description: "Disallow placeholder and dummy copy left in user-facing strings.",
		},
		schema: [],
		messages: {
			placeholder: "Replace this placeholder copy with real product text.",
		},
	},
	create(context) {
		return {
			Literal(node) {
				if (typeof node.value === "string") {
					reportIfPlaceholder(context, node, node.value);
				}
			},
			TemplateLiteral(node) {
				reportIfPlaceholder(context, node, getStringLiteralValue(node));
			},
			JSXText(node: JsxTextNode) {
				reportIfPlaceholder(context, node, node.value);
			},
		};
	},
};

export default rule;
