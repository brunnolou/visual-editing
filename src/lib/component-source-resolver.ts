import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";
import * as t from "@babel/types";

export interface ComponentSourceInfo {
  sourcePath: string;
  componentName: string;
}

export class ComponentSourceResolver {
  private importCache = new Map<string, Map<string, string>>();

  /**
   * Resolves the source location of a component by analyzing import statements
   * @param componentName - The name of the component to find
   * @param currentFilePath - The file where the component is being used
   * @returns The source path of the component or null if not found
   */
  resolveComponentSource(
    componentName: string,
    currentFilePath: string
  ): string | null {
    try {
      // Check cache first
      const cacheKey = `${currentFilePath}:${componentName}`;
      if (this.importCache.has(cacheKey)) {
        return this.importCache.get(cacheKey)?.get(componentName) || null;
      }

      // Parse the current file to find imports
      const sourceCode = readFileSync(currentFilePath, "utf-8");
      const ast = parse(sourceCode, {
        sourceType: "module",
        plugins: ["jsx", "typescript"],
      });

      const imports = this.extractImports(ast, currentFilePath);

      // Cache the results
      this.importCache.set(cacheKey, imports);

      return imports.get(componentName) || null;
    } catch (error) {
      console.warn(
        `Error resolving component source for ${componentName} in ${currentFilePath}:`,
        error
      );
      return null;
    }
  }

  /**
   * Extracts all import statements from an AST and resolves their paths
   */
  private extractImports(
    ast: t.File,
    currentFilePath: string
  ): Map<string, string> {
    const imports = new Map<string, string>();
    const currentDir = path.dirname(currentFilePath);

    // Walk through the AST manually to find import declarations
    for (const statement of ast.program.body) {
      if (t.isImportDeclaration(statement)) {
        const importPath = statement.source.value;

        // Skip if not a relative, absolute path, or @ alias
        if (!importPath.startsWith(".") && !importPath.startsWith("/") && !importPath.startsWith("@/")) {
          continue;
        }

        // Resolve the import path
        let resolvedPath: string;
        if (importPath.startsWith("/")) {
          resolvedPath = path.resolve(process.cwd(), importPath);
        } else if (importPath.startsWith("@/")) {
          // Handle @ alias - replace @/ with src/
          const aliasPath = importPath.replace("@/", "src/");
          resolvedPath = path.resolve(process.cwd(), aliasPath);
        } else {
          resolvedPath = path.resolve(currentDir, importPath);
        }

        // Handle different file extensions
        const possibleExtensions = [".tsx", ".ts", ".jsx", ".js"];
        let finalPath = resolvedPath;

        // If the path doesn't have an extension, try to find the file
        if (!path.extname(resolvedPath)) {
          for (const ext of possibleExtensions) {
            const testPath = resolvedPath + ext;
            if (existsSync(testPath)) {
              finalPath = testPath;
              break;
            }
          }
        }

        // If still no extension and file doesn't exist, try with .tsx
        if (!path.extname(finalPath) && !existsSync(finalPath)) {
          finalPath = resolvedPath + ".tsx";
        }

        // Process the import specifiers
        statement.specifiers.forEach((specifier) => {
          if (t.isImportSpecifier(specifier)) {
            const importedName = t.isIdentifier(specifier.imported)
              ? specifier.imported.name
              : specifier.local.name;
            const localName = specifier.local.name;

            // Store both the imported name and local name
            imports.set(localName, finalPath);
            if (importedName !== localName) {
              imports.set(importedName, finalPath);
            }
          } else if (t.isImportDefaultSpecifier(specifier)) {
            imports.set(specifier.local.name, finalPath);
          } else if (t.isImportNamespaceSpecifier(specifier)) {
            // For namespace imports, we can't easily determine individual components
            // This is a limitation of the current approach
          }
        });
      }
    }

    return imports;
  }

  /**
   * Clears the import cache
   */
  clearCache(): void {
    this.importCache.clear();
  }
}

// Singleton instance
export const componentSourceResolver = new ComponentSourceResolver();
