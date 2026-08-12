import type { Rule } from "eslint";
import type { Comment, Node } from "estree";

export function isJsdoc(comment: Comment): boolean {
	return comment.type === "Block" && comment.value.startsWith("*");
}

export function commentBody(comment: Comment): string {
	if (comment.type === "Block" && comment.value.startsWith("*")) {
		return comment.value
			.split("\n")
			.map((line) => line.replace(/^\s*\*+\s?/, "").trim())
			.join("\n")
			.trim();
	}

	return comment.value.trim();
}

export function isLikelyLicenseHeader(comment: Comment, nodeStart: number | undefined): boolean {
	if (comment.loc?.start.line !== 1) {
		return false;
	}
	if (nodeStart !== undefined && (comment.range?.[1] ?? 0) > nodeStart) {
		return false;
	}
	return /\b(license|copyright|spdx)\b/i.test(comment.value);
}

export function getOwnComments(context: Rule.RuleContext, node: Node): Comment[] {
	const sourceCode = context.sourceCode;
	return [
		...sourceCode.getCommentsBefore(node),
		...sourceCode.getCommentsInside(node),
		...sourceCode.getCommentsAfter(node),
	];
}
