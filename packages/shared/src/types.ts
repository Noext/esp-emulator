/**
 * Shared types for the ESP32 emulator project
 */

export type PinMode = "INPUT" | "OUTPUT" | "INPUT_PULLUP" | "INPUT_PULLDOWN" | "ANALOG";

export type PinValue = number; // 0 (LOW) or 1 (HIGH) for digital, 0-4095 for analog

export interface PinState {
  pin: number;
  mode: PinMode;
  value: PinValue;
  lastUpdate: number; // timestamp
}

export interface EmulatorState {
  pins: Map<number, PinState>;
  isRunning: boolean;
  isPaused: boolean;
  currentTick: number;
  startTime: number;
}

export type ComponentType = "LED" | "BUTTON" | "POTENTIOMETER" | "SENSOR";

export interface VirtualComponent {
  id: string;
  type: ComponentType;
  pins: number[]; // ESP32 pins this component is connected to
  config?: Record<string, unknown>; // component-specific config
}

export interface SerialMessage {
  id: string;
  timestamp: number;
  message: string;
  level?: "info" | "warn" | "error" | "debug";
}

export interface EmulatorProgram {
  id: string;
  name: string;
  code: string;
  createdAt: number;
  updatedAt: number;
}

export interface EmulatorConfig {
  clockSpeed?: number; // Hz, default simulation speed
  enableWiFi?: boolean;
  enableBluetooth?: boolean;
}
