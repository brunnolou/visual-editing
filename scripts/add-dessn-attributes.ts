#!/usr/bin/env bun
// dessn compiler
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import generate from "@babel/generator";
import { parse } from "@babel/parser";
import traverse from "@babel/traverse";
import * as t from "@babel/types";
import { componentSourceResolver } from "../src/lib/component-source-resolver";
import { getComponentPropsInfo } from "./getComponentPropsInfo";

// Image elements that should get data-dessn-type="img"
const IMG_ELEMENTS = new Set(["img", "Image"]);

function getDessnId(filePath: string, line: number, column: number): string {
  const relativePath = path.relative(process.cwd(), filePath);
  return `${relativePath}:${line}:${column}`;
}

function hasOnlyTextContent(node: t.JSXElement): boolean {
  // Check if the element has exactly one JSXText child (no nested elements or dynamic expressions)
  return node.children.length === 1 && t.isJSXText(node.children[0]);
}

function shouldBeTextType(node: t.JSXElement, filePath: string): boolean {
  if (
    !node.openingElement.name ||
    !t.isJSXIdentifier(node.openingElement.name)
  ) {
    return false;
  }

  // Check if element has only text content (no nested elements or dynamic expressions)
  if (!hasOnlyTextContent(node)) {
    return false;
  }

  // For any other element, if it has only text content and is not a component,
  // mark it as text type
  return !shouldBeComponentType(node, filePath);
}

function shouldBeImgType(node: t.JSXElement): boolean {
  if (
    !node.openingElement.name ||
    !t.isJSXIdentifier(node.openingElement.name)
  ) {
    return false;
  }

  const elementName = node.openingElement.name.name;
  return IMG_ELEMENTS.has(elementName);
}

function shouldBeComponentType(node: t.JSXElement, filePath: string): boolean {
  if (
    !node.openingElement.name ||
    !t.isJSXIdentifier(node.openingElement.name)
  ) {
    return false;
  }

  const elementName = node.openingElement.name.name;

  // Check if it's a capitalized component name (React component convention)
  if (!/^[A-Z]/.test(elementName)) {
    return false;
  }

  // Check if this component is actually imported from somewhere else
  // If we can't resolve its source, it's likely a local component or variable
  const componentSource = componentSourceResolver.resolveComponentSource(
    elementName,
    filePath
  );
  return componentSource !== null;
}

function getComponentName(node: t.JSXElement): string | null {
  if (
    !node.openingElement.name ||
    !t.isJSXIdentifier(node.openingElement.name)
  ) {
    return null;
  }

  const elementName = node.openingElement.name.name;
  // Check if it's a capitalized component name (React component convention)
  return /^[A-Z]/.test(elementName) ? elementName : null;
}

function hasSimpleClassName(node: t.JSXElement): boolean {
  const classNameAttr = node.openingElement.attributes.find(
    (attr) =>
      t.isJSXAttribute(attr) &&
      t.isJSXIdentifier(attr.name) &&
      attr.name.name === "className"
  );

  // If no className attribute exists, it's not a simple className
  if (!classNameAttr || !t.isJSXAttribute(classNameAttr)) {
    return true;
  }

  // Check if className is a simple string literal
  if (t.isStringLiteral(classNameAttr.value)) {
    return true;
  }

  // Check if className is a JSXExpressionContainer with a string literal
  if (
    t.isJSXExpressionContainer(classNameAttr.value) &&
    t.isStringLiteral(classNameAttr.value.expression)
  ) {
    return true;
  }

  // If it's a JSXExpressionContainer with any other expression (function call, template literal, etc.)
  // then it's not a simple className
  return false;
}

