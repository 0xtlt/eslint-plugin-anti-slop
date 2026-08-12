import type { Rule } from "eslint";
import type { Expression, IfStatement, Statement } from "estree";

function isBooleanLiteral(node: Expression | null | undefined, value: boolean): boolean {
	return node?.type === "Literal" && node.value === value;
}

function isRedundantTernary(node: Expression): boolean {
	return (
		node.type === "ConditionalExpression" &&
		isBooleanLiteral(node.consequent, true) &&
		isBooleanLiteral(node.alternate, false)
	);
}

function unwrapBlock(statement: Statement): Statement[] {
	return statement.type === "BlockStatement" ? statement.body : [statement];
}

function isReturnBool(statement: Statement | undefined, value: boolean): boolean {
	if (!statement || statement.type !== "ReturnStatement") {
		return false;
	}
	return isBooleanLiteral(statement.argument, value);
}

function isIfReturnTrue(node: Statement): node is IfStatement {
	if (node.type !== "IfStatement" || node.alternate) {
		return false;
	}
	const consequent = unwrapBlock(node.consequent);
	return consequent.length === 1 && isReturnBool(consequent[0], true);
}

function isRedundantIfElse(node: IfStatement): boolean {
	if (!node.alternate) {
		return false;
	}
	const consequent = unwrapBlock(node.consequent);
	const alternate = unwrapBlock(node.alternate);
	return (
		consequent.length === 1 &&
		alternate.length === 1 &&
		isReturnBool(consequent[0], true) &&
		isReturnBool(alternate[0], false)
	);
}

const rule: Rule.RuleModule = {
	meta: {
		type: "suggestion",
		docs: {
			description: "Disallow boolean returns that can be replaced by the condition itself.",
		},
		schema: [],
		fixable: "code",
		messages: {
			redundant: "Return the condition directly instead of converting it to true/false.",
		},
	},
	create(context) {
		function checkBlock(statements: Statement[]): void {
			for (let index = 0; index < statements.length - 1; index += 1) {
				const current = statements[index];
				const next = statements[index + 1];
				if (isIfReturnTrue(current) && isReturnBool(next, false)) {
					context.report({ node: current, messageId: "redundant" });
				}
			}
		}

		return {
			ConditionalExpression(node) {
				if (isRedundantTernary(node)) {
					context.report({
						node,
						messageId: "redundant",
						fix(fixer) {
							return fixer.replaceText(node, context.sourceCode.getText(node.test));
						},
					});
				}
			},
			IfStatement(node) {
				if (isRedundantIfElse(node)) {
					context.report({ node, messageId: "redundant" });
				}
			},
			BlockStatement(node) {
				checkBlock(node.body);
			},
			Program(node) {
				checkBlock(node.body as Statement[]);
			},
		};
	},
};

export default rule;
