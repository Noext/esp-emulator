import { describe, it, expect, beforeEach } from "bun:test";
import { ESP32Emulator } from "./emulator";

describe("ESP32Emulator", () => {
  let emulator: ESP32Emulator;
  let pinChanges: Array<{ pin: number; value: number; mode: string }> = [];
  let serialMessages: string[] = [];

  beforeEach(() => {
    pinChanges = [];
    serialMessages = [];

    emulator = new ESP32Emulator({
      onPinChange: (pin, value, mode) => {
        pinChanges.push({ pin, value, mode });
      },
      onSerialWrite: (message) => {
        serialMessages.push(message);
      },
    });
  });

  it("should initialize with default pin states", () => {
    const state = emulator.getState();
    expect(state.pins.size).toBeGreaterThan(0);
    expect(state.isRunning).toBe(false);
  });

  it("should set pin mode", () => {
    emulator.setPinMode(2, "OUTPUT");
    const state = emulator.getState();
    const pin2 = state.pins.get(2);
    expect(pin2?.mode).toBe("OUTPUT");
  });

  it("should write to output pin", () => {
    emulator.setPinMode(2, "OUTPUT");
    emulator.writePin(2, 1);
    expect(emulator.readPin(2)).toBe(1);
    expect(pinChanges.length).toBeGreaterThan(0);
  });

  it("should not write to input pin", () => {
    emulator.setPinMode(2, "INPUT");
    emulator.writePin(2, 1);
    expect(emulator.readPin(2)).toBe(0); // Should remain 0
  });

  it("should set pin value from external source", () => {
    emulator.setPinMode(4, "INPUT");
    emulator.setPinValue(4, 1);
    expect(emulator.readPin(4)).toBe(1);
  });

  it("should load and run a simple program", () => {
    const code = `
      void setup() {
        pinMode(2, OUTPUT);
        Serial.println("Setup complete");
      }
      void loop() {
        digitalWrite(2, HIGH);
        delay(100);
        digitalWrite(2, LOW);
        delay(100);
      }
    `;

    const result = emulator.loadProgram(code);
    expect(result.success).toBe(true);

    emulator.runStep();
    expect(pinChanges.length).toBeGreaterThan(0);
  });

  it("should stop execution", () => {
    emulator.runContinuous();
    expect(emulator.getState().isRunning).toBe(true);

    emulator.stop();
    expect(emulator.getState().isRunning).toBe(false);
  });

  it("should reset state", () => {
    emulator.setPinMode(2, "OUTPUT");
    emulator.writePin(2, 1);
    expect(emulator.readPin(2)).toBe(1);

    emulator.reset();
    expect(emulator.readPin(2)).toBe(0);
  });
});