function getComponentSource(
  node: t.JSXElement,
  filePath: string
): string | null {
  // Get component name
  const componentNameAttr = node.openingElement.attributes.find(
    (attr) =>
      t.isJSXAttribute(attr) &&
      t.isJSXIdentifier(attr.name) &&
      attr.name.name === "data-dessn-component-name"
  );

  if (
    !componentNameAttr ||
    !t.isJSXAttribute(componentNameAttr) ||
    !t.isStringLiteral(componentNameAttr.value)
  ) {
    return null;
  }

  const componentName = componentNameAttr.value.value;

  // Resolve component source using the component source resolver
  const sourcePath = componentSourceResolver.resolveComponentSource(
    componentName,
    filePath
  );

  if (!sourcePath) {
    console.warn(
      `Could not resolve source for component ${componentName} in ${filePath}`
    );
    return null;
  }

  // Convert to relative path from project root
  const relativePath = path.relative(process.cwd(), sourcePath);
  return relativePath;
}

function hasDessnIgnore(node: t.JSXElement): boolean {
  return node.openingElement.attributes.some(
    (attr) =>
      t.isJSXAttribute(attr) &&
      t.isJSXIdentifier(attr.name) &&
      (attr.name.name === "data-dessn-ignore" || attr.name.name === "data-slot")
  );
}

function removeDessnAttributes(node: t.JSXElement): void {
  node.openingElement.attributes = node.openingElement.attributes.filter(
    (attr) =>
      !(
        t.isJSXAttribute(attr) &&
        t.isJSXIdentifier(attr.name) &&
        (attr.name.name === "data-dessn-type" ||
          attr.name.name === "data-dessn-id" ||
          attr.name.name === "data-dessn-component-name" ||
          attr.name.name === "data-dessn-simple-class" ||
          attr.name.name === "data-dessn-component-props" ||
          attr.name.name === "data-dessn-source")
      )
  );
}

function cleanupDessnAttributes(ast: t.File): void {
  traverse(ast, {
    JSXElement(path) {
      const node = path.node;
      removeDessnAttributes(node);
    },
  });
}

