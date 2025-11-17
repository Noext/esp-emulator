/**
 * WiFi Stub for ESP32 Emulator
 *
 * V1: Stub implementation with TODO for future WiFi simulation
 * Future: Implement full WiFi stack simulation:
 * - Connect to virtual networks
 * - Simulate network packets (HTTP, TCP, UDP)
 * - Mock WiFi API calls (WiFi.begin, WiFi.status, etc.)
 * - Integration with backend for network simulation
 */

export interface WiFiNetwork {
  ssid: string;
  rssi: number;
  encryption: "none" | "wpa" | "wpa2" | "wep";
}

export interface WiFiStatus {
  connected: boolean;
  ssid?: string;
  ipAddress?: string;
  macAddress?: string;
}

/**
 * WiFi Stub - placeholder for future WiFi simulation
 */
export class WiFiStub {
  private status: WiFiStatus = {
    connected: false,
  };

  /**
   * TODO: Implement WiFi.begin(ssid, password)
   * Future: Connect to a virtual network managed by the emulator
   */
  begin(ssid: string, password?: string): boolean {
    // Stub: always return false in V1
    console.log(`[WiFi Stub] begin(${ssid}, ${password || "N/A"}) - Not implemented in V1`);
    return false;
  }

  /**
   * TODO: Implement WiFi.status()
   * Future: Return actual connection status from virtual network
   */
  status(): WiFiStatus {
    return { ...this.status };
  }

  /**
   * TODO: Implement WiFi.disconnect()
   * Future: Disconnect from virtual network
   */
  disconnect(): void {
    this.status.connected = false;
    console.log("[WiFi Stub] disconnect() - Not implemented in V1");
  }

  /**
   * TODO: Implement WiFi.scanNetworks()
   * Future: Return list of virtual networks available in the simulation
   */
  scanNetworks(): WiFiNetwork[] {
    console.log("[WiFi Stub] scanNetworks() - Not implemented in V1");
    return [];
  }

  /**
   * TODO: Implement WiFi.localIP()
   * Future: Return assigned IP address from virtual network
   */
  localIP(): string | null {
    return this.status.ipAddress || null;
  }

  /**
   * TODO: Implement WiFi.macAddress()
   * Future: Return simulated MAC address
   */
  macAddress(): string {
    return this.status.macAddress || "00:00:00:00:00:00";
  }

  /**
   * Get current WiFi status (for UI)
   */
  getStatus(): WiFiStatus {
    return { ...this.status };
  }
}
