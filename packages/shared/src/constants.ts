/**
 * Constants for ESP32 emulator
 */

// ESP32 pin definitions (simplified for V1)
export const ESP32_PINS = {
  // Digital pins
  GPIO0: 0,
  GPIO1: 1,
  GPIO2: 2,
  GPIO3: 3,
  GPIO4: 4,
  GPIO5: 5,
  GPIO12: 12,
  GPIO13: 13,
  GPIO14: 14,
  GPIO15: 15,
  GPIO16: 16,
  GPIO17: 17,
  GPIO18: 18,
  GPIO19: 19,
  GPIO21: 21,
  GPIO22: 22,
  GPIO23: 23,
  GPIO25: 25,
  GPIO26: 26,
  GPIO27: 27,
  GPIO32: 32,
  GPIO33: 33,
  GPIO34: 34,
  GPIO35: 35,
  GPIO36: 36,
  GPIO39: 39,
} as const;

// Analog resolution (12-bit ADC on ESP32)
export const ANALOG_MAX = 4095;
export const ANALOG_MIN = 0;

// Default simulation clock speed (Hz)
export const DEFAULT_CLOCK_SPEED = 1000; // 1kHz for V1

// Pin modes
export const PIN_MODES = {
  INPUT: "INPUT",
  OUTPUT: "OUTPUT",
  INPUT_PULLUP: "INPUT_PULLUP",
  INPUT_PULLDOWN: "INPUT_PULLDOWN",
  ANALOG: "ANALOG",
} as const;
