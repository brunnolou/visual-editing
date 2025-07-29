import { readFileSync, writeFileSync } from "node:fs";
import generate from "@babel/generator";
import { parse } from "@babel/parser";
import traverse from "@babel/traverse";
import * as t from "@babel/types";

export interface ASTUpdateResult {
  success: boolean;
  message: string;
  error?: string;
}

export interface ASTUpdateOptions {
  filePath: string;
  formatAfterUpdate?: boolean;
}

/**
 * Extracts the file path from a dessn-id
 * @param dessnId - The dessn-id in format "path/to/file.tsx:line:column"
 * @returns The file path
 */
export function getFilePathFromDessnId(dessnId: string): string {
  // Split by ':' and take everything except the last two parts (line:column)
  const parts = dessnId.split(":");
  if (parts.length < 3) {
    throw new Error(`Invalid dessn-id format: ${dessnId}`);
  }

  // Remove the last two parts (line and column) and join the rest
  const filePath = parts.slice(0, -2).join(":");
  return filePath;
}

/**
 * Extracts line and column from a dessn-id
 * @param dessnId - The dessn-id in format "path/to/file.tsx:line:column"
 * @returns Object with line and column numbers
 */
export function getLineColumnFromDessnId(dessnId: string): {
  line: number;
  column: number;
} {
  const parts = dessnId.split(":");
  if (parts.length < 3) {
    throw new Error(`Invalid dessn-id format: ${dessnId}`);
  }

  const line = parseInt(parts[parts.length - 2], 10);
  const column = parseInt(parts[parts.length - 1], 10);

  if (Number.isNaN(line) || Number.isNaN(column)) {
    throw new Error(`Invalid line or column in dessn-id: ${dessnId}`);
  }

  return { line, column };
}

export class ASTUpdater {
  private filePath: string;
  private formatAfterUpdate: boolean;

  constructor(options: ASTUpdateOptions) {
    this.filePath = options.filePath;
    this.formatAfterUpdate = options.formatAfterUpdate ?? true;
  }

  private readAndParse(): t.File {
    const sourceCode = readFileSync(this.filePath, "utf-8");
    return parse(sourceCode, {
      sourceType: "module",
      plugins: ["jsx", "typescript"],
    });
  }

  private writeAndFormat(ast: t.File): void {
    const output = generate(ast, {
      retainLines: true,
      compact: false,
    });

    writeFileSync(this.filePath, output.code);

    if (this.formatAfterUpdate) {
      this.formatFile();
    }

    // Run add-dessn script to add dessn attributes
    this.runAddDessnScript();
  }

  private formatFile(): void {
    try {
      const { execSync } = require("node:child_process");
      execSync(`bunx biome format --write ${this.filePath}`, {
        stdio: "pipe",
      });
    } catch (formatError) {
      console.warn("Biome formatting failed:", formatError);
    }
  }

  private runAddDessnScript(): void {
    try {
      const { execSync } = require("node:child_process");
      execSync(`bun run add-dessn ${this.filePath}`, {
        stdio: "pipe",
      });
    } catch (dessnError) {
      console.warn("Add-dessn script failed:", dessnError);
    }
  }

