import type { Rule } from "eslint";
import type { CatchClause, Statement } from "estree";
import { isConsoleCall, isEmptyDummyReturn, isThrowStatement } from "../utils/ast";

function isIgnorable(node: Statement): boolean {
	return node.type === "EmptyStatement";
}

function isSwallowingStatement(node: Statement): boolean {
	return isConsoleCall(node) || isEmptyDummyReturn(node);
}

const rule: Rule.RuleModule = {
	meta: {
		type: "problem",
		docs: {
			description:
				"Disallow catch blocks that log, return a dummy value, or otherwise swallow errors.",
		},
		schema: [],
		messages: {
			empty: "This catch block is empty. Handle the error or rethrow it.",
			swallowed: "This catch block swallows the error. Handle it, convert it, or rethrow it.",
		},
	},
	create(context) {
		return {
			CatchClause(node) {
				reportCatch(context, node);
			},
		};
	},
};

function reportCatch(context: Rule.RuleContext, node: CatchClause): void {
	const body = node.body.body.filter((statement) => !isIgnorable(statement));
	if (body.length === 0) {
		context.report({ node, messageId: "empty" });
		return;
	}

	if (body.some(isThrowStatement)) {
		return;
	}

	if (body.every(isSwallowingStatement)) {
		context.report({ node, messageId: "swallowed" });
	}
}

export default rule;
