import { cn } from "@/lib/utils";
import { CSSPropertyEditor } from "./css-property-editor";
import { Input } from "./ui/input";
import { Checkbox } from "./ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Label } from "./ui/label";

type ComponentProp = {
  name: string;
  type: string;
  possibleValues?: string[];
  isOptional?: boolean;
  defaultValue?: string;
  selectedValue?: string;
};

type SelectElementData = {
  selectedElement: string;
  selectedClassName: string;
  selectedType: string;
  selectedId: string;
  editingClassName: string;
  hasSimpleClass: boolean;
  componentProps?: ComponentProp[];
  editingComponentProps?: Record<string, string>;
};

type VisualEditorProps = {
  selectElementData: SelectElementData | null;
  handleClassNameChange: (value: string) => void;
  saveClassNameChanges: () => void;
  handleComponentPropChange: (propName: string, value: string) => void;
  saveComponentPropChangesWithValue: (propName: string, value: string) => void;
  className?: string;
  children?: React.ReactNode;
};

export function VisualEditor({
  selectElementData,
  handleClassNameChange,
  saveClassNameChanges,
  handleComponentPropChange,
  saveComponentPropChangesWithValue,
  className,
  children,
}: VisualEditorProps) {
  return (
    <div
      className={cn(
        "bg-stone-800 border-l border-gray-700 flex flex-col dark text-white",
        className,
      )}
      data-vibeviz-ignore
    >
      {children}

      <div className="flex flex-col flex-1 p-4 overflow-auto">
        {selectElementData?.selectedElement && (
          <h2 className="text-sm mb-4 font-mono font-light">
            {`<${selectElementData.selectedElement}>`}
          </h2>
        )}

        {!selectElementData || !selectElementData.selectedElement ? (
          <p className="text-xs">Select an element to edit</p>
        ) : (
          <div className="flex flex-col gap-4 h-full">
            <div className="flex-1 flex flex-col gap-4">
              {/* CSS Property Editor */}
              {selectElementData.hasSimpleClass && (
                <div>
                  <h4 className="text-xs font-medium  mb-2">Layout</h4>
                  <CSSPropertyEditor
                    currentClassName={selectElementData.editingClassName || ""}
                    onClassNameChange={(newClassName) => {
                      handleClassNameChange(newClassName);
                    }}
                    onBlur={saveClassNameChanges}
                  />
                </div>
              )}

              {/* Component Props Editing */}
              {selectElementData.componentProps &&
                selectElementData.componentProps.length > 0 && (
                  <div>
                    <h4 className="text-xs font-medium  mb-2">
                      Component Props
                    </h4>
                    <div className="flex flex-col gap-3">
                      {selectElementData.componentProps.map(
                        (prop: ComponentProp) => (
                          <div key={prop.name} className="flex flex-col gap-1">
                            <Label
                              htmlFor={`prop-${prop.name}`}
                              className="text-xs font-medium text-stone-400"
                            >
                              {prop.name}
                            </Label>

                            {(() => {
                              const currentValue =
                                selectElementData.editingComponentProps?.[
                                  prop.name
                                ] || "";

                              // Handle boolean props
                              if (
                                prop.type === "boolean" ||
                                prop.type.includes("boolean")
                              ) {
                                return (
                                  <div
                                    className="flex items-center gap-2"
                                    data-vibeviz-ignore
                                  >
                                    <label
                                      htmlFor={`prop-${prop.name}`}
                                      className="flex items-center gap-1 text-xs "
                                    >
                                      <Checkbox
                                        id={`prop-${prop.name}`}
                                        checked={currentValue === "true"}
                                        onCheckedChange={(checked) => {
                                          const newValue = checked
                                            ? "true"
                                            : "false";
                                          handleComponentPropChange(
                                            prop.name,
                                            newValue,
                                          );
                                          setTimeout(() => {
                                            saveComponentPropChangesWithValue(
                                              prop.name,
                                              newValue,
                                            );
                                          }, 0);
                                        }}
                                        className="w-3 h-3"
                                      />

                                      {currentValue === "true"
                                        ? "True"
                                        : "False"}
                                    </label>
                                  </div>
                                );
                              }

                              // Handle number props
                              if (
                                prop.type === "number" ||
                                prop.type.includes("number")
                              ) {
                                return (
                                  <Input
                                    id={`prop-${prop.name}`}
                                    type="number"
                                    value={currentValue}
                                    onChange={(e) =>
                                      handleComponentPropChange(
                                        prop.name,
                                        e.target.value,
                                      )
                                    }
                                    onBlur={() =>
                                      saveComponentPropChangesWithValue(
                                        prop.name,
                                        currentValue,
                                      )
                                    }
                                    placeholder={`Enter ${prop.name}...`}
                                    className="w-full text-xs h-8"
                                  />
                                );
                              }

                              // Handle props with predefined values (select dropdown)
                              if (
                                prop.possibleValues &&
                                prop.possibleValues.length > 0
                              ) {
                                return (
                                  <Select
                                    value={currentValue}
                                    onValueChange={(newValue) => {
                                      handleComponentPropChange(
                                        prop.name,
                                        newValue,
                                      );
                                      setTimeout(() => {
                                        saveComponentPropChangesWithValue(
                                          prop.name,
                                          newValue,
                                        );
                                      }, 0);
                                    }}
                                  >
                                    <SelectTrigger className="w-full h-8 text-xs">
                                      <SelectValue
                                        placeholder={`Select ${prop.name}`}
                                      />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {prop.possibleValues.map(
                                        (value: string) => (
                                          <SelectItem key={value} value={value}>
                                            {value}
                                          </SelectItem>
                                        ),
                                      )}
                                    </SelectContent>
                                  </Select>
                                );
                              }

                              // Handle string props (default)
                              return (
                                <Input
                                  id={`prop-${prop.name}`}
                                  type="text"
                                  value={currentValue}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      saveComponentPropChangesWithValue(
                                        prop.name,
                                        currentValue,
                                      );
                                    }
                                  }}
                                  onChange={(e) =>
                                    handleComponentPropChange(
                                      prop.name,
                                      e.target.value,
                                    )
                                  }
                                  onBlur={() =>
                                    saveComponentPropChangesWithValue(
                                      prop.name,
                                      currentValue,
                                    )
                                  }
                                  placeholder={`Enter ${prop.name}...`}
                                  className="w-full text-xs h-8"
                                />
                              );
                            })()}
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}

              <div>
                <Label
                  htmlFor={`attr-className`}
                  className="text-xs font-medium mb-2 text-stone-400"
                >
                  className
                </Label>
                <div className="flex flex-col gap-2">
                  {selectElementData.hasSimpleClass ? (
                    <Input
                      id={`attr-className`}
                      type="text"
                      value={selectElementData.editingClassName || ""}
                      onChange={(e) => handleClassNameChange(e.target.value)}
                      onBlur={saveClassNameChanges}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          saveClassNameChanges();
                        }
                      }}
                      placeholder="Enter className..."
                      className="w-full text-xs h-8"
                    />
                  ) : (
                    <div className="text-xs  italic text-muted">
                      Complex className expressions cannot be edited visually
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="text-2xs font-mono flex flex-col gap-1 text-stone-400">
              <p>{selectElementData.selectedId}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