  /**
   * Updates text content of an element identified by its data-dessn-id
   */
  updateTextByDessnId(targetId: string, newText: string): ASTUpdateResult {
    try {
      const ast = this.readAndParse();
      let found = false;

      traverse(ast, {
        JSXElement(path) {
          const node = path.node;

          // Check if this element has the target data-dessn-id
          const dessnIdAttr = node.openingElement.attributes.find(
            (attr) =>
              t.isJSXAttribute(attr) &&
              t.isJSXIdentifier(attr.name) &&
              attr.name.name === "data-dessn-id" &&
              t.isStringLiteral(attr.value) &&
              attr.value.value === targetId,
          );

          if (dessnIdAttr) {
            found = true;

            // Find and update text content
            node.children.forEach((child) => {
              if (t.isJSXText(child)) {
                child.value = newText;
              } else if (
                t.isJSXExpressionContainer(child) &&
                t.isStringLiteral(child.expression)
              ) {
                child.expression.value = newText;
              }
            });
          }
        },
      });

      if (!found) {
        return {
          success: false,
          message: `Element with data-dessn-id "${targetId}" not found`,
        };
      }

      this.writeAndFormat(ast);

      return {
        success: true,
        message: `Successfully updated text for element with data-dessn-id "${targetId}"`,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to update AST",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Updates an attribute of an element identified by its data-dessn-id
   */
  updateAttributeByDessnId(
    targetId: string,
    attributeName: string,
    attributeValue: string,
  ): ASTUpdateResult {
    try {
      const ast = this.readAndParse();
      let found = false;

      traverse(ast, {
        JSXElement(path) {
          const node = path.node;

          // Check if this element has the target data-dessn-id
          const dessnIdAttr = node.openingElement.attributes.find(
            (attr) =>
              t.isJSXAttribute(attr) &&
              t.isJSXIdentifier(attr.name) &&
              attr.name.name === "data-dessn-id" &&
              t.isStringLiteral(attr.value) &&
              attr.value.value === targetId,
          );

          if (dessnIdAttr) {
            found = true;

            // Find existing attribute
            const existingAttrIndex = node.openingElement.attributes.findIndex(
              (attr) =>
                t.isJSXAttribute(attr) &&
                t.isJSXIdentifier(attr.name) &&
                attr.name.name === attributeName,
            );

            // Create new attribute value
            const newAttributeValue = t.stringLiteral(attributeValue);

            if (existingAttrIndex !== -1) {
              // Update existing attribute
              const existingAttr = node.openingElement.attributes[
                existingAttrIndex
              ] as t.JSXAttribute;
              existingAttr.value = newAttributeValue;
            } else {
              // Add new attribute
              const newAttribute = t.jsxAttribute(
                t.jsxIdentifier(attributeName),
                newAttributeValue,
              );
              node.openingElement.attributes.push(newAttribute);
            }
          }
        },
      });

      if (!found) {
        return {
          success: false,
          message: `Element with data-dessn-id "${targetId}" not found`,
        };
      }

      this.writeAndFormat(ast);

      return {
        success: true,
        message: `Successfully updated ${attributeName} for element with data-dessn-id "${targetId}"`,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to update AST",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Updates a component prop of an element identified by its data-dessn-id
   */
  updateComponentPropByDessnId(
    targetId: string,
    propName: string,
    propValue: string,
  ): ASTUpdateResult {
    try {
      const ast = this.readAndParse();
      let found = false;

      traverse(ast, {
        JSXElement(path) {
          const node = path.node;

          // Check if this element has the target data-dessn-id
          const dessnIdAttr = node.openingElement.attributes.find(
            (attr) =>
              t.isJSXAttribute(attr) &&
              t.isJSXIdentifier(attr.name) &&
              attr.name.name === "data-dessn-id" &&
              t.isStringLiteral(attr.value) &&
              attr.value.value === targetId,
          );

          if (dessnIdAttr) {
            found = true;

            // Find existing prop
            const existingPropIndex = node.openingElement.attributes.findIndex(
              (attr) =>
                t.isJSXAttribute(attr) &&
                t.isJSXIdentifier(attr.name) &&
                attr.name.name === propName,
            );

            // Create new prop value
            const newPropValue = t.stringLiteral(propValue);

            if (existingPropIndex !== -1) {
              // Update existing prop
              const existingProp = node.openingElement.attributes[
                existingPropIndex
              ] as t.JSXAttribute;
              existingProp.value = newPropValue;
            } else {
              // Add new prop
              const newProp = t.jsxAttribute(
                t.jsxIdentifier(propName),
                newPropValue,
              );
              node.openingElement.attributes.push(newProp);
            }
          }
        },
      });

      if (!found) {
        return {
          success: false,
          message: `Element with data-dessn-id "${targetId}" not found`,
        };
      }

      this.writeAndFormat(ast);

      return {
        success: true,
        message: `Successfully updated ${propName} prop for element with data-dessn-id "${targetId}"`,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to update AST",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}

/**
 * Factory function to create an AST updater for a specific file
 */
export function createASTUpdater(
  filePath: string,
  formatAfterUpdate = true,
): ASTUpdater {
  return new ASTUpdater({ filePath, formatAfterUpdate });
}

/**
 * Factory function to create an AST updater from a dessn-id
 */
export function createASTUpdaterFromDessnId(
  dessnId: string,
  formatAfterUpdate = true,
): ASTUpdater {
  const filePath = getFilePathFromDessnId(dessnId);
  return new ASTUpdater({ filePath, formatAfterUpdate });
}
