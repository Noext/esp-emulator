/**
 * ESP32 Emulator Core
 *
 * This is a simplified "fake" ESP32 emulator for V1.
 * In future versions, this will be replaced or extended with:
 * - A real ESP32 CPU emulator (QEMU/xtensa via WebAssembly)
 * - Full peripheral simulation (ADC, PWM, I2C, SPI, UART, etc.)
 * - WiFi and Bluetooth simulation
 *
 * Architecture note:
 * - The current implementation uses a simple interpreter for Arduino-like code
 * - Future: The interpreter will be replaced by compiling C/C++ to WebAssembly
 *   and running it in a sandboxed environment with hooks for GPIO, serial, etc.
 */

export * from "./emulator";
export * from "./types";
export * from "./interpreter";
export * from "./wifi-stub";
export * from "./bluetooth-stub";
