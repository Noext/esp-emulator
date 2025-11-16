"use client";

import { useState, useEffect } from "react";
import { ESP32Emulator } from "@emulator/core";
import type { VirtualComponent, PinValue } from "@emulator/shared";

interface ComponentsPanelProps {
  components: VirtualComponent[];
  emulator: ESP32Emulator;
  onValueChange: (componentId: string, value: number) => void;
}

export function ComponentsPanel({ components, emulator, onValueChange }: ComponentsPanelProps) {
  const [pinValues, setPinValues] = useState<Map<number, PinValue>>(new Map());

  useEffect(() => {
    const updateValues = () => {
      const state = emulator.getState();
      const newValues = new Map<number, PinValue>();

      for (const [pin, pinState] of state.pins.entries()) {
        newValues.set(pin, pinState.value);
      }

      setPinValues(newValues);
    };

    updateValues();
    const interval = setInterval(updateValues, 100);
    return () => clearInterval(interval);
  }, [emulator]);

  const renderComponent = (component: VirtualComponent) => {
    const pin = component.pins[0];
    const pinValue = pinValues.get(pin) ?? 0;

    switch (component.type) {
      case "LED":
        return (
          <div key={component.id} className="bg-gray-700 rounded p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold">LED</span>
              <span className="text-xs text-gray-400">GPIO{pin}</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full border-2 ${
                  pinValue === 1
                    ? "bg-yellow-400 border-yellow-300 shadow-lg shadow-yellow-400/50"
                    : "bg-gray-600 border-gray-500"
                }`}
              ></div>
              <span className="text-sm">{pinValue === 1 ? "ON" : "OFF"}</span>
            </div>
          </div>
        );

      case "BUTTON":
        return (
          <div key={component.id} className="bg-gray-700 rounded p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold">Button</span>
              <span className="text-xs text-gray-400">GPIO{pin}</span>
            </div>
            <button
              className={`w-full py-2 rounded font-semibold transition-colors ${
                pinValue === 1
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-gray-600 hover:bg-gray-500"
              }`}
              onMouseDown={() => onValueChange(component.id, 1)}
              onMouseUp={() => onValueChange(component.id, 0)}
              onMouseLeave={() => onValueChange(component.id, 0)}
            >
              {pinValue === 1 ? "PRESSED" : "RELEASED"}
            </button>
          </div>
        );

      case "POTENTIOMETER":
        const analogValue = pinValue;
        const percentage = Math.round((analogValue / 4095) * 100);

        return (
          <div key={component.id} className="bg-gray-700 rounded p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold">Potentiometer</span>
              <span className="text-xs text-gray-400">GPIO{pin}</span>
            </div>
            <input
              type="range"
              min="0"
              max="4095"
              value={analogValue}
              onChange={(e) => onValueChange(component.id, parseInt(e.target.value))}
              className="w-full"
            />
            <div className="mt-2 text-sm text-gray-300">
              Value: {analogValue} ({percentage}%)
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-3">Virtual Components</h3>
      <div className="grid grid-cols-1 gap-3">
        {components.map(renderComponent)}
      </div>
    </div>
  );
}
