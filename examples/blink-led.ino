/**
 * Example: Blink LED
 * 
 * Simple example that blinks an LED connected to GPIO2
 * This demonstrates basic GPIO output functionality.
 */

void setup() {
  pinMode(2, OUTPUT);
  Serial.println("Blink LED example started");
}

void loop() {
  digitalWrite(2, HIGH);
  Serial.println("LED ON");
  delay(500);
  
  digitalWrite(2, LOW);
  Serial.println("LED OFF");
  delay(500);
}
