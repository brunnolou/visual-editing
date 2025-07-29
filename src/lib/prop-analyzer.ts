import { Project } from "ts-morph";

export interface PropInfo {
  name: string;
  type: string;
  possibleValues?: string[];
  isOptional: boolean;
  defaultValue?: string;
}

export interface ComponentProps {
  componentName: string;
  props: PropInfo[];
}

export class PropAnalyzer {
  private project: Project;

  constructor() {
    this.project = new Project({
      tsConfigFilePath: "tsconfig.json",
    });
  }

  /**
   * Analyzes a component to extract its prop information
   */
  analyzeComponentProps(
    componentName: string,
    filePath: string
  ): ComponentProps | null {
    try {
      const sourceFile = this.project.getSourceFile(filePath);
      if (!sourceFile) {
        return null;
      }

      // Find the component function/const
      const component = this.findComponent(sourceFile, componentName);
      if (!component) {
        return null;
      }

      // Extract props type
      const propsType = this.extractPropsType(component);
      if (!propsType) {
        return null;
      }

      // Analyze the props type
      const props = this.analyzePropsType(propsType);

      return {
        componentName,
        props,
      };
    } catch (error) {
      console.error(`Error analyzing component ${componentName}:`, error);
      return null;
    }
  }

  private findComponent(sourceFile: any, componentName: string) {
    // Look for function declarations
    const functionDeclarations = sourceFile.getFunctions();
    for (const func of functionDeclarations) {
      const funcName = func.getName();
      if (funcName === componentName) {
        return func;
      }
    }

    // Look for variable declarations (const Component = ...)
    const variableDeclarations = sourceFile.getVariableDeclarations();
    for (const varDecl of variableDeclarations) {
      const name = varDecl.getName();
      if (name === componentName) {
        return varDecl;
      }
    }

    // Look for exported declarations
    const exportedDeclarations = sourceFile.getExportedDeclarations();
    for (const [name, declarations] of exportedDeclarations) {
      if (name === componentName && declarations.length > 0) {
        return declarations[0];
      }
    }

    return null;
  }

  private extractPropsType(component: any) {
    try {
      // Get the component's parameters
      const parameters = component.getParameters?.();
      if (parameters && parameters.length > 0) {
        const firstParam = parameters[0];
        const paramType = firstParam.getType();

        // Handle destructured props
        if (paramType.isObject()) {
          return paramType;
        }

        // Handle explicit props type
        const typeNode = firstParam.getTypeNode();
        if (typeNode) {
          const resolvedType = this.project
            .getTypeChecker()
            .getTypeAtLocation(typeNode);
          return resolvedType;
        }
      }

      // Try to get the type from the component itself
      const componentType = component.getType();
      if (componentType) {
        return componentType;
      }

      return null;
    } catch (error) {
      console.warn(`Error extracting props type:`, error);
      return null;
    }
  }

