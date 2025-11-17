import type {
  PinState,
  PinMode,
  PinValue,
  EmulatorState,
  EmulatorConfig,
} from "@emulator/shared";
import type { EmulatorCallbacks, LoadProgramResult, ExecutionContext } from "./types";
import { SimpleInterpreter } from "./interpreter";
import { WiFiStub } from "./wifi-stub";
import { BluetoothStub } from "./bluetooth-stub";

/**
 * Fake ESP32 Emulator
 *
 * V1 Implementation: Simple interpreter-based simulation
 * Future: Replace with real ESP32 CPU emulator (QEMU/xtensa via WebAssembly)
 */
export class ESP32Emulator {
  private state: EmulatorState;
  private callbacks: EmulatorCallbacks;
  private config: EmulatorConfig;
  private interpreter: SimpleInterpreter | null = null;
  private executionContext: ExecutionContext | null = null;
  private runInterval: ReturnType<typeof setInterval> | null = null;
  private programSource: string = "";

  // Stubs for future WiFi/BLE implementation
  private wifiStub: WiFiStub;
  private bluetoothStub: BluetoothStub;

  constructor(callbacks: EmulatorCallbacks = {}, config: EmulatorConfig = {}) {
    this.callbacks = callbacks;
    this.config = {
      clockSpeed: 1000, // 1kHz default
      enableWiFi: false,
      enableBluetooth: false,
      ...config,
    };

    // Initialize pin states
    const pins = new Map<number, PinState>();
    // Initialize common GPIO pins
    for (let pin = 0; pin <= 39; pin++) {
      pins.set(pin, {
        pin,
        mode: "INPUT",
        value: 0,
        lastUpdate: Date.now(),
      });
    }

    this.state = {
      pins,
      isRunning: false,
      isPaused: false,
      currentTick: 0,
      startTime: 0,
    };

    // Initialize WiFi and Bluetooth stubs
    this.wifiStub = new WiFiStub();
    this.bluetoothStub = new BluetoothStub();
  }

  /**
   * Load a program (C/C++ source code)
   * V1: Uses simple interpreter
   * Future: Compile to WebAssembly and load into sandbox
   */
  loadProgram(sourceCode: string): LoadProgramResult {
    this.programSource = sourceCode;

    try {
      // Create execution context
      this.executionContext = {
        pins: new Map(this.state.pins),
        variables: new Map(),
        functions: new Map(),
        loopRunning: false,
        tickCount: 0,
      };

      // Create interpreter with callbacks
      this.interpreter = new SimpleInterpreter(
        sourceCode,
        this.executionContext,
        {
          onPinChange: (pin, value, mode) => this.handlePinChange(pin, value, mode),
          onSerialWrite: (msg, level) => this.callbacks.onSerialWrite?.(msg, level),
        }
      );

      const parseResult = this.interpreter.parse();
      if (!parseResult.success) {
        return {
          success: false,
          error: parseResult.error || "Failed to parse program",
        };
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Start continuous execution
   */
  runContinuous(): void {
    if (this.state.isRunning) {
      return;
    }

    if (!this.interpreter || !this.executionContext) {
      this.callbacks.onError?.(new Error("No program loaded"));
      return;
    }

    this.state.isRunning = true;
    this.state.isPaused = false;
    this.state.startTime = Date.now();
    this.state.currentTick = 0;

    // Run setup() once
    this.interpreter.runSetup();

    // Run loop() continuously
    const intervalMs = 1000 / (this.config.clockSpeed || 1000);
    this.runInterval = setInterval(() => {
      if (!this.state.isPaused && this.interpreter && this.executionContext) {
        this.state.currentTick++;
        this.executionContext.tickCount = this.state.currentTick;
        this.interpreter.runLoopStep();
        this.callbacks.onStateChange?.(this.state);
      }
    }, intervalMs);
  }

  /**
   * Execute a single step (for debugging)
   */
  runStep(): void {
    if (!this.interpreter || !this.executionContext) {
      return;
    }

    if (this.state.currentTick === 0) {
      this.interpreter.runSetup();
    }

    this.state.currentTick++;
    this.executionContext.tickCount = this.state.currentTick;
    this.interpreter.runLoopStep();
    this.callbacks.onStateChange?.(this.state);
  }

  /**
   * Stop execution
   */
  stop(): void {
    if (this.runInterval) {
      clearInterval(this.runInterval);
      this.runInterval = null;
    }
    this.state.isRunning = false;
    this.state.isPaused = false;
    this.callbacks.onStateChange?.(this.state);
  }

  /**
   * Pause execution
   */
  pause(): void {
    this.state.isPaused = true;
    this.callbacks.onStateChange?.(this.state);
  }

  /**
   * Resume execution
   */
  resume(): void {
    this.state.isPaused = false;
    this.callbacks.onStateChange?.(this.state);
  }

  /**
   * Reset the emulator state
   */
  reset(): void {
    this.stop();

    // Reset pin states
    for (const pinState of this.state.pins.values()) {
      pinState.value = 0;
      pinState.mode = "INPUT";
      pinState.lastUpdate = Date.now();
    }

    this.state.currentTick = 0;
    this.state.startTime = 0;

    // Reload program if available
    if (this.programSource) {
      this.loadProgram(this.programSource);
    }

    this.callbacks.onStateChange?.(this.state);
  }

  /**
   * Set pin mode (INPUT, OUTPUT, etc.)
   */
  setPinMode(pin: number, mode: PinMode): void {
    const pinState = this.state.pins.get(pin);
    if (pinState) {
      pinState.mode = mode;
      pinState.lastUpdate = Date.now();
      this.callbacks.onPinChange?.(pin, pinState.value, mode);
      this.callbacks.onStateChange?.(this.state);
    }
  }

  /**
   * Write a digital value to a pin
   */
  writePin(pin: number, value: PinValue): void {
    const pinState = this.state.pins.get(pin);
    if (pinState && pinState.mode === "OUTPUT") {
      pinState.value = value;
      pinState.lastUpdate = Date.now();
      this.handlePinChange(pin, value, pinState.mode);
    }
  }

  /**
   * Read a pin value
   */
  readPin(pin: number): PinValue {
    const pinState = this.state.pins.get(pin);
    return pinState?.value ?? 0;
  }

  /**
   * Set pin value from external source (e.g., virtual button)
   */
  setPinValue(pin: number, value: PinValue): void {
    const pinState = this.state.pins.get(pin);
    if (pinState && pinState.mode === "INPUT") {
      pinState.value = value;
      pinState.lastUpdate = Date.now();
      this.handlePinChange(pin, value, pinState.mode);
    }
  }

  /**
   * Get current emulator state
   */
  getState(): EmulatorState {
    return { ...this.state };
  }

  /**
   * Get WiFi stub (for future implementation)
   */
  getWiFi(): WiFiStub {
    return this.wifiStub;
  }

  /**
   * Get Bluetooth stub (for future implementation)
   */
  getBluetooth(): BluetoothStub {
    return this.bluetoothStub;
  }

  /**
   * Handle pin change event
   */
  private handlePinChange(pin: number, value: PinValue, mode: PinMode): void {
    const pinState = this.state.pins.get(pin);
    if (pinState) {
      pinState.value = value;
      pinState.lastUpdate = Date.now();
    }
    this.callbacks.onPinChange?.(pin, value, mode);
    this.callbacks.onStateChange?.(this.state);
  }
}
