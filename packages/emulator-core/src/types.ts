import type {
  PinState,
  PinMode,
  PinValue,
  EmulatorState,
  SerialMessage,
  EmulatorConfig,
} from "@emulator/shared";

/**
 * Callbacks for emulator events
 */
export interface EmulatorCallbacks {
  onPinChange?: (pin: number, value: PinValue, mode: PinMode) => void;
  onSerialWrite?: (message: string, level?: SerialMessage["level"]) => void;
  onError?: (error: Error) => void;
  onStateChange?: (state: EmulatorState) => void;
}

/**
 * Result of loading a program
 */
export interface LoadProgramResult {
  success: boolean;
  error?: string;
  warnings?: string[];
}

/**
 * Execution context for the fake ESP32 interpreter
 */
export interface ExecutionContext {
  pins: Map<number, PinState>;
  variables: Map<string, unknown>;
  functions: Map<string, Function>;
  loopRunning: boolean;
  tickCount: number;
}