  private analyzePropsType(propsType: any): PropInfo[] {
    const props: PropInfo[] = [];

    try {
      // For intersection types (like React.ComponentProps<"button"> & VariantProps<...>)
      // we need to look at each part of the intersection
      if (propsType.isIntersection?.()) {
        console.log("🔍 Found intersection type:", propsType.getText?.());
        const intersectionTypes = propsType.getIntersectionTypes?.();
        if (intersectionTypes) {
          for (let i = 0; i < intersectionTypes.length; i++) {
            const intersectionType = intersectionTypes[i];
            console.log("🔍 Intersection type part:", intersectionType.getText?.());
            const intersectionProps = this.analyzePropsType(intersectionType);
            props.push(...intersectionProps);
          }
        }

        return props;
      }

      const properties = propsType.getProperties?.();
      if (!properties) {
        console.log("🔍 No properties found for type:", propsType.getText?.());
        return props;
      }

      console.log("🔍 Found properties for type:", propsType.getText?.());
      for (const property of properties) {
        try {
          const propName = property.getName();

          // Try different methods to get the property type
          let propType = property.getValueType?.();
          if (!propType) {
            propType = property.getType?.();
          }
          if (!propType) {
            // Try getting the type from the property symbol
            const propSymbol = property.getValueDeclaration?.();
            if (propSymbol) {
              propType = propSymbol.getType?.();
            }
          }

          if (!propType) {
            continue;
          }

          const propSymbol = property.getValueDeclaration?.();
          const isOptional = propSymbol?.hasQuestionToken?.() || false;
          const defaultValue = this.extractDefaultValue(propSymbol);

          const propInfo: PropInfo = {
            name: propName,
            type: propType.getText?.() || propType.toString(),
            isOptional,
            defaultValue,
          };

          // Extract possible values for union types
          const possibleValues = this.extractPossibleValues(propType);

          if (possibleValues.length > 0) {
            propInfo.possibleValues = possibleValues;
          }

          // Try to resolve complex types like VariantProps
          if (propType.getText?.().includes("VariantProps")) {
            console.log("🔍 Found VariantProps type:", propType.getText?.());
            const typeChecker = this.project.getTypeChecker();
            
            // Try to get the resolved type
            const resolvedType = typeChecker.getTypeAtLocation(propType);
            if (resolvedType && resolvedType !== propType) {
              console.log("🔍 Resolved VariantProps type:", resolvedType.getText?.());
              // Re-analyze with the resolved type
              const resolvedProps = this.analyzePropsType(resolvedType);
              if (resolvedProps.length > 0) {
                // Replace the current prop with the resolved one
                const resolvedProp = resolvedProps.find(p => p.name === propName);
                if (resolvedProp) {
                  propInfo.type = resolvedProp.type;
                  if (resolvedProp.possibleValues) {
                    propInfo.possibleValues = resolvedProp.possibleValues;
                  }
                }
              }
            }
          }

          props.push(propInfo);
        } catch (error) {
          console.warn(`Error analyzing property:`, error);
          continue;
        }
      }
    } catch (error) {
      console.warn(`Error analyzing props type:`, error);
    }

    return props;
  }

    private extractPossibleValues(propType: any): string[] {
    const values: string[] = [];

    try {
      // Get the type text first to check for complex types
      const typeText = propType.getText?.() || propType.toString();

      // Special handling for React.ReactNode and similar complex types
      if (typeText.includes("React.ReactNode") || typeText.includes("ReactNode")) {
        // Don't include ReactNode as it's too complex for simple editing
        return [];
      }

      // Handle union types
      if (propType.isUnion?.()) {
        const unionTypes = propType.getUnionTypes?.();
        if (unionTypes) {
          for (const unionType of unionTypes) {
            const value = this.extractLiteralValue(unionType);

            if (value !== null) values.push(value);
          }
        }
      } else {
        // Handle string literal types
        const literalValue = this.extractLiteralValue(propType);

        if (literalValue !== null) values.push(literalValue);
      }

      // Handle primitive types that aren't literals

      // For boolean types, add true/false as possible values
      if (typeText === "boolean") {
        values.push("true", "false");
      }

      // For union types that include boolean, also add true/false
      if (propType.isUnion?.()) {
        const unionTypes = propType.getUnionTypes?.();
        if (unionTypes) {
          const hasBoolean = unionTypes.some((unionType: any) => {
            const typeText = unionType.getText?.() || unionType.toString();
            return typeText === "boolean";
          });

          if (hasBoolean) {
            values.push("true", "false");
          }
        }
      }
    } catch (error) {
      console.warn(`Error extracting possible values:`, error);
    }

    // Filter out null values and return only valid values
    return values.filter((value) => value !== null && value !== undefined);
  }

  private extractLiteralValue(type: any): string | null {
    try {
      // Handle string literal types
      if (type.isStringLiteral?.()) {
        return type.getStringLiteralValue?.();
      }

      // Handle number literal types
      if (type.isNumberLiteral?.()) {
        return type.getNumberLiteralValue?.()?.toString();
      }

      // Handle boolean literal types
      if (type.isBooleanLiteral?.()) {
        return type.getBooleanLiteralValue?.()?.toString();
      }

      // Don't include null or undefined as possible values for editing
      const typeText = type.getText?.() || type.toString();
      if (typeText === "null" || typeText === "undefined") {
        return null;
      }

      // For string types that might be literals, try to get the value
      if (typeText.startsWith('"') && typeText.endsWith('"')) {
        return typeText.slice(1, -1);
      }

      return null;
    } catch (error) {
      console.warn(`Error extracting literal value:`, error);
      return null;
    }
  }

  private extractDefaultValue(propSymbol: any): string | undefined {
    // This is a simplified version - in practice, you'd need to analyze
    // the component's default props or parameter defaults
    return undefined;
  }
}

// Singleton instance
export const propAnalyzer = new PropAnalyzer();
