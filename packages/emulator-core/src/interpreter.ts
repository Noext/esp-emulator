/**
 * Simple Interpreter for Arduino-like code
 *
 * V1: Basic interpreter that understands simplified Arduino syntax
 * Future: Replace with C/C++ compiler (Clang/LLVM) targeting WebAssembly
 *         or integrate with existing ESP32 toolchain (xtensa-esp32-elf-gcc)
 *
 * The interpreter currently supports:
 * - pinMode(pin, mode)
 * - digitalWrite(pin, value)
 * - digitalRead(pin)
 * - analogRead(pin)
 * - analogWrite(pin, value)
 * - delay(ms)
 * - Serial.print/println
 * - Basic setup() and loop() structure
 */

import type { PinMode, PinValue } from "@emulator/shared";
import type { ExecutionContext } from "./types";

interface InterpreterCallbacks {
  onPinChange?: (pin: number, value: PinValue, mode: PinMode) => void;
  onSerialWrite?: (message: string, level?: "info" | "warn" | "error" | "debug") => void;
}

interface ParseResult {
  success: boolean;
  error?: string;
}

export class SimpleInterpreter {
  private source: string;
  private context: ExecutionContext;
  private callbacks: InterpreterCallbacks;
  private setupCode: string = "";
  private loopCode: string = "";

  constructor(source: string, context: ExecutionContext, callbacks: InterpreterCallbacks) {
    this.source = source;
    this.context = context;
    this.callbacks = callbacks;
  }

  /**
   * Parse the source code and extract setup() and loop()
   */
  parse(): ParseResult {
    try {
      // Extract setup() and loop() functions
      // This is a very simplified parser - in production, use a proper C/C++ parser
      const setupMatch = this.source.match(/void\s+setup\s*\([^)]*\)\s*\{([^}]*)\}/s);
      const loopMatch = this.source.match(/void\s+loop\s*\([^)]*\)\s*\{([^}]*)\}/s);

      if (setupMatch) {
        this.setupCode = setupMatch[1].trim();
      }

      if (loopMatch) {
        this.loopCode = loopMatch[1].trim();
      } else {
        return {
          success: false,
          error: "No loop() function found",
        };
      }

      // Register built-in functions
      this.registerBuiltins();

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Parse error",
      };
    }
  }

  /**
   * Run setup() code once
   */
  runSetup(): void {
    if (this.setupCode) {
      this.executeCode(this.setupCode);
    }
  }

  /**
   * Run one iteration of loop()
   */
  runLoopStep(): void {
    if (this.loopCode) {
      this.executeCode(this.loopCode);
    }
  }

  /**
   * Execute code string
   */
  private executeCode(code: string): void {
    // Split by semicolons and execute each statement
    const statements = code.split(";").map((s) => s.trim()).filter((s) => s.length > 0);

    for (const statement of statements) {
      this.executeStatement(statement);
    }
  }

  /**
   * Execute a single statement
   */
  private executeStatement(statement: string): void {
    // Remove comments
    const cleanStatement = statement.split("//")[0].trim();
    if (!cleanStatement) return;

    // Handle function calls
    if (cleanStatement.includes("(")) {
      this.executeFunctionCall(cleanStatement);
    }
    // Handle variable assignments (simplified)
    else if (cleanStatement.includes("=")) {
      // TODO: Implement variable assignment
    }
  }

  /**
   * Execute a function call
   */
  private executeFunctionCall(statement: string): void {
    const match = statement.match(/(\w+)\s*\(([^)]*)\)/);
    if (!match) return;

    const functionName = match[1];
    const argsStr = match[2];
    const args = this.parseArguments(argsStr);

    // Call registered function
    const func = this.context.functions.get(functionName);
    if (func) {
      func(...args);
    }
  }

  /**
   * Parse function arguments
   */
  private parseArguments(argsStr: string): unknown[] {
    if (!argsStr.trim()) return [];

    return argsStr
      .split(",")
      .map((arg) => {
        const trimmed = arg.trim();
        // Try to parse as number
        const num = Number(trimmed);
        if (!isNaN(num)) return num;
        // Try to get variable value
        if (this.context.variables.has(trimmed)) {
          return this.context.variables.get(trimmed);
        }
        // Return as string
        return trimmed.replace(/["']/g, "");
      });
  }

  /**
   * Register built-in Arduino functions
   */
  private registerBuiltins(): void {
    // pinMode(pin, mode)
    this.context.functions.set("pinMode", (pin: number, mode: string) => {
      const pinState = this.context.pins.get(pin);
      if (pinState) {
        pinState.mode = mode.toUpperCase() as PinMode;
        this.callbacks.onPinChange?.(pin, pinState.value, pinState.mode);
      }
    });

    // digitalWrite(pin, value)
    this.context.functions.set("digitalWrite", (pin: number, value: number) => {
      const pinState = this.context.pins.get(pin);
      if (pinState && pinState.mode === "OUTPUT") {
        pinState.value = value;
        this.callbacks.onPinChange?.(pin, value, pinState.mode);
      }
    });

    // digitalRead(pin)
    this.context.functions.set("digitalRead", (pin: number): number => {
      const pinState = this.context.pins.get(pin);
      return pinState?.value ?? 0;
    });

    // analogRead(pin) - returns 0-4095
    this.context.functions.set("analogRead", (pin: number): number => {
      const pinState = this.context.pins.get(pin);
      if (pinState && pinState.mode === "ANALOG") {
        return pinState.value;
      }
      return 0;
    });

    // analogWrite(pin, value) - PWM simulation
    this.context.functions.set("analogWrite", (pin: number, value: number) => {
      const pinState = this.context.pins.get(pin);
      if (pinState) {
        // Simulate PWM by averaging
        pinState.value = value > 2047 ? 1 : 0; // Simplified
        this.callbacks.onPinChange?.(pin, pinState.value, pinState.mode);
      }
    });

    // delay(ms) - simplified, doesn't actually delay in V1
    this.context.functions.set("delay", (_ms: number) => {
      // In V1, we don't actually delay - the simulation runs at fixed intervals
      // Future: Implement proper timing with scheduler
    });

    // Serial.print(value)
    this.context.functions.set("Serial.print", (value: unknown) => {
      this.callbacks.onSerialWrite?.(String(value), "info");
    });

    // Serial.println(value)
    this.context.functions.set("Serial.println", (value: unknown) => {
      this.callbacks.onSerialWrite?.(String(value) + "\n", "info");
    });

    // HIGH and LOW constants
    this.context.variables.set("HIGH", 1);
    this.context.variables.set("LOW", 0);
    this.context.variables.set("INPUT", "INPUT");
    this.context.variables.set("OUTPUT", "OUTPUT");
    this.context.variables.set("INPUT_PULLUP", "INPUT_PULLUP");
  }
}
