import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import { parenthesizedType } from "../shared/ast.js";

type Parameter = TSESTree.Parameter;
type ParameterOwner =
  | TSESTree.ArrowFunctionExpression
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression
  | TSESTree.TSCallSignatureDeclaration
  | TSESTree.TSConstructSignatureDeclaration
  | TSESTree.TSConstructorType
  | TSESTree.TSDeclareFunction
  | TSESTree.TSEmptyBodyFunctionExpression
  | TSESTree.TSFunctionType
  | TSESTree.TSMethodSignature;

function parameterAnnotation(parameter: TSESTree.Node): TSESTree.TSTypeAnnotation | null | undefined {
  if (parameter.type === "TSParameterProperty") {
    return parameterAnnotation(parameter.parameter);
  }
  if (parameter.type === "RestElement") {
    return parameter.typeAnnotation ?? parameterAnnotation(parameter.argument);
  }
  if (parameter.type === "AssignmentPattern") {
    return (
      parameter.typeAnnotation ??
      (parameter.left.type === "Identifier" ||
      parameter.left.type === "ArrayPattern" ||
      parameter.left.type === "ObjectPattern"
        ? parameter.left.typeAnnotation
        : undefined)
    );
  }
  if (
    parameter.type === "Identifier" ||
    parameter.type === "ArrayPattern" ||
    parameter.type === "ObjectPattern"
  ) {
    return parameter.typeAnnotation;
  }
  return undefined;
}

function parameterName(parameter: Parameter, sourceCode: TSESLint.SourceCode): string {
  return parameter.type === "Identifier"
    ? parameter.name
    : sourceCode.getText(parameter).replace(/\s*:\s*object\s*$/u, "");
}

/** Ban the broad object type on function inputs, including local aliases to object. */
export const noObjectParametersRule = createRule({
  name: "no-object-parameters",
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow object function parameters; inputs must use an owner-provided type and be parsed at their boundary.",
    },
    schema: [],
    messages: {
      objectParameter:
        "Parameter `{{parameter}}` accepts the broad `object` type. Use the expected owner type or decode the external input at its boundary.",
    },
  },
  defaultOptions: [],
  create(context) {
    const aliases = new Map<string, TSESTree.TypeNode>();

    const resolvesToObject = (
      type: TSESTree.TypeNode,
      visited = new Set<string>(),
    ): boolean => {
      if (type.type === "TSObjectKeyword") {
        return true;
      }
      const parenthesized = parenthesizedType(type);
      if (parenthesized !== null) {
        return resolvesToObject(parenthesized, visited);
      }
      if (type.type === "TSUnionType") {
        return type.types.some((member) => resolvesToObject(member, visited));
      }
      if (
        type.type !== "TSTypeReference" ||
        type.typeName.type !== "Identifier" ||
        (type.typeArguments != null && type.typeArguments.params.length > 0) ||
        visited.has(type.typeName.name)
      ) {
        return false;
      }
      const alias = aliases.get(type.typeName.name);
      if (alias === undefined) {
        return false;
      }
      const nextVisited = new Set(visited);
      nextVisited.add(type.typeName.name);
      return resolvesToObject(alias, nextVisited);
    };

    const checkParameters = (node: ParameterOwner) => {
      for (const parameter of node.params) {
        const annotation = parameterAnnotation(parameter);
        if (annotation == null) {
          continue;
        }
        if (!resolvesToObject(annotation.typeAnnotation)) {
          continue;
        }
        context.report({
          node: annotation.typeAnnotation,
          messageId: "objectParameter",
          data: { parameter: parameterName(parameter, context.sourceCode) },
        });
      }
    };

    return {
      Program(node) {
        for (const statement of node.body) {
          const declaration =
            statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
          if (
            declaration?.type === "TSTypeAliasDeclaration" &&
            declaration.typeParameters == null
          ) {
            aliases.set(declaration.id.name, declaration.typeAnnotation);
          }
        }
      },
      ArrowFunctionExpression: checkParameters,
      FunctionDeclaration: checkParameters,
      FunctionExpression: checkParameters,
      TSCallSignatureDeclaration: checkParameters,
      TSConstructSignatureDeclaration: checkParameters,
      TSConstructorType: checkParameters,
      TSDeclareFunction: checkParameters,
      TSEmptyBodyFunctionExpression: checkParameters,
      TSFunctionType: checkParameters,
      TSMethodSignature: checkParameters,
    };
  },
});
