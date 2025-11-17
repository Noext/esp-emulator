/**
 * Example: Potentiometer Controlled LED Brightness
 * 
 * Reads analog value from potentiometer on GPIO34
 * and controls LED brightness on GPIO2 using PWM simulation
 * This demonstrates analog input functionality.
 */

void setup() {
  pinMode(2, OUTPUT);
  pinMode(34, ANALOG);
  Serial.println("Potentiometer LED example ready");
}

void loop() {
  int potValue = analogRead(34);
  int ledBrightness = potValue / 16; // Scale 0-4095 to 0-255
  
  analogWrite(2, ledBrightness);
  
  Serial.print("Potentiometer: ");
  Serial.print(potValue);
  Serial.print(" -> LED brightness: ");
  Serial.println(ledBrightness);
  
  delay(100);
}
