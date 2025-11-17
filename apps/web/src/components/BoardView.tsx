"use client";

import { useState, useEffect } from "react";
import { ESP32Emulator } from "@emulator/core";
import type { PinValue, PinMode } from "@emulator/shared";

interface BoardViewProps {
  emulator: ESP32Emulator;
  onPinValueChange: (pin: number, value: PinValue) => void;
}

// Simplified ESP32 pin layout (top and bottom rows)
const PIN_LAYOUT = [
  // Left side (top to bottom)
  { pin: 3, label: "GPIO3", x: 0, y: 0 },
  { pin: 1, label: "GPIO1", x: 0, y: 1 },
  { pin: 0, label: "GPIO0", x: 0, y: 2 },
  { pin: 2, label: "GPIO2", x: 0, y: 3 },
  { pin: 4, label: "GPIO4", x: 0, y: 4 },
  { pin: 5, label: "GPIO5", x: 0, y: 5 },
  { pin: 12, label: "GPIO12", x: 0, y: 6 },
  { pin: 13, label: "GPIO13", x: 0, y: 7 },
  { pin: 14, label: "GPIO14", x: 0, y: 8 },
  { pin: 15, label: "GPIO15", x: 0, y: 9 },
  { pin: 16, label: "GPIO16", x: 0, y: 10 },
  { pin: 17, label: "GPIO17", x: 0, y: 11 },
  { pin: 18, label: "GPIO18", x: 0, y: 12 },
  { pin: 19, label: "GPIO19", x: 0, y: 13 },
  { pin: 21, label: "GPIO21", x: 0, y: 14 },
  { pin: 22, label: "GPIO22", x: 0, y: 15 },
  { pin: 23, label: "GPIO23", x: 0, y: 16 },
  { pin: 25, label: "GPIO25", x: 0, y: 17 },
  { pin: 26, label: "GPIO26", x: 0, y: 18 },
  { pin: 27, label: "GPIO27", x: 0, y: 19 },
  // Right side (top to bottom)
  { pin: 39, label: "GPIO39", x: 200, y: 0 },
  { pin: 36, label: "GPIO36", x: 200, y: 1 },
  { pin: 35, label: "GPIO35", x: 200, y: 2 },
  { pin: 34, label: "GPIO34", x: 200, y: 3 },
  { pin: 33, label: "GPIO33", x: 200, y: 4 },
  { pin: 32, label: "GPIO32", x: 200, y: 5 },
];

export function BoardView({ emulator, onPinValueChange }: BoardViewProps) {
  const [pinStates, setPinStates] = useState<Map<number, { value: PinValue; mode: PinMode }>>(
    new Map()
  );

  useEffect(() => {
    const updatePinStates = () => {
      const state = emulator.getState();
      const newStates = new Map<number, { value: PinValue; mode: PinMode }>();

      for (const [pin, pinState] of state.pins.entries()) {
        newStates.set(pin, { value: pinState.value, mode: pinState.mode });
      }

      setPinStates(newStates);
    };

    // Update immediately
    updatePinStates();

    // Update on state changes (polling for V1)
    const interval = setInterval(updatePinStates, 100);

    return () => clearInterval(interval);
  }, [emulator]);

  const getPinColor = (pin: number): string => {
    const state = pinStates.get(pin);
    if (!state) return "bg-gray-600";

    if (state.mode === "OUTPUT") {
      return state.value === 1 ? "bg-green-500" : "bg-gray-600";
    } else if (state.mode === "INPUT") {
      return state.value === 1 ? "bg-blue-400" : "bg-gray-500";
    } else if (state.mode === "ANALOG") {
      const intensity = Math.round((state.value / 4095) * 255);
      return `rgb(${intensity}, ${intensity}, 0)`;
    }

    return "bg-gray-600";
  };

  const handlePinClick = (pin: number) => {
    const state = pinStates.get(pin);
    if (state && state.mode === "INPUT") {
      const newValue = state.value === 0 ? 1 : 0;
      onPinValueChange(pin, newValue);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4">ESP32 Board</h3>
      <div className="relative" style={{ width: "250px", height: "600px", margin: "0 auto" }}>
        {/* Board outline */}
        <div className="absolute inset-0 bg-gray-700 rounded-lg border-2 border-gray-600"></div>

        {/* ESP32 Chip */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-600 rounded px-8 py-4">
          <div className="text-xs font-bold text-center">ESP32</div>
        </div>

        {/* Pins */}
        {PIN_LAYOUT.map(({ pin, label, x, y }) => {
          const state = pinStates.get(pin);
          const isClickable = state?.mode === "INPUT";

          return (
            <div
              key={pin}
              className={`absolute w-8 h-8 rounded border-2 border-gray-500 flex items-center justify-center text-xs font-semibold cursor-${
                isClickable ? "pointer" : "default"
              } transition-colors ${getPinColor(pin)}`}
              style={{
                left: `${x}px`,
                top: `${y * 30 + 20}px`,
              }}
              onClick={() => handlePinClick(pin)}
              title={`${label} - ${state?.mode || "UNKNOWN"} - Value: ${state?.value ?? 0}`}
            >
              <span className="text-white text-[10px]">{pin}</span>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 text-xs space-y-1">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span>OUTPUT HIGH</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-600 rounded"></div>
          <span>OUTPUT LOW</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-400 rounded"></div>
          <span>INPUT HIGH (clickable)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-500 rounded"></div>
          <span>INPUT LOW (clickable)</span>
        </div>
      </div>
    </div>
  );
}
