import type { Rule } from "eslint";
import { getStringLiteralValue, isErrorConstructor } from "../utils/ast";
import { commentBody, isJsdoc } from "../utils/comments";

const UNIMPLEMENTED_MESSAGE =
	/\b(?:not implemented|unimplemented|coming soon|todo|fixme|stub(?:bed)?|placeholder)\b/i;

const UNFINISHED_TODO =
	/\b(?:TODO|FIXME|XXX)\b.*\b(?:implement(?:ation)?|stub|placeholder|not implemented|coming soon|finish this|complete this|add (?:the )?logic|fill this in)\b/i;

const STUB_CALLEES = new Set(["notImplemented", "unimplemented", "todo"]);

const rule: Rule.RuleModule = {
	meta: {
		type: "problem",
		docs: {
			description: "Disallow unfinished stubs that AI assistants leave behind.",
		},
		schema: [],
		messages: {
			unimplementedThrow: "Replace this unimplemented stub with a real implementation.",
			unimplementedCall: "Replace this '{{name}}()' stub with a real implementation.",
			unfinishedTodo: "This TODO still describes unfinished work. Implement it or remove the stub.",
		},
	},
	create(context) {
		return {
			ThrowStatement(node) {
				const argument = node.argument;
				if (!argument || argument.type !== "NewExpression" || !isErrorConstructor(argument)) {
					return;
				}
				const message = getStringLiteralValue(argument.arguments[0] ?? null);
				if (message && UNIMPLEMENTED_MESSAGE.test(message)) {
					context.report({ node, messageId: "unimplementedThrow" });
				}
			},
			CallExpression(node) {
				if (node.callee.type !== "Identifier" || !STUB_CALLEES.has(node.callee.name)) {
					return;
				}
				context.report({
					node,
					messageId: "unimplementedCall",
					data: { name: node.callee.name },
				});
			},
			Program() {
				for (const comment of context.sourceCode.getAllComments()) {
					if (isJsdoc(comment)) {
						continue;
					}
					if (UNFINISHED_TODO.test(commentBody(comment))) {
						context.report({
							loc: comment.loc ?? { start: { line: 1, column: 0 }, end: { line: 1, column: 0 } },
							messageId: "unfinishedTodo",
						});
					}
				}
			},
		};
	},
};

export default rule;
