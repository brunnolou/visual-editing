import { useState, useEffect } from "react";
import {
  AlignVerticalSpaceAround,
  AlignHorizontalSpaceAround,
  BetweenHorizontalStart,
  Maximize,
  Minimize,
  ArrowLeftFromLine,
  Columns3,
  Rows3,
} from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";

type CSSPropertyEditorProps = {
  currentClassName: string;
  onClassNameChange: (className: string) => void;
  onBlur: () => void;
};

export function CSSPropertyEditor({
  currentClassName,
  onClassNameChange,
  onBlur,
}: CSSPropertyEditorProps) {
  // State for individual padding mode
  const [isIndividualPadding, setIsIndividualPadding] = useState(false);

  // Parse current className to extract values
  const parseClassName = (className: string) => {
    const gapMatch = className.match(/\bgap-(\d+)\b/);
    const paddingMatch = className.match(/\bp-(\d+)\b/);
    const paddingXMatch = className.match(/\bpx-(\d+)\b/);
    const paddingYMatch = className.match(/\bpy-(\d+)\b/);
    const paddingTopMatch = className.match(/\bpt-(\d+)\b/);
    const paddingRightMatch = className.match(/\bpr-(\d+)\b/);
    const paddingBottomMatch = className.match(/\bpb-(\d+)\b/);
    const paddingLeftMatch = className.match(/\bpl-(\d+)\b/);

    // Detect flex direction
    const hasFlexCol = className.includes("flex-col");
    const hasFlex = className.includes("flex");
    const flexDirection = hasFlexCol ? "column" : hasFlex ? "row" : "row";

    return {
      flexDirection,
      gap: gapMatch ? parseInt(gapMatch[1]) : 0,
      paddingX: paddingXMatch
        ? parseInt(paddingXMatch[1])
        : paddingMatch
          ? parseInt(paddingMatch[1])
          : 0,
      paddingY: paddingYMatch
        ? parseInt(paddingYMatch[1])
        : paddingMatch
          ? parseInt(paddingMatch[1])
          : 0,
      paddingTop: paddingTopMatch
        ? parseInt(paddingTopMatch[1])
        : paddingYMatch
          ? parseInt(paddingYMatch[1])
          : paddingMatch
            ? parseInt(paddingMatch[1])
            : 0,
      paddingRight: paddingRightMatch
        ? parseInt(paddingRightMatch[1])
        : paddingXMatch
          ? parseInt(paddingXMatch[1])
          : paddingMatch
            ? parseInt(paddingMatch[1])
            : 0,
      paddingBottom: paddingBottomMatch
        ? parseInt(paddingBottomMatch[1])
        : paddingYMatch
          ? parseInt(paddingYMatch[1])
          : paddingMatch
            ? parseInt(paddingMatch[1])
            : 0,
      paddingLeft: paddingLeftMatch
        ? parseInt(paddingLeftMatch[1])
        : paddingXMatch
          ? parseInt(paddingXMatch[1])
          : paddingMatch
            ? parseInt(paddingMatch[1])
            : 0,
    };
  };

  // Detect individual padding mode on mount and when className changes
  useEffect(() => {
    const paddingTopMatch = currentClassName.match(/\bpt-(\d+)\b/);
    const paddingRightMatch = currentClassName.match(/\bpr-(\d+)\b/);
    const paddingBottomMatch = currentClassName.match(/\bpb-(\d+)\b/);
    const paddingLeftMatch = currentClassName.match(/\bpl-(\d+)\b/);

    const hasIndividualPadding =
      paddingTopMatch ||
      paddingRightMatch ||
      paddingBottomMatch ||
      paddingLeftMatch;

    setIsIndividualPadding(!!hasIndividualPadding);
  }, [currentClassName]);

  // Build className from values
  const buildClassName = (values: {
    flexDirection: string;
    gap: number;
    paddingX: number;
    paddingY: number;
    paddingTop: number;
    paddingRight: number;
    paddingBottom: number;
    paddingLeft: number;
  }) => {
    // Split current className into individual classes
    const existingClasses = currentClassName.split(" ").filter(Boolean);

    // Remove existing flex, gap and padding classes
    const filteredClasses = existingClasses.filter(
      (cls) =>
        !cls.startsWith("flex") &&
        !cls.startsWith("gap-") &&
        !cls.startsWith("p-") &&
        !cls.startsWith("px-") &&
        !cls.startsWith("py-") &&
        !cls.startsWith("pt-") &&
        !cls.startsWith("pr-") &&
        !cls.startsWith("pb-") &&
        !cls.startsWith("pl-"),
    );

    // Add flex classes
    filteredClasses.push("flex");
    if (values.flexDirection === "column") {
      filteredClasses.push("flex-col");
    }

    // Add new gap class if needed
    if (values.gap > 0) {
      filteredClasses.push(`gap-${values.gap}`);
    }

    if (isIndividualPadding) {
      // Individual padding classes
      if (values.paddingTop > 0)
        filteredClasses.push(`pt-${values.paddingTop}`);
      if (values.paddingRight > 0)
        filteredClasses.push(`pr-${values.paddingRight}`);
      if (values.paddingBottom > 0)
        filteredClasses.push(`pb-${values.paddingBottom}`);
      if (values.paddingLeft > 0)
        filteredClasses.push(`pl-${values.paddingLeft}`);
    } else {
      // Uniform or axis-based padding
      if (values.paddingX > 0 || values.paddingY > 0) {
        // Check if the original className had px- and py- format
        const hasOriginalPxPy =
          currentClassName.includes("px-") && currentClassName.includes("py-");

        if (values.paddingX === values.paddingY && !hasOriginalPxPy) {
          // Use p- format only if original didn't use px-/py-
          filteredClasses.push(`p-${values.paddingX}`);
        } else {
          // Preserve px-/py- format or use it when values are different
          if (values.paddingX > 0)
            filteredClasses.push(`px-${values.paddingX}`);
          if (values.paddingY > 0)
            filteredClasses.push(`py-${values.paddingY}`);
        }
      }
    }

    return filteredClasses.join(" ");
  };

  const currentValues = parseClassName(currentClassName);

  const handleGapChange = (value: number) => {
    const newValues = { ...currentValues, gap: value };
    const newClassName = buildClassName(newValues);
    onClassNameChange(newClassName);
  };

  const handlePaddingXChange = (value: number) => {
    const newValues = { ...currentValues, paddingX: value };
    const newClassName = buildClassName(newValues);
    onClassNameChange(newClassName);
  };

  const handlePaddingYChange = (value: number) => {
    const newValues = { ...currentValues, paddingY: value };
    const newClassName = buildClassName(newValues);
    onClassNameChange(newClassName);
  };

  const handleIndividualPaddingChange = (
    side: "top" | "right" | "bottom" | "left",
    value: number,
  ) => {
    const newValues = {
      ...currentValues,
      [`padding${side.charAt(0).toUpperCase() + side.slice(1)}`]: value,
    };
    const newClassName = buildClassName(newValues);
    onClassNameChange(newClassName);
  };

  const handleToggleIndividualPadding = () => {
    setIsIndividualPadding(!isIndividualPadding);

    if (!isIndividualPadding) {
      // Switch to individual padding - set X to left, Y to top
      const newValues = {
        ...currentValues,
        paddingX: currentValues.paddingLeft,
        paddingY: currentValues.paddingTop,
      };
      const newClassName = buildClassName(newValues);
      onClassNameChange(newClassName);
    }
    // Don't call onClassNameChange when switching back to uniform mode
  };

  const handleFlexDirectionChange = (value: string) => {
    if (value) {
      // Only update if a value is selected
      const newValues = { ...currentValues, flexDirection: value };
      const newClassName = buildClassName(newValues);
      onClassNameChange(newClassName);
    }
  };

  return (
    <div
      className="flex flex-col gap-2 p-3 border rounded-md"
      data-vibeviz-ignore
    >
      <div className="flex justify-stretch gap-2">
        {/* Flex Direction Section */}
        <div className="flex flex-col gap-1 flex-1">
          <Label htmlFor="flex-direction-input" className="text-xs">
            Direction
          </Label>
          <ToggleGroup
            variant="outline"
            type="single"
            size="xs"
            value={currentValues.flexDirection || "row"}
            onValueChange={handleFlexDirectionChange}
          >
            <ToggleGroupItem value="row" aria-label="Toggle row">
              <Columns3 className="size-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="column" aria-label="Toggle column">
              <Rows3 className="size-4" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        {/* Gap Section */}
        <div className="flex flex-col gap-1 flex-1">
          <Label htmlFor="gap-input" className="text-xs">
            Gap
          </Label>
          <div className="flex flex-1 items-center gap-2">
            <div className="flex-1 relative">
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2">
                <BetweenHorizontalStart className="relative -left-1 w-4 h-4 " />
              </div>
              <Input
                id="gap-input"
                type="number"
                min="0"
                max="96"
                value={currentValues.gap}
                onChange={(e) => handleGapChange(parseInt(e.target.value) || 0)}
                onBlur={onBlur}
                className="w-full h-6 text-xs pl-6 rounded-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Padding Section */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <Label htmlFor="padding-x-input" className="text-xs">
            Padding
          </Label>
          <Button
            type="button"
            onClick={handleToggleIndividualPadding}
            variant={isIndividualPadding ? "secondary" : "ghost"}
            size="icon"
            className="size-4"
            title={
              isIndividualPadding
                ? "Switch to uniform padding"
                : "Switch to individual padding"
            }
          >
            {isIndividualPadding ? (
              <Maximize className="size-3" />
            ) : (
              <Minimize className="size-3" />
            )}
          </Button>
        </div>
        {!isIndividualPadding && (
          <div className="flex items-center gap-2 w-full">
            {/* Horizontal Padding */}
            <div className="relative w-full">
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <AlignHorizontalSpaceAround className="relative -left-1 w-4 h-4 " />
              </div>
              <Input
                id="padding-x-input"
                type="number"
                min="0"
                max="96"
                value={currentValues.paddingX}
                onChange={(e) =>
                  handlePaddingXChange(parseInt(e.target.value) || 0)
                }
                onBlur={onBlur}
                className="w-full pl-6 pr-2 py-1 text-xs h-6 rounded-sm"
              />
            </div>

            {/* Vertical Padding */}
            <div className="relative w-full">
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <AlignVerticalSpaceAround className="relative -left-1 w-4 h-4 " />
              </div>
              <Input
                id="padding-y-input"
                type="number"
                min="0"
                max="96"
                value={currentValues.paddingY}
                onChange={(e) =>
                  handlePaddingYChange(parseInt(e.target.value) || 0)
                }
                onBlur={onBlur}
                className="w-full pl-6 pr-2 py-1 text-xs h-6 rounded-sm"
              />
            </div>
          </div>
        )}

        {/* Individual Padding Controls - 2x2 Grid */}
        {isIndividualPadding && (
          <div className="grid grid-cols-2 gap-2">
            {/* Top Padding */}
            <div className="relative">
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2">
                <ArrowLeftFromLine className="relative -left-1 w-4 h-4  -rotate-90" />
              </div>
              <Input
                type="number"
                min="0"
                max="96"
                value={currentValues.paddingTop}
                onChange={(e) =>
                  handleIndividualPaddingChange(
                    "top",
                    parseInt(e.target.value) || 0,
                  )
                }
                onBlur={onBlur}
                className="w-full pl-6 pr-2 py-1 text-xs h-6 rounded-sm"
              />
            </div>

            {/* Right Padding */}
            <div className="relative">
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2">
                <ArrowLeftFromLine className="relative -left-1 w-4 h-4 " />
              </div>
              <Input
                type="number"
                min="0"
                max="96"
                value={currentValues.paddingRight}
                onChange={(e) =>
                  handleIndividualPaddingChange(
                    "right",
                    parseInt(e.target.value) || 0,
                  )
                }
                onBlur={onBlur}
                className="w-full pl-6 pr-2 py-1 text-xs h-6 rounded-sm"
              />
            </div>

            {/* Left Padding */}
            <div className="relative">
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2">
                <ArrowLeftFromLine className="relative -left-1 w-4 h-4  rotate-180" />
              </div>
              <Input
                type="number"
                min="0"
                max="96"
                value={currentValues.paddingLeft}
                onChange={(e) =>
                  handleIndividualPaddingChange(
                    "left",
                    parseInt(e.target.value) || 0,
                  )
                }
                onBlur={onBlur}
                className="w-full pl-6 pr-2 py-1 text-xs h-6 rounded-sm"
              />
            </div>

            {/* Bottom Padding */}
            <div className="relative">
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2">
                <ArrowLeftFromLine className="relative -left-1 w-4 h-4  rotate-90" />
              </div>
              <Input
                type="number"
                min="0"
                max="96"
                value={currentValues.paddingBottom}
                onChange={(e) =>
                  handleIndividualPaddingChange(
                    "bottom",
                    parseInt(e.target.value) || 0,
                  )
                }
                onBlur={onBlur}
                className="w-full pl-6 pr-2 py-1 text-xs h-6 rounded-sm"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
