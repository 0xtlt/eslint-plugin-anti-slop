import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

export function getParent(node: TSESTree.Node): TSESTree.Node | null {
  return node.parent ?? null;
}

export function parenthesizedExpression(node: TSESTree.Node): TSESTree.Expression | null {
  if ((node.type as string) !== "ParenthesizedExpression") {
    return null;
  }
  return (node as { expression: TSESTree.Expression }).expression;
}

export function parenthesizedType(node: TSESTree.Node): TSESTree.TypeNode | null {
  if ((node.type as string) !== "TSParenthesizedType") {
    return null;
  }
  return (node as { typeAnnotation: TSESTree.TypeNode }).typeAnnotation;
}

export function unwrapExpressionParentheses(
  expression: TSESTree.Expression,
): TSESTree.Expression {
  let current = expression;
  for (let inner = parenthesizedExpression(current); inner !== null; inner = parenthesizedExpression(current)) {
    current = inner;
  }
  return current;
}

export function unwrapTypeParentheses(type: TSESTree.TypeNode): TSESTree.TypeNode {
  let current = type;
  for (let inner = parenthesizedType(current); inner !== null; inner = parenthesizedType(current)) {
    current = inner;
  }
  return current;
}

export function unwrapTransparentExpression(
  expression: TSESTree.Expression,
): TSESTree.Expression {
  let current = expression;
  while (true) {
    const inner = parenthesizedExpression(current);
    if (inner !== null) {
      current = inner;
      continue;
    }
    if (
      current.type === "TSAsExpression" ||
      current.type === "TSSatisfiesExpression" ||
      current.type === "TSTypeAssertion" ||
      current.type === "TSNonNullExpression"
    ) {
      current = current.expression;
      continue;
    }
    break;
  }
  return current;
}

export function resolveVariable(
  sourceCode: TSESLint.SourceCode,
  identifier: TSESTree.Identifier,
): TSESLint.Scope.Variable | null {
  let scope: TSESLint.Scope.Scope | null = sourceCode.getScope(identifier);
  while (scope !== null) {
    const variable = scope.set.get(identifier.name);
    if (variable !== undefined) {
      return variable;
    }
    scope = scope.upper;
  }
  return null;
}

export function variableDeclarator(
  variable: TSESLint.Scope.Variable,
): TSESTree.VariableDeclarator | null {
  if (variable.defs.length !== 1) {
    return null;
  }
  const [definition] = variable.defs;
  return definition?.type === "Variable" &&
    definition.node.type === "VariableDeclarator"
    ? definition.node
    : null;
}

export function typeReferenceName(type: TSESTree.TSTypeReference): string | null {
  return type.typeName.type === "Identifier" ? type.typeName.name : null;
}

export function sourceKeyName(
  sourceCode: TSESLint.SourceCode,
  key: TSESTree.Node,
): string {
  if (key.type === "Identifier" || key.type === "PrivateIdentifier") {
    return key.name;
  }
  if (key.type === "Literal") {
    return String(key.value);
  }
  return sourceCode.getText(key);
}