function addDessnAttributes(ast: t.File, filePath: string): void {
  const _idCounter = 0;
  let ignoredDepth = 0;

  traverse(ast, {
    JSXElement: {
      enter(path) {
        const node = path.node;

        // Skip if no opening element or name
        if (
          !node.openingElement.name ||
          !t.isJSXIdentifier(node.openingElement.name)
        ) {
          return;
        }

        // Check if we're entering an ignored context
        if (hasDessnIgnore(node)) {
          ignoredDepth++;
          // Remove any existing data-dessn-* attributes from ignored elements
          removeDessnAttributes(node);
          return;
        }

        // Check if we're in an ignored context
        if (ignoredDepth > 0) {
          // Remove any existing data-dessn-* attributes from ignored elements
          removeDessnAttributes(node);
          return;
        }
      },
      exit(path) {
        const node = path.node;

        // Skip if no opening element or name
        if (
          !node.openingElement.name ||
          !t.isJSXIdentifier(node.openingElement.name)
        ) {
          return;
        }

        // Check if we're exiting an ignored context
        if (hasDessnIgnore(node)) {
          ignoredDepth--;
          return;
        }

        // If we're not in an ignored context, process the element
        if (ignoredDepth === 0) {
          // Determine dessn type
          let dessnType = "div"; // default
          let componentName: string | null = null;

          if (shouldBeTextType(node, filePath)) {
            dessnType = "text";
          } else if (shouldBeImgType(node)) {
            dessnType = "img";
          } else if (shouldBeComponentType(node, filePath)) {
            componentName = getComponentName(node);
            // If component has only text children, it should be "text" type
            if (hasOnlyTextContent(node)) {
              dessnType = "text";
            } else {
              dessnType = "component";
            }
          }

          // Generate dessn id
          const dessnId = getDessnId(
            filePath,
            node.loc?.start?.line || 1,
            node.loc?.start?.column || 1
          );

          // Check if className is simple (string literal)
          const hasSimpleClass = hasSimpleClassName(node);

          // Check if attributes already exist and update them
          const existingAttributes = node.openingElement.attributes;
          let dessnTypeAttr = existingAttributes.find(
            (attr) =>
              t.isJSXAttribute(attr) &&
              t.isJSXIdentifier(attr.name) &&
              attr.name.name === "data-dessn-type"
          ) as t.JSXAttribute | undefined;

          let dessnIdAttr = existingAttributes.find(
            (attr) =>
              t.isJSXAttribute(attr) &&
              t.isJSXIdentifier(attr.name) &&
              attr.name.name === "data-dessn-id"
          ) as t.JSXAttribute | undefined;

          let dessnComponentNameAttr = existingAttributes.find(
            (attr) =>
              t.isJSXAttribute(attr) &&
              t.isJSXIdentifier(attr.name) &&
              attr.name.name === "data-dessn-component-name"
          ) as t.JSXAttribute | undefined;

          let dessnSimpleClassAttr = existingAttributes.find(
            (attr) =>
              t.isJSXAttribute(attr) &&
              t.isJSXIdentifier(attr.name) &&
              attr.name.name === "data-dessn-simple-class"
          ) as t.JSXAttribute | undefined;

          let dessnComponentPropsAttr = existingAttributes.find(
            (attr) =>
              t.isJSXAttribute(attr) &&
              t.isJSXIdentifier(attr.name) &&
              attr.name.name === "data-dessn-component-props"
          ) as t.JSXAttribute | undefined;

          let dessnSourceAttr = existingAttributes.find(
            (attr) =>
              t.isJSXAttribute(attr) &&
              t.isJSXIdentifier(attr.name) &&
              attr.name.name === "data-dessn-source"
          ) as t.JSXAttribute | undefined;

          // Update or add data-dessn-type
          if (dessnTypeAttr) {
            dessnTypeAttr.value = t.stringLiteral(dessnType);
          } else {
            dessnTypeAttr = t.jsxAttribute(
              t.jsxIdentifier("data-dessn-type"),
              t.stringLiteral(dessnType)
            );
            existingAttributes.push(dessnTypeAttr);
          }

          // Update or add data-dessn-id
          if (dessnIdAttr) {
            dessnIdAttr.value = t.stringLiteral(dessnId);
          } else {
            dessnIdAttr = t.jsxAttribute(
              t.jsxIdentifier("data-dessn-id"),
              t.stringLiteral(dessnId)
            );
            existingAttributes.push(dessnIdAttr);
          }

          // Update or add data-dessn-component-name (only for components)
          if (componentName) {
            if (dessnComponentNameAttr) {
              dessnComponentNameAttr.value = t.stringLiteral(componentName);
            } else {
              dessnComponentNameAttr = t.jsxAttribute(
                t.jsxIdentifier("data-dessn-component-name"),
                t.stringLiteral(componentName)
              );
              existingAttributes.push(dessnComponentNameAttr);
            }
          }

          // Update or add data-dessn-simple-class (for elements with simple className)
          if (hasSimpleClass) {
            if (dessnSimpleClassAttr) {
              dessnSimpleClassAttr.value = t.stringLiteral("true");
            } else {
              dessnSimpleClassAttr = t.jsxAttribute(
                t.jsxIdentifier("data-dessn-simple-class"),
                t.stringLiteral("true")
              );
              existingAttributes.push(dessnSimpleClassAttr);
            }
          }

          // Update or add data-dessn-component-props (for components with serializable props)
          if ((dessnType === "component" || componentName) && componentName) {
            const componentPropsInfo = getComponentPropsInfo(node, filePath);
            if (componentPropsInfo) {
              if (dessnComponentPropsAttr) {
                // Use JSX expression instead of string literal
                dessnComponentPropsAttr.value = t.jsxExpressionContainer(
                  t.stringLiteral(componentPropsInfo)
                );
              } else {
                dessnComponentPropsAttr = t.jsxAttribute(
                  t.jsxIdentifier("data-dessn-component-props"),
                  t.jsxExpressionContainer(t.stringLiteral(componentPropsInfo))
                );
                existingAttributes.push(dessnComponentPropsAttr);
              }
            }
          }

          // Update or add data-dessn-source (for components)
          if (componentName) {
            const componentSource = getComponentSource(node, filePath);
            if (componentSource) {
              if (dessnSourceAttr) {
                dessnSourceAttr.value = t.stringLiteral(componentSource);
              } else {
                dessnSourceAttr = t.jsxAttribute(
                  t.jsxIdentifier("data-dessn-source"),
                  t.stringLiteral(componentSource)
                );
                existingAttributes.push(dessnSourceAttr);
              }
            }
          }
        }
      },
    },
  });
}

