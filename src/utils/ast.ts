import type { Node } from "estree";

const CONSOLE_METHODS = new Set(["log", "debug", "info", "warn", "error", "trace", "dir"]);

export function isConsoleCall(node: Node): boolean {
	if (node.type !== "ExpressionStatement" || node.expression.type !== "CallExpression") {
		return false;
	}

	const callee = node.expression.callee;
	if (callee.type !== "MemberExpression" || callee.computed) {
		return false;
	}
	if (callee.object.type !== "Identifier" || callee.object.name !== "console") {
		return false;
	}
	return callee.property.type === "Identifier" && CONSOLE_METHODS.has(callee.property.name);
}

export function isEmptyDummyReturn(node: Node): boolean {
	if (node.type !== "ReturnStatement") {
		return false;
	}

	const argument = node.argument;
	if (!argument) {
		return true;
	}

	if (argument.type === "Literal") {
		return (
			argument.value === null ||
			argument.value === false ||
			argument.value === 0 ||
			argument.value === ""
		);
	}

	if (argument.type === "Identifier") {
		return argument.name === "undefined";
	}

	if (argument.type === "ArrayExpression") {
		return argument.elements.length === 0;
	}

	if (argument.type === "ObjectExpression") {
		return argument.properties.length === 0;
	}

	return false;
}

export function isThrowStatement(node: Node): boolean {
	return node.type === "ThrowStatement";
}

export function unwrapExpression(node: Node): Node {
	if (node.type === "ChainExpression") {
		return unwrapExpression(node.expression);
	}
	return node;
}

export function getStringLiteralValue(node: unknown): string | null {
	if (!node || typeof node !== "object" || !("type" in node)) {
		return null;
	}

	const value = node as Node;
	if (value.type === "Literal" && typeof value.value === "string") {
		return value.value;
	}
	if (value.type === "TemplateLiteral" && value.expressions.length === 0) {
		return value.quasis.map((part) => part.value.cooked ?? part.value.raw).join("");
	}
	return null;
}

export function isErrorConstructor(node: Node): boolean {
	if (node.type !== "NewExpression") {
		return false;
	}
	if (node.callee.type !== "Identifier") {
		return false;
	}
	return /^(?:Error|TypeError|RangeError|ReferenceError|SyntaxError|URIError|EvalError)$/.test(
		node.callee.name,
	);
}
