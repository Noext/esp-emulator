/**
 * Bluetooth/BLE Stub for ESP32 Emulator
 *
 * V1: Stub implementation with TODO for future BLE simulation
 * Future: Implement full BLE stack simulation:
 * - BLE Server/Client simulation
 * - GATT services and characteristics
 * - Virtual BLE devices that can be discovered and connected
 * - Integration with Web Bluetooth API for real device interaction
 */

export interface BLEService {
  uuid: string;
  characteristics: BLECharacteristic[];
}

export interface BLECharacteristic {
  uuid: string;
  properties: string[]; // "read", "write", "notify", etc.
  value?: Uint8Array;
}

export interface BLEDevice {
  address: string;
  name?: string;
  rssi: number;
  services: BLEService[];
}

/**
 * Bluetooth Stub - placeholder for future BLE simulation
 */
export class BluetoothStub {
  private initialized: boolean = false;
  private devices: BLEDevice[] = [];

  /**
   * TODO: Implement BLEDevice::init(deviceName)
   * Future: Initialize BLE stack and set device name
   */
  init(deviceName: string): void {
    this.initialized = true;
    console.log(`[BLE Stub] init(${deviceName}) - Not implemented in V1`);
  }

  /**
   * TODO: Implement BLE Server creation
   * Future: Create virtual BLE server with services/characteristics
   */
  createServer(): BLEServerStub {
    console.log("[BLE Stub] createServer() - Not implemented in V1");
    return new BLEServerStub();
  }

  /**
   * TODO: Implement BLE Scanner
   * Future: Scan for virtual BLE devices in the simulation
   */
  scan(): BLEDevice[] {
    console.log("[BLE Stub] scan() - Not implemented in V1");
    return [];
  }

  /**
   * Get initialization status
   */
  isInitialized(): boolean {
    return this.initialized;
  }
}

/**
 * BLE Server Stub
 */
class BLEServerStub {
  /**
   * TODO: Implement addService()
   * Future: Add GATT service to the BLE server
   */
  addService(service: BLEService): void {
    console.log("[BLE Server Stub] addService() - Not implemented in V1");
  }

  /**
   * TODO: Implement start()
   * Future: Start advertising the BLE server
   */
  start(): void {
    console.log("[BLE Server Stub] start() - Not implemented in V1");
  }
}
