import type { TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import { getParent, typeReferenceName } from "../shared/ast.js";
import {
  classifyUnsafeDictionary,
  classifyUnsafeDictionaryValue,
  createTypeEnvironment,
  type TypeEnvironment,
} from "../shared/dictionary-types.js";

function isTypeNode(node: TSESTree.Node): node is TSESTree.TypeNode {
  return node.type.startsWith("TS") && node.type !== "TSTypeAnnotation";
}

function isInsideTypeAliasDeclaration(node: TSESTree.Node): boolean {
  let current: TSESTree.Node | null = getParent(node);
  while (current !== null && current.type !== "Program") {
    if (current.type === "TSTypeAliasDeclaration") {
      return true;
    }
    current = getParent(current);
  }
  return false;
}

function isPlainAliasConsumerUse(
  node: TSESTree.TypeNode,
  environment: TypeEnvironment,
): boolean {
  if (node.type !== "TSTypeReference" || (node.typeArguments?.params.length ?? 0) > 0) {
    return false;
  }
  const name = typeReferenceName(node);
  return name !== null && environment.aliases.has(name) && !isInsideTypeAliasDeclaration(node);
}

function shouldReportType(node: TSESTree.TypeNode, environment: TypeEnvironment): boolean {
  if (isPlainAliasConsumerUse(node, environment)) {
    return false;
  }
  if (classifyUnsafeDictionary(node, environment) === null) {
    return false;
  }
  let current: TSESTree.Node | null = getParent(node);
  while (current !== null && current.type !== "Program") {
    if (isTypeNode(current) && classifyUnsafeDictionary(current, environment) !== null) {
      return false;
    }
    current = getParent(current);
  }
  return true;
}

/** Disallow object-dictionary contracts whose direct value type is an unsafe escape hatch. */
export const noUnsafeDictionaryTypeRule = createRule({
  name: "no-unsafe-dictionary-type",
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow object-dictionary contracts whose direct value type is unknown, any, object, {}, or a union/alias containing one of those escape hatches.",
    },
    schema: [],
    messages: {
      unsafeDictionary:
        "This object dictionary's direct value type is an unsafe {{value}} escape hatch. Replace it with a concrete owner/schema-derived value type and parse external data at its boundary.",
    },
  },
  defaultOptions: [],
  create(context) {
    let environment: TypeEnvironment | null = null;
    const report = (node: TSESTree.Node, value: string) => {
      context.report({ node, messageId: "unsafeDictionary", data: { value } });
    };
    const reportIfUnsafe = (node: TSESTree.TypeNode) => {
      if (environment === null || !shouldReportType(node, environment)) {
        return;
      }
      const unsafe = classifyUnsafeDictionary(node, environment);
      if (unsafe === null) {
        return;
      }
      report(node, unsafe.unsafeValue);
    };

    return {
      Program(node) {
        environment = createTypeEnvironment(node);
      },
      TSTypeReference: reportIfUnsafe,
      TSTypeLiteral: reportIfUnsafe,
      TSMappedType: reportIfUnsafe,
      TSIndexSignature(node) {
        if (
          environment === null ||
          node.typeAnnotation == null ||
          getParent(node)?.type === "TSTypeLiteral"
        ) {
          return;
        }
        const unsafe = classifyUnsafeDictionaryValue(
          node.typeAnnotation.typeAnnotation,
          environment,
        );
        if (unsafe !== null) {
          report(node, unsafe.unsafeValue);
        }
      },
    };
  },
});
