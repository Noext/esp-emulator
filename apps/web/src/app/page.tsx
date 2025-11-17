"use client";

import { useState, useEffect, useCallback } from "react";
import { CodeEditor } from "@/components/CodeEditor";
import { BoardView } from "@/components/BoardView";
import { ComponentsPanel } from "@/components/ComponentsPanel";
import { SerialConsole } from "@/components/SerialConsole";
import { EmulatorControls } from "@/components/EmulatorControls";
import { ESP32Emulator } from "@emulator/core";
import type { PinValue, PinMode, SerialMessage, VirtualComponent } from "@emulator/shared";
import { useProjectStorage } from "@/hooks/useProjectStorage";

const DEFAULT_CODE = `void setup() {
  pinMode(2, OUTPUT);
  pinMode(4, INPUT);
  Serial.println("ESP32 Emulator - Ready!");
}

void loop() {
  int buttonState = digitalRead(4);
  
  if (buttonState == HIGH) {
    digitalWrite(2, HIGH);
    Serial.println("LED ON");
  } else {
    digitalWrite(2, LOW);
    Serial.println("LED OFF");
  }
  
  delay(100);
}`;

export default function Home() {
  const [emulator, setEmulator] = useState<ESP32Emulator | null>(null);
  const [code, setCode] = useState(DEFAULT_CODE);
  const [serialMessages, setSerialMessages] = useState<SerialMessage[]>([]);
  const [components, setComponents] = useState<VirtualComponent[]>([
    {
      id: "led1",
      type: "LED",
      pins: [2],
    },
    {
      id: "btn1",
      type: "BUTTON",
      pins: [4],
    },
    {
      id: "pot1",
      type: "POTENTIOMETER",
      pins: [34],
    },
  ]);

  const { saveProject, loadProject, projects } = useProjectStorage();

  // Initialize emulator
  useEffect(() => {
    const newEmulator = new ESP32Emulator({
      onPinChange: (pin, value, mode) => {
        // Pin change handled by BoardView via emulator state
      },
      onSerialWrite: (message, level) => {
        setSerialMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            timestamp: Date.now(),
            message,
            level: level || "info",
          },
        ]);
      },
      onError: (error) => {
        console.error("Emulator error:", error);
        setSerialMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            timestamp: Date.now(),
            message: `ERROR: ${error.message}`,
            level: "error",
          },
        ]);
      },
      onStateChange: () => {
        // Trigger re-render of components that depend on emulator state
      },
    });

    setEmulator(newEmulator);

    return () => {
      newEmulator.stop();
    };
  }, []);

  const handleRun = useCallback(() => {
    if (!emulator) return;

    const result = emulator.loadProgram(code);
    if (!result.success) {
      setSerialMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          timestamp: Date.now(),
          message: `Failed to load program: ${result.error}`,
          level: "error",
        },
      ]);
      return;
    }

    emulator.runContinuous();
  }, [emulator, code]);

  const handleStop = useCallback(() => {
    emulator?.stop();
  }, [emulator]);

  const handleReset = useCallback(() => {
    emulator?.reset();
    setSerialMessages([]);
  }, [emulator]);

  const handleStep = useCallback(() => {
    if (!emulator) return;
    const result = emulator.loadProgram(code);
    if (result.success) {
      emulator.runStep();
    }
  }, [emulator, code]);

  const handlePinValueChange = useCallback(
    (pin: number, value: PinValue) => {
      emulator?.setPinValue(pin, value);
    },
    [emulator]
  );

  const handleComponentValueChange = useCallback(
    (componentId: string, value: number) => {
      const component = components.find((c) => c.id === componentId);
      if (component && component.pins.length > 0) {
        const pin = component.pins[0];
        if (component.type === "BUTTON") {
          handlePinValueChange(pin, value);
        } else if (component.type === "POTENTIOMETER") {
          emulator?.setPinValue(pin, value);
        }
      }
    },
    [components, emulator, handlePinValueChange]
  );

  const handleSaveProject = useCallback(() => {
    saveProject({
      id: Date.now().toString(),
      name: `Project ${new Date().toLocaleString()}`,
      code,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }, [code, saveProject]);

  const handleLoadProject = useCallback(
    (projectId: string) => {
      const project = loadProject(projectId);
      if (project) {
        setCode(project.code);
      }
    },
    [loadProject]
  );

  if (!emulator) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Initializing emulator...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center justify-between">
        <h1 className="text-xl font-bold">ESP32 Emulator</h1>
        <div className="flex gap-2">
          <select
            className="bg-gray-700 text-white px-3 py-1 rounded text-sm"
            onChange={(e) => handleLoadProject(e.target.value)}
            defaultValue=""
          >
            <option value="">Load Project...</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleSaveProject}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-1 rounded text-sm"
          >
            Save Project
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Code Editor */}
        <div className="w-1/2 border-r border-gray-700 flex flex-col">
          <div className="bg-gray-800 px-4 py-2 border-b border-gray-700">
            <h2 className="font-semibold">Code Editor</h2>
          </div>
          <div className="flex-1">
            <CodeEditor code={code} onChange={setCode} />
          </div>
        </div>

        {/* Right: Board & Components */}
        <div className="w-1/2 flex flex-col">
          {/* Controls */}
          <div className="bg-gray-800 border-b border-gray-700 p-4">
            <EmulatorControls
              onRun={handleRun}
              onStop={handleStop}
              onReset={handleReset}
              onStep={handleStep}
              isRunning={emulator.getState().isRunning}
            />
          </div>

          {/* Board View */}
          <div className="flex-1 overflow-auto p-4">
            <BoardView emulator={emulator} onPinValueChange={handlePinValueChange} />
          </div>

          {/* Components Panel */}
          <div className="border-t border-gray-700 p-4 bg-gray-800">
            <ComponentsPanel
              components={components}
              emulator={emulator}
              onValueChange={handleComponentValueChange}
            />
          </div>
        </div>
      </div>

      {/* Serial Console */}
      <div className="h-48 border-t border-gray-700 flex flex-col">
        <div className="bg-gray-800 px-4 py-2 border-b border-gray-700">
          <h2 className="font-semibold">Serial Console</h2>
        </div>
        <div className="flex-1 overflow-auto">
          <SerialConsole messages={serialMessages} onClear={() => setSerialMessages([])} />
        </div>
      </div>
    </div>
  );
}
