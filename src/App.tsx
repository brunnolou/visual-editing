import { useVisualEditor } from "./hooks/use-visual-editor";
import "./index.css";

import { Button } from "./components/ui/button";
import { VisualEditor } from "./components/visual-editor";
import { LoginForm } from "./components/login-form";
import { SquareDashedMousePointer } from "lucide-react";
import { SectionCards } from "./components/section-cards";
import { cn } from "./lib/utils";

export function App() {
  const {
    isEditMode,
    toggleEditMode,
    selectElementData,
    handleClassNameChange,
    saveClassNameChanges,
    handleComponentPropChange,
    saveComponentPropChangesWithValue,
  } = useVisualEditor();

  return (
    <div className="flex w-full" data-vibeviz-ignore>
      {/* Main Content */}
      <main className="flex flex-col p-4 gap-8 mx-auto w-full max-w-full overflow-x-scroll">
        <div className="w-md mx-auto">
          <LoginForm />
        </div>

        <SectionCards className="max-w-2xl mx-auto w-full pb-8" />
      </main>

      <VisualEditor
        className="sticky top-0 min-h-screen w-84 h-full bg-black/80 backdrop-blur-xs"
        selectElementData={selectElementData}
        handleClassNameChange={handleClassNameChange}
        saveClassNameChanges={saveClassNameChanges}
        handleComponentPropChange={handleComponentPropChange}
        saveComponentPropChangesWithValue={saveComponentPropChangesWithValue}
        data-vibeviz-ignore
      >
        <div className="absolute top-2 right-full mr-2">
          <Button
            onClick={toggleEditMode}
            variant="secondary"
            className={cn("flex items-center gap-2", isEditMode && "bg-accent")}
          >
            <SquareDashedMousePointer
              className={cn(
                "size-4",
                isEditMode && "animate-pulse duration-800",
              )}
            />
          </Button>
        </div>
      </VisualEditor>
    </div>
  );
}

export default App;
