/**
 * Example: Button Controlled LED
 * 
 * Reads a button on GPIO4 and controls an LED on GPIO2
 * This demonstrates GPIO input functionality.
 */

void setup() {
  pinMode(2, OUTPUT);
  pinMode(4, INPUT);
  Serial.println("Button LED example ready");
}

void loop() {
  int buttonState = digitalRead(4);
  
  if (buttonState == HIGH) {
    digitalWrite(2, HIGH);
    Serial.println("Button pressed - LED ON");
  } else {
    digitalWrite(2, LOW);
    Serial.println("Button released - LED OFF");
  }
  
  delay(50);
}