function processFile(filePath: string): void {
  try {
    console.log(`📝 Processing: ${filePath}`);

    const sourceCode = readFileSync(filePath, "utf-8");

    // Parse the code into AST
    const ast = parse(sourceCode, {
      sourceType: "module",
      plugins: ["jsx", "typescript"],
    });

    // Add dessn attributes
    addDessnAttributes(ast, filePath);

    // Generate code from modified AST
    const output = generate(ast, {
      retainLines: true,
      compact: false,
    });

    // Write the modified code back to file
    writeFileSync(filePath, output.code);

    console.log(`✅ Updated: ${filePath}`);
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error);
  }
}

function cleanupFile(filePath: string): void {
  try {
    console.log(`🧹 Cleaning up: ${filePath}`);

    const sourceCode = readFileSync(filePath, "utf-8");

    // Parse the code into AST
    const ast = parse(sourceCode, {
      sourceType: "module",
      plugins: ["jsx", "typescript"],
    });

    // Remove dessn attributes
    cleanupDessnAttributes(ast);

    // Generate code from modified AST
    const output = generate(ast, {
      retainLines: true,
      compact: false,
    });

    // Write the modified code back to file
    writeFileSync(filePath, output.code);

    console.log(`✅ Cleaned: ${filePath}`);
  } catch (error) {
    console.error(`❌ Error cleaning up ${filePath}:`, error);
  }
}

function findTsxFiles(dir: string): string[] {
  const files: string[] = [];

  function scanDirectory(currentDir: string) {
    const items = readdirSync(currentDir);

    for (const item of items) {
      const fullPath = path.join(currentDir, item);
      const stat = statSync(fullPath);

      if (stat.isDirectory()) {
        scanDirectory(fullPath);
      } else if (item.endsWith(".tsx")) {
        files.push(fullPath);
      }
    }
  }

  scanDirectory(dir);
  return files;
}

