import { useCallback, useEffect, useMemo, useState } from "react";

interface ComponentProp {
  name: string;
  selectedValue?: string;
  defaultValue?: string;
}

export function useVisualEditor() {
  const [isEditMode, setIsEditMode] = useState(false);

  const [selectedElement, setSelectedElement] = useState<HTMLElement | null>(
    null,
  );

  const [editingClassName, setEditingClassName] = useState<string>("");

  const [editingComponentProps, setEditingComponentProps] = useState<
    Record<string, string>
  >({});

  // Track optimistic updates for className
  const [optimisticClassNameUpdates, setOptimisticClassNameUpdates] = useState<
    Map<string, { original: string; optimistic: string }>
  >(new Map());

  useEffect(() => {
    document.body.setAttribute(
      "data-vibeviz-edit-mode",
      isEditMode ? "true" : "false",
    );
  }, [isEditMode]);

  const updateText = useCallback(async (targetId: string, newText: string) => {
    try {
      const response = await fetch("/api/update-ast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetId,
          newText,
        }),
      });

      const result = await response.json();
      if (result.success) {
        console.log("Text update successful:", result.message);
      } else {
        console.error("Text update failed:", result.error);
      }
    } catch (error) {
      console.error("Error calling update API:", error);
    }
  }, []);

  const updateAttribute = useCallback(
    async (targetId: string, attributeName: string, attributeValue: string) => {
      try {
        const response = await fetch("/api/update-attribute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetId,
            attributeName,
            attributeValue,
          }),
        });

        const result = await response.json();
        if (result.success) {
          console.log("Attribute update successful:", result.message);
        } else {
          console.error("Attribute update failed:", result.error);
        }
      } catch (error) {
        console.error("Error calling update attribute API:", error);
      }
    },
    [],
  );

  const updateComponentProp = useCallback(
    async (targetId: string, propName: string, propValue: string) => {
      try {
        const response = await fetch("/api/update-component-prop", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetId,
            propName,
            propValue,
          }),
        });

        const result = await response.json();
        if (result.success) {
          console.log("Component prop update successful:", result.message);
        } else {
          console.error("Component prop update failed:", result.error);
        }
      } catch (error) {
        console.error("Error calling update component prop API:", error);
      }
    },
    [],
  );

  // Get className from component props instead of DOM
  const getClassNameFromProps = useCallback((element: HTMLElement): string => {
    const componentPropsAttr = element.getAttribute(
      "data-vibeviz-component-props",
    );
    if (componentPropsAttr) {
      try {
        const componentProps = JSON.parse(
          componentPropsAttr,
        ) as ComponentProp[];
        const classNameProp = componentProps.find(
          (prop) => prop.name === "className",
        );
        if (classNameProp) {
          return (
            classNameProp.selectedValue || classNameProp.defaultValue || ""
          );
        }
      } catch (error) {
        console.error("Error parsing component props:", error);
      }
    }

    // Fallback to DOM className if no component props
    return element.className || "";
  }, []);

  // Parse class names into a Set for efficient operations
  const parseClassNames = useCallback((className: string): Set<string> => {
    return new Set(className.split(" ").filter(Boolean));
  }, []);

  // Apply className changes using classList operations for minimal changes
  const applyClassNameChanges = useCallback(
    (element: HTMLElement, newClassName: string, originalClassName: string) => {
      if (!element) return;

      // Parse class names into Sets for efficient operations
      const originalClasses = parseClassNames(originalClassName);
      const newClasses = parseClassNames(newClassName);

      // Remove classes that are no longer present
      originalClasses.forEach((className) => {
        if (!newClasses.has(className)) {
          element.classList.remove(className);
        }
      });

      // Add new classes that weren't present before
      newClasses.forEach((className) => {
        if (!originalClasses.has(className)) {
          element.classList.add(className);
        }
      });
    },
    [parseClassNames],
  );

  // Optimistic className update with rollback capability
  const updateClassNameOptimistically = useCallback(
    (element: HTMLElement, newClassName: string) => {
      if (!element) return;

      const vibeVizId = element.getAttribute("data-vibeviz-id");
      if (!vibeVizId) return;

      const originalClassName = getClassNameFromProps(element);

      // Store the optimistic update
      setOptimisticClassNameUpdates((prev) =>
        new Map(prev).set(vibeVizId, {
          original: originalClassName,
          optimistic: newClassName,
        }),
      );

      // Apply the change optimistically
      applyClassNameChanges(element, newClassName, originalClassName);
    },
    [getClassNameFromProps, applyClassNameChanges],
  );

  // Handle individual class operations
  const handleClassOperation = useCallback(
    (
      element: HTMLElement,
      operation: "add" | "remove" | "toggle",
      className: string,
    ) => {
      if (!element) return;

      const vibeVizId = element.getAttribute("data-vibeviz-id");
      if (!vibeVizId) return;

      const originalClassName = getClassNameFromProps(element);
      const originalClasses = parseClassNames(originalClassName);
      let newClasses: Set<string>;

      switch (operation) {
        case "add":
          if (originalClasses.has(className)) return; // Already present
          newClasses = new Set(Array.from(originalClasses).concat(className));
          break;
        case "remove":
          if (!originalClasses.has(className)) return; // Not present
          newClasses = new Set(Array.from(originalClasses));
          newClasses.delete(className);
          break;
        case "toggle":
          newClasses = new Set(Array.from(originalClasses));
          if (newClasses.has(className)) {
            newClasses.delete(className);
          } else {
            newClasses.add(className);
          }
          break;
        default:
          return;
      }

      const newClassName = Array.from(newClasses).join(" ");

      // Apply optimistic update
      updateClassNameOptimistically(element, newClassName);

      // Update the editing state
      setEditingClassName(newClassName);
    },
    [getClassNameFromProps, parseClassNames, updateClassNameOptimistically],
  );

  // Rollback optimistic className update
  const rollbackClassNameUpdate = useCallback(
    (element: HTMLElement) => {
      if (!element) return;

      const vibeVizId = element.getAttribute("data-vibeviz-id");
      if (!vibeVizId) return;

      const update = optimisticClassNameUpdates.get(vibeVizId);
      if (update) {
        // Revert to original className
        applyClassNameChanges(element, update.original, update.optimistic);

        // Remove from optimistic updates
        setOptimisticClassNameUpdates((prev) => {
          const newMap = new Map(prev);
          newMap.delete(vibeVizId);
          return newMap;
        });
      }
    },
    [optimisticClassNameUpdates, applyClassNameChanges],
  );

  // Handle className input changes with optimistic updates
  const handleClassNameChange = useCallback(
    (newClassName: string) => {
      setEditingClassName(newClassName);

      // Apply optimistic update
      if (selectedElement) {
        updateClassNameOptimistically(selectedElement, newClassName);
      }
    },
    [selectedElement, updateClassNameOptimistically],
  );

  // Save className changes to server with optimistic updates
  const saveClassNameChanges = useCallback(async () => {
    if (!selectedElement || !editingClassName) return;

    const vibeVizId = selectedElement.getAttribute("data-vibeviz-id");
    if (!vibeVizId) {
      console.warn("Element missing data-vibeviz-id");
      return;
    }

    try {
      // Update the component prop instead of attribute
      await updateComponentProp(vibeVizId, "className", editingClassName);

      // Remove from optimistic updates on success
      setOptimisticClassNameUpdates((prev) => {
        const newMap = new Map(prev);
        newMap.delete(vibeVizId);
        return newMap;
      });

      console.log("ClassName update successful");
    } catch (error) {
      console.error("Failed to update className:", error);
      // Rollback optimistic update on error
      rollbackClassNameUpdate(selectedElement);
    }
  }, [
    selectedElement,
    editingClassName,
    updateComponentProp,
    rollbackClassNameUpdate,
  ]);

  // Handle component prop changes
  const handleComponentPropChange = useCallback(
    (propName: string, propValue: string) => {
      setEditingComponentProps((prev) => ({
        ...prev,
        [propName]: propValue,
      }));
    },
    [],
  );

  // Save component prop changes to server
  const saveComponentPropChanges = useCallback(
    async (propName: string) => {
      if (!selectedElement || !editingComponentProps[propName]) {
        return;
      }

      const vibeVizId = selectedElement.getAttribute("data-vibeviz-id");
      if (!vibeVizId) {
        return;
      }

      try {
        await updateComponentProp(
          vibeVizId,
          propName,
          editingComponentProps[propName],
        );
        console.log(`Component prop ${propName} updated successfully`);
      } catch (error) {
        console.error(`Error updating component prop ${propName}:`, error);
      }
    },
    [selectedElement, editingComponentProps, updateComponentProp],
  );

  // Save component prop changes with direct value
  const saveComponentPropChangesWithValue = useCallback(
    async (propName: string, propValue: string) => {
      if (!selectedElement) {
        return;
      }

      const vibeVizId = selectedElement.getAttribute("data-vibeviz-id");
      if (!vibeVizId) {
        return;
      }

      try {
        await updateComponentProp(vibeVizId, propName, propValue);
        console.log(
          `Component prop ${propName} updated successfully with value: ${propValue}`,
        );
      } catch (error) {
        console.error(`Error updating component prop ${propName}:`, error);
      }
    },
    [selectedElement, updateComponentProp],
  );

  const handleElementClick = useCallback(
    async (event: Event) => {
      // Only handle clicks if edit mode is enabled
      if (!isEditMode) return;

      const target = event.target as HTMLElement;

      // Ensure target is an HTMLElement and has getAttribute method
      if (
        !target ||
        !("getAttribute" in target) ||
        typeof target.getAttribute !== "function"
      ) {
        return;
      }

      // Check if element has data-vibeviz-id (all elements should have this)
      const vibeVizId = target.getAttribute("data-vibeviz-id");
      if (!vibeVizId) {
        return;
      }

      // Prevent default behavior and stop propagation
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      // Clear previous selection
      if (selectedElement) {
        selectedElement.removeAttribute("data-vibeviz-selected");
      }

      // Set new selection
      setSelectedElement(target);
      target.setAttribute("data-vibeviz-selected", "");

      // Initialize className editing state only for elements with simple className
      const hasSimpleClass =
        target.getAttribute("data-vibeviz-simple-class") === "true";
      if (hasSimpleClass) {
        setEditingClassName(getClassNameFromProps(target) || "");
      } else {
        setEditingClassName("");
      }

      // Initialize component props editing state for components
      const componentPropsAttr = target.getAttribute(
        "data-vibeviz-component-props",
      );
      if (componentPropsAttr) {
        try {
          const componentProps = JSON.parse(componentPropsAttr);
          const currentProps: Record<string, string> = {};

          componentProps.forEach((prop: ComponentProp) => {
            if (
              prop.selectedValue !== undefined &&
              prop.selectedValue !== null &&
              prop.selectedValue !== ""
            ) {
              currentProps[prop.name] = prop.selectedValue;
            } else if (prop.defaultValue !== undefined) {
              currentProps[prop.name] = prop.defaultValue;
            }
          });

          setEditingComponentProps(currentProps);
        } catch (error) {
          console.error("Error parsing component props:", error);
          setEditingComponentProps({});
        }
      } else {
        setEditingComponentProps({});
      }

      // Only make contentEditable if it's a text element
      if (target.getAttribute("data-vibeviz-type") === "text") {
        // Make element contentEditable
        target.contentEditable = "true";
        target.focus();

        // Store original text for comparison
        const originalText = target.textContent || "";

        // Handle keydown events
        const handleKeyDown = async (e: KeyboardEvent) => {
          // Only prevent specific problematic keys, allow normal text input
          if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();

            if (e.shiftKey) {
              // Shift+Enter: Insert new line
              document.execCommand("insertLineBreak");
            } else {
              // Enter: Submit changes
              const newText = target.textContent || "";

              // Only update if text actually changed
              if (newText !== originalText) {
                try {
                  await updateText(vibeVizId, newText);
                } catch (error) {
                  console.error("Failed to update text:", error);
                  // Revert to original text on error
                  target.textContent = originalText;
                }
              }

              // Exit edit mode
              target.contentEditable = "false";
              target.blur();
              target.removeEventListener("keydown", handleKeyDown);
              target.removeEventListener("blur", handleBlur);
            }
          } else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();

            // Revert to original text and exit edit mode
            target.textContent = originalText;
            target.contentEditable = "false";
            target.blur();
            target.removeEventListener("keydown", handleKeyDown);
            target.removeEventListener("blur", handleBlur);
          } else if (e.key === "Tab") {
            // Prevent tab navigation while editing
            e.preventDefault();
            e.stopPropagation();
          } else if (e.key === " " && e.target !== target) {
            // Prevent space key on buttons/other elements, but allow in contentEditable
            e.preventDefault();
            e.stopPropagation();
          }
          // All other keys (letters, numbers, etc.) are allowed for normal text input
        };

        // Handle blur events (click outside)
        const handleBlur = () => {
          const newText = target.textContent || "";

          // Only update if text actually changed
          if (newText !== originalText) {
            updateText(vibeVizId, newText).catch((error) => {
              console.error("Failed to update text:", error);
              // Revert to original text on error
              target.textContent = originalText;
            });
          }

          // Exit edit mode
          target.contentEditable = "false";
          target.removeEventListener("keydown", handleKeyDown);
          target.removeEventListener("blur", handleBlur);
        };

        // Add event listeners
        target.addEventListener("keydown", handleKeyDown);
        target.addEventListener("blur", handleBlur);
      }
    },
    [updateText, isEditMode, selectedElement, getClassNameFromProps],
  );

  // Bind events when edit mode is enabled
  useEffect(() => {
    if (!isEditMode) return;

    // Add global event listeners
    document.addEventListener("click", handleElementClick);
    // document.addEventListener("mouseenter", handleElementMouseEnter, true);
    // document.addEventListener("mouseleave", handleElementMouseLeave, true);

    return () => {
      // Cleanup event listeners
      document.removeEventListener("click", handleElementClick);
      // document.removeEventListener("mouseenter", handleElementMouseEnter, true);
      // document.removeEventListener("mouseleave", handleElementMouseLeave, true);
    };
  }, [handleElementClick, isEditMode]);

  // Clean up any active editing when edit mode is disabled
  useEffect(() => {
    if (!isEditMode) {
      // Remove hover attributes from all elements
      const hoverElements = document.querySelectorAll("[data-vibeviz-hover]");
      hoverElements.forEach((element) => {
        element.removeAttribute("data-vibeviz-hover");
      });

      // Remove selected attributes from all elements
      const selectedElements = document.querySelectorAll(
        "[data-vibeviz-selected]",
      );
      selectedElements.forEach((element) => {
        element.removeAttribute("data-vibeviz-selected");
      });

      // Clear selected element state
      setSelectedElement(null);

      // Exit any active contentEditable elements
      const editableElements = document.querySelectorAll(
        "[contenteditable='true']",
      );
      editableElements.forEach((element) => {
        if (element instanceof HTMLElement) {
          element.contentEditable = "false";
          element.blur();
        }
      });
    }
  }, [isEditMode]);

  const toggleEditMode = useCallback(() => {
    setIsEditMode((prev) => !prev);
  }, []);

  // Get sidebar content data
  const selectElementData = useMemo(() => {
    if (!isEditMode) return null;

    // Get className from props instead of DOM
    const selectedClassName = selectedElement
      ? getClassNameFromProps(selectedElement)
      : null;
    const selectedType =
      selectedElement?.getAttribute("data-vibeviz-type");
    const selectedId = selectedElement?.getAttribute("data-vibeviz-id");
    const hasSimpleClass =
      selectedElement?.getAttribute("data-vibeviz-simple-class") === "true";

    // Parse component props if available
    let componentProps = null;
    const componentPropsAttr = selectedElement?.getAttribute(
      "data-vibeviz-component-props",
    );
    if (componentPropsAttr) {
      try {
        componentProps = JSON.parse(componentPropsAttr);
      } catch (error) {
        console.error("Error parsing component props:", error);
      }
    }

    return {
      selectedElement: selectedElement
        ? selectedElement.getAttribute("data-vibeviz-component-name") ||
          selectedElement.tagName.toLowerCase()
        : null,
      selectedClassName,
      selectedType,
      selectedId,
      editingClassName,
      hasSimpleClass,
      componentProps,
      editingComponentProps,
    };
  }, [
    isEditMode,
    selectedElement,
    getClassNameFromProps,
    editingClassName,
    editingComponentProps,
  ]);

  return {
    isEditMode,
    toggleEditMode,
    updateText,
    updateAttribute,
    selectElementData,
    handleClassNameChange,
    saveClassNameChanges,
    handleComponentPropChange,
    saveComponentPropChanges,
    saveComponentPropChangesWithValue,
    handleClassOperation,
    optimisticClassNameUpdates,
  };
}
