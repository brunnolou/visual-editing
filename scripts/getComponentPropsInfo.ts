import * as t from "@babel/types";
import { componentSourceResolver } from "@/lib/component-source-resolver";
import { propAnalyzer } from "@/lib/prop-analyzer";

export function getComponentPropsInfo(
  node: t.JSXElement,
  filePath: string
): string | null {
  // Get component name directly from JSX element name
  if (
    !node.openingElement.name ||
    !t.isJSXIdentifier(node.openingElement.name)
  ) {
    return null;
  }

  const componentName = node.openingElement.name.name;

  // Check if it's actually a component (capitalized)
  if (!/^[A-Z]/.test(componentName)) {
    return null;
  }

  // Resolve component source using the component source resolver
  const sourcePath = componentSourceResolver.resolveComponentSource(
    componentName,
    filePath
  );

  if (!sourcePath) {
    return null;
  }

  // Try to analyze component props with ts-morph using the component's source file
  const componentProps = propAnalyzer.analyzeComponentProps(
    componentName,
    sourcePath
  );

  // If ts-morph analysis fails, log
  if (!componentProps) {
    return null;
  }

  // For components that spread props to HTML elements (like Card), we need to be more selective
  // Only include props that are explicitly defined in the component's interface, not HTML attributes
  const serializableProps = componentProps.props.filter((prop) => {
    // Skip HTML attributes and React-specific props
    const skipProps = [
      // HTML button attributes
      "disabled",
      "form",
      "formAction",
      "formEncType",
      "formMethod",
      "formNoValidate",
      "formTarget",
      "name",
      "type",
      "value",
      // HTML common attributes
      "defaultChecked",
      "defaultValue",
      "suppressContentEditableWarning",
      "suppressHydrationWarning",
      "accessKey",
      "autoCapitalize",
      "autoFocus",
      "contentEditable",
      "contextMenu",
      "dir",
      "draggable",
      "enterKeyHint",
      "hidden",
      "id",
      "lang",
      "nonce",
      "slot",
      "spellCheck",
      "style",
      "tabIndex",
      "title",
      "translate",
      "radioGroup",
      "role",
      "about",
      "content",
      "datatype",
      "inlist",
      "prefix",
      "property",
      "rel",
      "resource",
      "rev",
      "typeof",
      "vocab",
      "autoCorrect",
      "autoSave",
      "color",
      "itemProp",
      "itemScope",
      "itemType",
      "itemID",
      "itemRef",
      "results",
      "security",
      "unselectable",
      "popover",
      "popoverTargetAction",
      "popoverTarget",
      "inert",
      "inputMode",
      "is",
      "exportparts",
      "part",
      // ARIA attributes
      "aria-activedescendant",
      "aria-atomic",
      "aria-autocomplete",
      "aria-braillelabel",
      "aria-brailleroledescription",
      "aria-busy",
      "aria-checked",
      "aria-colcount",
      "aria-colindex",
      "aria-colindextext",
      "aria-colspan",
      "aria-controls",
      "aria-current",
      "aria-describedby",
      "aria-description",
      "aria-details",
      "aria-disabled",
      "aria-dropeffect",
      "aria-errormessage",
      "aria-expanded",
      "aria-flowto",
      "aria-grabbed",
      "aria-haspopup",
      "aria-hidden",
      "aria-invalid",
      "aria-keyshortcuts",
      "aria-label",
      "aria-labelledby",
      "aria-level",
      "aria-live",
      "aria-modal",
      "aria-multiline",
      "aria-multiselectable",
      "aria-orientation",
      "aria-owns",
      "aria-placeholder",
      "aria-posinset",
      "aria-pressed",
      "aria-readonly",
      "aria-relevant",
      "aria-required",
      "aria-roledescription",
      "aria-rowcount",
      "aria-rowindex",
      "aria-rowindextext",
      "aria-rowspan",
      "aria-selected",
      "aria-setsize",
      "aria-sort",
      "aria-valuemax",
      "aria-valuemin",
      "aria-valuenow",
      "aria-valuetext",
      // React event handlers
      "onCopy",
      "onCopyCapture",
      "onCut",
      "onCutCapture",
      "onPaste",
      "onPasteCapture",
      "onCompositionEnd",
      "onCompositionEndCapture",
      "onCompositionStart",
      "onCompositionStartCapture",
      "onCompositionUpdate",
      "onCompositionUpdateCapture",
      "onFocus",
      "onFocusCapture",
      "onBlur",
      "onBlurCapture",
      "onChange",
      "onChangeCapture",
      "onBeforeInput",
      "onBeforeInputCapture",
      "onInput",
      "onInputCapture",
      "onReset",
      "onResetCapture",
      "onSubmit",
      "onSubmitCapture",
      "onInvalid",
      "onInvalidCapture",
      "onLoad",
      "onLoadCapture",
      "onError",
      "onErrorCapture",
      "onKeyDown",
      "onKeyDownCapture",
      "onKeyPress",
      "onKeyPressCapture",
      "onKeyUp",
      "onKeyUpCapture",
      "onAbort",
      "onAbortCapture",
      "onCanPlay",
      "onCanPlayCapture",
      "onCanPlayThrough",
      "onCanPlayThroughCapture",
      "onDurationChange",
      "onDurationChangeCapture",
      "onEmptied",
      "onEmptiedCapture",
      "onEncrypted",
      "onEncryptedCapture",
      "onEnded",
      "onEndedCapture",
      "onLoadedData",
      "onLoadedDataCapture",
      "onLoadedMetadata",
      "onLoadedMetadataCapture",
      "onLoadStart",
      "onLoadStartCapture",
      "onPause",
      "onPauseCapture",
      "onPlay",
      "onPlayCapture",
      "onPlaying",
      "onPlayingCapture",
      "onProgress",
      "onProgressCapture",
      "onRateChange",
      "onRateChangeCapture",
      "onSeeked",
      "onSeekedCapture",
      "onSeeking",
      "onSeekingCapture",
      "onStalled",
      "onStalledCapture",
      "onSuspend",
      "onSuspendCapture",
      "onTimeUpdate",
      "onTimeUpdateCapture",
      "onVolumeChange",
      "onVolumeChangeCapture",
      "onWaiting",
      "onWaitingCapture",
      "onAuxClick",
      "onAuxClickCapture",
      "onClick",
      "onClickCapture",
      "onContextMenu",
      "onContextMenuCapture",
      "onDoubleClick",
      "onDoubleClickCapture",
      "onDrag",
      "onDragCapture",
      "onDragEnd",
      "onDragEndCapture",
      "onDragEnter",
      "onDragEnterCapture",
      "onDragExit",
      "onDragExitCapture",
      "onDragLeave",
      "onDragLeaveCapture",
      "onDragOver",
      "onDragOverCapture",
      "onDragStart",
      "onDragStartCapture",
      "onDrop",
      "onDropCapture",
      "onMouseDown",
      "onMouseDownCapture",
      "onMouseEnter",
      "onMouseLeave",
      "onMouseMove",
      "onMouseMoveCapture",
      "onMouseOut",
      "onMouseOutCapture",
      "onMouseOver",
      "onMouseOverCapture",
      "onMouseUp",
      "onMouseUpCapture",
      "onSelect",
      "onSelectCapture",
      "onTouchCancel",
      "onTouchCancelCapture",
      "onTouchEnd",
      "onTouchEndCapture",
      "onTouchMove",
      "onTouchMoveCapture",
      "onTouchStart",
      "onTouchStartCapture",
      "onPointerDown",
      "onPointerDownCapture",
      "onPointerMove",
      "onPointerMoveCapture",
      "onPointerUp",
      "onPointerUpCapture",
      "onPointerCancel",
      "onPointerCancelCapture",
      "onPointerEnter",
      "onPointerLeave",
      "onPointerOver",
      "onPointerOverCapture",
      "onPointerOut",
      "onPointerOutCapture",
      "onGotPointerCapture",
      "onGotPointerCaptureCapture",
      "onLostPointerCapture",
      "onLostPointerCaptureCapture",
      "onScroll",
      "onScrollCapture",
      "onScrollEnd",
      "onScrollEndCapture",
      "onWheel",
      "onWheelCapture",
      "onAnimationStart",
      "onAnimationStartCapture",
      "onAnimationEnd",
      "onAnimationEndCapture",
      "onAnimationIteration",
      "onAnimationIterationCapture",
      "onToggle",
      "onBeforeToggle",
      "onTransitionCancel",
      "onTransitionCancelCapture",
      "onTransitionEnd",
      "onTransitionEndCapture",
      "onTransitionRun",
      "onTransitionRunCapture",
      "onTransitionStart",
      "onTransitionStartCapture",
      // React-specific props
      "className",
      "children",
      "asChild",
      "as",
      "dangerouslySetInnerHTML",
      "ref",
      "key",
    ];

    // For components that spread props to HTML elements (like Card), we should only include
    // props that are explicitly defined in the component's interface, not HTML attributes
    if (skipProps.includes(prop.name)) {
      return false;
    }

    // Include props that have possible values OR are basic types that can be edited
    const hasPossibleValues =
      prop.possibleValues &&
      prop.possibleValues.length > 0 &&
      prop.possibleValues.some((val) => val !== null && val !== undefined);
    console.log("componentName", componentName, prop.name, prop.possibleValues);

    const isBasicEditableType = ["string", "number", "boolean"].some((type) =>
      prop.type.includes(type)
    );

    return hasPossibleValues || isBasicEditableType;
  });

  if (serializableProps.length === 0) {
    return null;
  }

  // Create serializable prop info
  // Map of prop names to their selected values in this JSX instance
  const selectedValues: Record<string, string | undefined> = {};
  node.openingElement.attributes.forEach((attr) => {
    if (!t.isJSXAttribute(attr) || !t.isJSXIdentifier(attr.name)) return;
    const attrName = attr.name.name;
    let value: string | undefined = undefined;
    if (t.isStringLiteral(attr.value)) {
      value = attr.value.value;
    } else if (
      t.isJSXExpressionContainer(attr.value) &&
      t.isStringLiteral(attr.value.expression)
    ) {
      value = attr.value.expression.value;
    }
    if (value !== undefined) {
      selectedValues[attrName] = value;
    }
  });

  const propInfo = serializableProps.map((prop) => ({
    name: prop.name,
    type: prop.type,
    possibleValues: prop.possibleValues,
    isOptional: prop.isOptional,
    defaultValue: prop.defaultValue,
    selectedValue: selectedValues[prop.name],
  }));

  return JSON.stringify(propInfo);
}