async function main() {
  // Get command line arguments
  const args = process.argv.slice(2);
  const targetPath = args[0];
  const isCleanup = args.includes("--cleanup");

  // Show usage if help is requested
  if (args.includes("--help") || args.includes("-h")) {
    console.log(`
🎨 Dessn Attributes Script

Usage:
  bun run scripts/add-dessn-attributes.ts [file-path] [options]

Options:
  --cleanup    Remove all dessn attributes from files
  --help, -h   Show this help message

Examples:
  bun run scripts/add-dessn-attributes.ts                    # Process all TSX files
  bun run scripts/add-dessn-attributes.ts src/App.tsx        # Process single file
  bun run scripts/add-dessn-attributes.ts --cleanup          # Clean all TSX files
  bun run scripts/add-dessn-attributes.ts src/App.tsx --cleanup  # Clean single file
  bun run scripts/add-dessn-attributes.ts --help             # Show this help

The script adds or removes dessn attributes to/from TSX files for visual editing.
Elements with data-dessn-ignore or data-slot attributes are ignored during addition.
    `);
    return;
  }

  if (isCleanup) {
    if (targetPath) {
      // Cleanup single file
      console.log(`🧹 Cleaning up dessn attributes from: ${targetPath}\n`);

      // Check if file exists and is a .tsx file
      if (!targetPath.endsWith(".tsx")) {
        console.error("❌ Error: Target file must be a .tsx file");
        process.exit(1);
      }

      try {
        const stat = statSync(targetPath);
        if (!stat.isFile()) {
          console.error("❌ Error: Target path is not a file");
          process.exit(1);
        }
      } catch (error) {
        console.error("❌ Error: File not found");
        process.exit(1);
      }

      // Cleanup the single file
      cleanupFile(targetPath);

      console.log(`\n✨ Finished cleaning up: ${targetPath}`);

      // Format the file with biome
      console.log("\n🎯 Formatting file with Biome...");
      try {
        const { execSync } = require("node:child_process");
        execSync(`bunx biome format --write "${targetPath}"`, {
          stdio: "pipe",
        });
        console.log(`✅ Formatted: ${targetPath}`);
      } catch (error) {
        console.warn("⚠️ Biome formatting failed:", error);
      }

      console.log(
        "\n🎉 All done! Your TSX file has been cleaned of dessn attributes."
      );
    } else {
      // Cleanup all files
      console.log("🧹 Cleaning up dessn attributes from TSX files...\n");

      // Find all TSX files in src/ and components/ui/
      const srcFiles = findTsxFiles("src");
      const uiFiles = findTsxFiles("src/components/ui");

      const allFiles = [...srcFiles, ...uiFiles];

      if (allFiles.length === 0) {
        console.log("No TSX files found to process.");
        return;
      }

      console.log(`Found ${allFiles.length} TSX files to clean up:\n`);

      // Process each file
      for (const file of allFiles) {
        cleanupFile(file);
      }

      console.log(`\n✨ Finished cleaning up ${allFiles.length} files!`);

      // Format files with biome
      console.log("\n🎯 Formatting files with Biome...");
      try {
        const { execSync } = require("node:child_process");
        for (const file of allFiles) {
          try {
            execSync(`bunx biome format --write "${file}"`, { stdio: "pipe" });
            console.log(`✅ Formatted: ${file}`);
          } catch (formatError) {
            console.warn(
              `⚠️ Biome formatting failed for ${file}:`,
              formatError
            );
          }
        }
      } catch (error) {
        console.warn("⚠️ Biome formatting failed:", error);
      }

      console.log(
        "\n🎉 All done! Your TSX files have been cleaned of dessn attributes."
      );
    }
    return;
  }

  if (targetPath) {
    // Process single file (existing behavior)
    console.log(`🎨 Adding dessn attributes to: ${targetPath}\n`);

    // Check if file exists and is a .tsx file
    if (!targetPath.endsWith(".tsx")) {
      console.error("❌ Error: Target file must be a .tsx file");
      process.exit(1);
    }

    try {
      const stat = statSync(targetPath);
      if (!stat.isFile()) {
        console.error("❌ Error: Target path is not a file");
        process.exit(1);
      }
    } catch (error) {
      console.error("❌ Error: File not found");
      process.exit(1);
    }

    // Process the single file
    processFile(targetPath);

    console.log(`\n✨ Finished processing: ${targetPath}`);

    // Format the file with biome
    console.log("\n🎯 Formatting file with Biome...");
    try {
      const { execSync } = require("node:child_process");
      execSync(`bunx biome format --write "${targetPath}"`, { stdio: "pipe" });
      console.log(`✅ Formatted: ${targetPath}`);
    } catch (error) {
      console.warn("⚠️ Biome formatting failed:", error);
    }

    console.log("\n🎉 All done! Your TSX file now has dessn attributes.");
  } else {
    // Process all files (existing behavior)
    console.log("🎨 Adding dessn attributes to TSX files...\n");

    // Find all TSX files in src/ and components/ui/
    const srcFiles = findTsxFiles("src");
    const uiFiles = findTsxFiles("src/components/ui");

    const allFiles = [...srcFiles, ...uiFiles];

    if (allFiles.length === 0) {
      console.log("No TSX files found to process.");
      return;
    }

    console.log(`Found ${allFiles.length} TSX files to process:\n`);

    // Process each file
    for (const file of allFiles) {
      processFile(file);
    }

    console.log(`\n✨ Finished processing ${allFiles.length} files!`);

    // Format files with biome
    console.log("\n🎯 Formatting files with Biome...");
    try {
      const { execSync } = require("node:child_process");
      for (const file of allFiles) {
        try {
          execSync(`bunx biome format --write "${file}"`, { stdio: "pipe" });
          console.log(`✅ Formatted: ${file}`);
        } catch (formatError) {
          console.warn(`⚠️ Biome formatting failed for ${file}:`, formatError);
        }
      }
    } catch (error) {
      console.warn("⚠️ Biome formatting failed:", error);
    }

    console.log("\n🎉 All done! Your TSX files now have dessn attributes.");
  }
}

// Run the script
main().catch(console.error);
