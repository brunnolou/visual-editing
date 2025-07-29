import { Card, CardContent } from "@/components/ui/card";
import { APITester } from "./APITester";
import "./index.css";

import logo from "./logo.svg";
import reactLogo from "./react.svg";
import { Button } from "./components/ui/button";

export function App() {
  const handleVisualEdit = async () => {
    try {
      const response = await fetch("/api/update-ast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetId: "test-button", // Hardcoded ID for now
          newText: "Updated",
        }),
      });

      const result = await response.json();
      if (result.success) {
        console.log("Visual edit successful:", result.message);
      } else {
        console.error("Visual edit failed:", result.error);
      }
    } catch (error) {
      console.error("Error calling visual edit API:", error);
    }
  };

  return (
    <div className="container mx-auto p-8 text-center relative z-10">
      <div className="flex justify-center items-center gap-8 mb-8">
        <img
          src={logo}
          alt="Bun Logo"
          className="h-36 p-6 transition-all duration-300 hover:drop-shadow-[0_0_2em_#646cffaa] scale-120"
        />

        <img
          src={reactLogo}
          alt="React Logo"
          className="h-36 p-6 transition-all duration-300 hover:drop-shadow-[0_0_2em_#61dafbaa] [animation:spin_20s_linear_infinite]"
        />
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-muted">
        <CardContent className="pt-6 flex flex-col gap-3">
          <h1 className="text-5xl font-bold my-4 leading-tight">Bun + React</h1>
          <p>
            <span>Updated</span>
            <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm">
              src/App.tsx
            </code>{" "}
            <span>and save to test HMR</span>
          </p>
          <Button variant="outline" onClick={handleVisualEdit}>
            Updated
          </Button>
          {/* <APITester /> */}
        </CardContent>
      </Card>
    </div>
  );
}

export default App;
