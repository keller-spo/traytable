/* Examples: parts placed by breadboard hole; wires as "from>to" */
const WC = { r: '#d8443a', k: '#22282a', y: '#efc22f', g: '#3fae5a', b: '#3f7fe0', o: '#ee8a2c', w: '#e9ecea', p: '#9a5fd0' };
function buildEx(name, about, parts, wires, code, o = {}) {
  const B = o.board === undefined ? 'uno' : o.board, bbx = o.bbx ?? 32, bt = o.bb || 'bb';
  const d = { name, parts: [], wires: [], code: code.trim() + '\n', about }; if (B) d.parts.push(newPart(B, 'u', o.bx || 0, o.by || 0)); if (bt !== 'none') d.parts.push(newPart(bt, 'b', bbx, 1));
  for (const [id, t, at, p, r] of parts) { let x, y; if (typeof at === 'string') { const h = PARTS[bt].pin[at]; x = bbx + h.x; y = 1 + h.y; } else[x, y] = at; const c = newPart(t, id, x, y, p); c.r = r || 0; d.parts.push(c); }
  (wires.trim() ? wires.trim().split(/\s+/) : []).forEach((w, i) => { const [a, b, c] = w.split('>'), q = s => { const j = s.indexOf('.'); return [s.slice(0, j), s.slice(j + 1)]; }; d.wires.push({ id: 'w' + i, a: q(a), b: q(b), m: [], s: 'short', k: 1, c: WC[c] }); });
  return d;
}
const EXAMPLES = [
  () => buildEx('Blink', 'One LED, on and off. Start here.', [['l1', 'led', 'b10'], ['r1', 'r', 'd11']], 'u.13>b.a15>y b.e10>b.b-10>k u.GND>b.b-2>k', `
// Blink an LED on pin 13, once a second.
const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}`),
  () => buildEx('Button', 'Read a push button and count presses.', [['s1', 'btn', 'e5'], ['l1', 'led', 'b15', { color: 'green' }], ['r1', 'r', 'd16']], 'u.2>b.a5>b b.j7>b.b-7>k u.12>b.a20>g b.e15>b.b-15>k u.GND>b.b-2>k', `
// Hold the button to light the LED.
// INPUT_PULLUP means the pin reads LOW when pressed.
const int BUTTON = 2;
const int LED = 12;
int presses = 0;
int lastState = HIGH;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int state = digitalRead(BUTTON);
  digitalWrite(LED, state == LOW ? HIGH : LOW);

  if (state == LOW && lastState == HIGH) {
    presses++;
    Serial.print("Presses: ");
    Serial.println(presses);
  }
  lastState = state;
  delay(20);
}`),
  () => buildEx('Dimmer', 'Turn a knob to fade an LED.', [['p1', 'pot', 'g4'], ['l1', 'led', 'b15', { color: 'yellow' }], ['r1', 'r', 'd16']], 'u.5V>b.b+2>r u.GND>b.b-2>k b.i6>b.b+6>r b.i4>b.b-4>k u.A0>b.i5>y u.9>b.a20>o b.e15>b.b-15>k', `
// Turn the knob to fade the LED.
const int KNOB = A0;
const int LED = 9;   // a PWM pin (~)

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int reading = analogRead(KNOB);              // 0 to 1023
  int level = map(reading, 0, 1023, 0, 255);   // 0 to 255
  analogWrite(LED, level);
  Serial.println(level);
  delay(50);
}`),
  () => buildEx('Traffic lights', 'Three LEDs on a timed sequence.', [['l1', 'led', 'b6'], ['r1', 'r', 'd7'], ['l2', 'led', 'b14', { color: 'yellow' }], ['r2', 'r', 'd15'], ['l3', 'led', 'b22', { color: 'green' }], ['r3', 'r', 'd23']], 'u.13>b.a11>r u.12>b.a19>y u.11>b.a27>g b.e6>b.b-6>k b.e14>b.b-14>k b.e22>b.b-22>k u.GND>b.b-2>k', `
const int RED = 13;
const int AMBER = 12;
const int GREEN = 11;

void lights(bool r, bool a, bool g) {
  digitalWrite(RED, r);
  digitalWrite(AMBER, a);
  digitalWrite(GREEN, g);
}

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(AMBER, OUTPUT);
  pinMode(GREEN, OUTPUT);
}

void loop() {
  lights(HIGH, LOW, LOW);
  delay(3000);
  lights(HIGH, HIGH, LOW);
  delay(1000);
  lights(LOW, LOW, HIGH);
  delay(3000);
  lights(LOW, HIGH, LOW);
  delay(1000);
}`),
  () => buildEx('Servo knob', 'A knob steers a servo arm.', [['p1', 'pot', 'g4'], ['m1', 'servo', [48, 30]]], 'u.5V>b.b+2>r u.GND>b.b-2>k b.i6>b.b+6>r b.i4>b.b-4>k u.A0>b.i5>y b.b-15>m1.->k b.b+17>m1.+>r u.9>b.a19>o b.e19>b.f19>o b.j19>m1.SIG>o', `
#include <Servo.h>

Servo arm;

void setup() {
  arm.attach(9);
}

void loop() {
  int reading = analogRead(A0);
  int angle = map(reading, 0, 1023, 0, 180);
  arm.write(angle);
  delay(15);
}`),
  () => buildEx('Night light', 'An LED that brightens in the dark.', [['s1', 'ldr', 'h4', { lux: 25 }], ['r2', 'r', 'g5', { r: 10000 }], ['l1', 'led', 'b15', { color: 'white' }], ['r1', 'r', 'd16']], 'u.5V>b.b+2>r u.GND>b.b-2>k b.j4>b.b+4>r u.A0>b.j5>y b.j9>b.b-9>k u.9>b.a20>o b.e15>b.b-15>k', `
// The darker it gets, the brighter the LED.
// Click the light sensor while running to change the light level.
const int SENSOR = A0;
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(SENSOR);
  int glow = constrain(map(light, 100, 900, 255, 0), 0, 255);
  analogWrite(LED, glow);

  Serial.print("light ");
  Serial.print(light);
  Serial.print("  led ");
  Serial.println(glow);
  delay(100);
}`),
  () => buildEx('Scale player', 'Play notes on a passive buzzer.', [['z1', 'buz', 'c12']], 'u.8>b.d12>o b.e15>b.b-15>k u.GND>b.b-2>k', `
// Plays a rising and falling scale.
const int BUZZER = 8;
int notes[] = {262, 294, 330, 349, 392, 440, 494, 523};
const int COUNT = sizeof(notes) / sizeof(notes[0]);

void setup() {
}

void loop() {
  for (int i = 0; i < COUNT; i++) {
    tone(BUZZER, notes[i], 160);
    delay(200);
  }
  for (int i = COUNT - 1; i >= 0; i--) {
    tone(BUZZER, notes[i], 160);
    delay(200);
  }
  delay(800);
}`),
  () => buildEx('Parking sensor', 'Beeps faster as things get close.', [['d1', 'sonar', 'b8'], ['z1', 'buz', 'c22']], 'u.5V>b.b+2>r u.GND>b.b-2>k b.d8>b.b+8>r u.10>b.d9>b u.9>b.d10>g b.d11>b.b-11>k u.6>b.d22>o b.e25>b.b-25>k', `
// Beeps faster as something gets closer.
// Click the distance sensor while running to move the object.
const int TRIG = 10;
const int ECHO = 9;
const int BUZZER = 6;

long readDistance() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long time = pulseIn(ECHO, HIGH);
  return time / 58;    // microseconds to cm
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(9600);
}

void loop() {
  long cm = readDistance();
  Serial.print(cm);
  Serial.println(" cm");

  if (cm > 0 && cm < 150) {
    tone(BUZZER, 880, 60);
    delay(60 + cm * 4);
  } else {
    delay(200);
  }
}`),
  () => buildEx('Thermometer', 'Show the temperature on an I²C LCD.', [['t1', 'tmp', 'g4'], ['d1', 'lcd', [36, 27]]], 'u.5V>b.b+2>r u.GND>b.b-2>k b.i4>b.b+4>r u.A0>b.i5>y b.i6>b.b-6>k b.b->d1.GND>k b.b+>d1.VCC>r u.A4>d1.SDA>g u.A5>d1.SCL>b'.replace('b.b->d1', 'b.b-10>d1').replace('b.b+>d1', 'b.b+11>d1'), `
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.print("Temperature");
}

void loop() {
  float volts = analogRead(A0) * 5.0 / 1024.0;
  float celsius = (volts - 0.5) * 100.0;

  lcd.setCursor(0, 1);
  lcd.print(celsius, 1);
  lcd.print(" C   ");
  delay(500);
}`)
  ,() => buildEx('LCD counter', 'The 16-pin LCD from starter kits, wired in 4-bit mode.', [['d1', 'lcdp', [38, -4]], ['p1', 'pot', 'c4', { pos: 95 }]], 'u.5V>b.b+2>r u.GND>b.b-2>k b.b+1>b.t+1>r b.b-3>b.t-3>k d1.VSS>b.t-6>k d1.VDD>b.t+7>r d1.V0>b.d5>y d1.RW>b.t-10>k d1.A>b.t+20>r d1.K>b.t-21>k b.e4>b.f4>r b.j4>b.b+4>r b.e6>b.f6>k b.j6>b.b-6>k u.12>d1.RS>b u.11>d1.E>g u.5>d1.D4>o u.4>d1.D5>y u.3>d1.D6>p u.2>d1.D7>w', `
#include <LiquidCrystal.h>

//                RS  E  D4 D5 D6 D7
LiquidCrystal lcd(12, 11, 5, 4, 3, 2);

void setup() {
  lcd.begin(16, 2);
  lcd.print("Hello from 10km!");
}

void loop() {
  lcd.setCursor(0, 1);
  lcd.print("Seconds: ");
  lcd.print(millis() / 1000);
}`),
  () => buildEx('Shift register chaser', 'Eight LEDs from three pins with a 74HC595.', [['i1', 'c595', 'e3'], ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [['l' + i, 'led', 'g' + (13 + i * 2), { color: ['red', 'orange', 'yellow', 'green', 'blue', 'red', 'orange', 'yellow'][i] }], ['r' + i, 'r', 'h' + (13 + i * 2), {}, 1]])], 'u.5V>b.b+2>r u.GND>b.b-2>k b.b+1>b.t+1>r b.t-30>b.b-30>k b.d3>b.t+3>r b.c6>b.t-6>k b.c9>b.t+9>r b.j10>b.b-10>k u.11>b.b5>b u.10>b.b7>y u.12>b.b8>g b.a4>b.a14>w b.e14>b.f14>w ' + [3, 4, 5, 6, 7, 8, 9].map((c, i) => `b.j${c}>b.j${16 + i * 2}>${'oygbpwo'[i]}`).join(' '), `
// SER = 11, RCLK (latch) = 10, SRCLK (clock) = 12
const int DATA = 11;
const int LATCH = 10;
const int CLOCK = 12;

void show(byte pattern) {
  digitalWrite(LATCH, LOW);
  shiftOut(DATA, CLOCK, MSBFIRST, pattern);
  digitalWrite(LATCH, HIGH);
}

void setup() {
  pinMode(DATA, OUTPUT);
  pinMode(LATCH, OUTPUT);
  pinMode(CLOCK, OUTPUT);
}

void loop() {
  for (int i = 0; i < 8; i++) {
    show(1 << i);
    delay(90);
  }
  for (int i = 6; i > 0; i--) {
    show(1 << i);
    delay(90);
  }
}`)
  ,() => buildEx('Keypad lock', 'Type 1234 then # to turn the servo.', [['k1', 'kp', [40, -3]], ['m1', 'servo', [46, 31]], ['l1', 'led', 'b24', { color: 'green' }], ['r1', 'r', 'd25']], 'u.9>k1.R1>y u.8>k1.R2>g u.7>k1.R3>b u.6>k1.R4>o u.5>k1.C1>p u.4>k1.C2>w u.3>k1.C3>y u.2>k1.C4>g u.5V>b.b+2>r u.GND>b.b-2>k b.b-13>m1.->k b.b+14>m1.+>r u.10>b.a18>o b.e18>b.f18>o b.j18>m1.SIG>o u.13>b.a29>g b.e24>b.b-24>k', `
#include <Keypad.h>
#include <Servo.h>

const byte ROWS = 4;
const byte COLS = 4;
char keys[ROWS][COLS] = {
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
byte rowPins[ROWS] = {9, 8, 7, 6};
byte colPins[COLS] = {5, 4, 3, 2};
Keypad pad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);

Servo latch;
String typed = "";

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  latch.attach(10);
  latch.write(0);
  Serial.println("Enter the code, then #");
}

void loop() {
  char key = pad.getKey();
  if (key == 0) return;

  if (key == '#') {
    bool ok = typed == "1234";
    Serial.println(ok ? "Unlocked" : "Wrong code");
    digitalWrite(13, ok);
    latch.write(ok ? 90 : 0);
    typed = "";
  } else {
    typed += key;
    Serial.println(typed);
  }
}`),
  () => buildEx('Rainbow ring', 'A NeoPixel ring cycling through colours.', [['n1', 'ring', 'e12']], 'u.6>b.a12>g u.5V>b.b+2>r u.GND>b.b-2>k b.c13>b.b+13>r b.c14>b.b-14>k', `
#include <Adafruit_NeoPixel.h>

const int COUNT = 16;
Adafruit_NeoPixel ring(COUNT, 6, NEO_GRB + NEO_KHZ800);

void setup() {
  ring.begin();
  ring.setBrightness(180);
}

void loop() {
  static unsigned int hue = 0;
  for (int i = 0; i < COUNT; i++) {
    ring.setPixelColor(i, ring.ColorHSV(hue + i * 4096));
  }
  ring.show();
  hue += 600;
  delay(20);
}`),
  () => buildEx('Joystick on LED matrix', 'Steer a dot around the MAX7219 matrix.', [['j1', 'joy', [34, 36]], ['x1', 'mat', [52, 36]]], 'u.5V>b.b+2>r u.GND>b.b-2>k b.b-4>j1.GND>k b.b+5>j1.+5V>r u.A0>j1.VRX>y u.A1>j1.VRY>g u.2>j1.SW>w b.b+18>x1.VCC>r b.b-19>x1.GND>k u.12>x1.DIN>b u.10>x1.CS>o u.11>x1.CLK>p', `
#include <LedControl.h>

LedControl matrix = LedControl(12, 11, 10, 1);   // DIN, CLK, CS
int x = 3;
int y = 3;

void setup() {
  pinMode(2, INPUT_PULLUP);
  matrix.shutdown(0, false);
  matrix.setIntensity(0, 8);
  matrix.clearDisplay(0);
}

void loop() {
  matrix.setLed(0, y, x, false);
  int jx = analogRead(A0);
  int jy = analogRead(A1);
  if (jx < 300) x = max(x - 1, 0);
  if (jx > 700) x = min(x + 1, 7);
  if (jy < 300) y = max(y - 1, 0);
  if (jy > 700) y = min(y + 1, 7);
  if (digitalRead(2) == LOW) { x = 3; y = 3; }
  matrix.setLed(0, y, x, true);
  delay(120);
}`),
  () => buildEx('Stepper turns', 'One turn each way on the kit stepper motor.', [['m1', 'stp', [40, 40]]], 'u.8>m1.IN1>y u.9>m1.IN2>g u.10>m1.IN3>b u.11>m1.IN4>o u.GND>m1.->k u.5V>m1.+>r', `
#include <Stepper.h>

const int STEPS = 2048;              // one full turn
Stepper motor(STEPS, 8, 10, 9, 11);  // IN1, IN3, IN2, IN4

void setup() {
  motor.setSpeed(12);                // turns per minute
}

void loop() {
  motor.step(STEPS);
  delay(500);
  motor.step(-STEPS);
  delay(500);
}`, { bb: 'none' }),
  () => buildEx('Fan control', 'A knob sets motor speed through an L293D.', [['i1', 'l293', 'e3'], ['p1', 'pot', 'g20', { pos: 70 }], ['m1', 'mot', [44, 32]]], 'u.5V>b.b+2>r u.GND>b.b-2>k b.b+1>b.t+1>r b.d3>b.t+3>r b.j10>b.b+10>r b.j6>b.b-6>k u.9>b.j3>o u.8>b.j4>y u.7>b.j9>g b.j5>m1.+>b b.j8>m1.->p b.i20>b.b-20>k b.i22>b.b+22>r u.A0>b.i21>w', `
const int KNOB = A0;
const int ENABLE = 9;   // speed (PWM)
const int IN1 = 8;      // direction
const int IN2 = 7;

void setup() {
  pinMode(ENABLE, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
}

void loop() {
  int speed = map(analogRead(KNOB), 0, 1023, 0, 255);
  analogWrite(ENABLE, speed);
  delay(20);
}`),
  () => buildEx('Weather log', 'DHT11 readings with a real clock, on the graph.', [['h1', 'dht', 'd6'], ['c1', 'rtc', 'd16']], 'u.5V>b.b+2>r u.GND>b.b-2>k u.7>b.e6>y b.e7>b.b+7>r b.e8>b.b-8>k b.e16>b.b-16>k b.e17>b.b+17>r u.A4>b.e18>g u.A5>b.e19>b', `
#include <DHT.h>
#include <Wire.h>
#include <RTClib.h>

DHT dht(7, DHT11);
RTC_DS1307 rtc;

void setup() {
  Serial.begin(9600);
  dht.begin();
  if (!rtc.begin()) Serial.println("No clock found");
}

void loop() {
  DateTime now = rtc.now();
  char stamp[10];
  sprintf(stamp, "%02d:%02d:%02d", now.hour(), now.minute(), now.second());
  Serial.print(stamp);
  Serial.print("  temp ");
  Serial.print(dht.readTemperature());
  Serial.print("  humidity ");
  Serial.println(dht.readHumidity());
  delay(1000);
}`),
  () => buildEx('Tilt meter', 'Read the GY-521 straight over I²C.', [['g1', 'mpu', 'd8']], 'u.5V>b.b+2>r u.GND>b.b-2>k b.e8>b.b+8>r b.e9>b.b-9>k u.A5>b.e10>b u.A4>b.e11>g', `
#include <Wire.h>

const int GYRO = 0x68;

void setup() {
  Serial.begin(9600);
  Wire.begin();
  Wire.beginTransmission(GYRO);
  Wire.write(0x6B);   // power register
  Wire.write(0);      // wake up
  Wire.endTransmission();
}

void loop() {
  Wire.beginTransmission(GYRO);
  Wire.write(0x3B);   // first reading
  Wire.endTransmission(false);
  Wire.requestFrom(GYRO, 6);
  int ax = Wire.read() << 8 | Wire.read();
  int ay = Wire.read() << 8 | Wire.read();
  int az = Wire.read() << 8 | Wire.read();

  float side = atan2(ay, az) * RAD_TO_DEG;
  float front = -asin(constrain(ax / 16384.0, -1, 1)) * RAD_TO_DEG;
  Serial.print("side ");
  Serial.print(side, 0);
  Serial.print("  front ");
  Serial.println(front, 0);
  delay(100);
}`),
  () => buildEx('RFID door', 'Hold a card to the reader to open the relay.', [['c1', 'rfid', [36, 42]]], 'u.10>c1.SDA>y u.13>c1.SCK>g u.11>c1.MOSI>b u.12>c1.MISO>o u.GND>c1.GND>k u.9>c1.RST>p u.3V3>c1.3V3>r', `
#include <SPI.h>
#include <MFRC522.h>

MFRC522 reader(10, 9);   // SDA, RST

void setup() {
  Serial.begin(9600);
  SPI.begin();
  reader.PCD_Init();
  Serial.println("Hold a card to the reader");
}

void loop() {
  if (!reader.PICC_IsNewCardPresent()) return;
  if (!reader.PICC_ReadCardSerial()) return;

  Serial.print("Card:");
  for (byte i = 0; i < reader.uid.size; i++) {
    Serial.print(reader.uid.uidByte[i] < 0x10 ? " 0" : " ");
    Serial.print(reader.uid.uidByte[i], HEX);
  }
  Serial.println();
  reader.PICC_HaltA();
}`, { bb: 'none' }),
  () => buildEx('IR remote', 'Tap the remote to switch LEDs on and off.', [['v1', 'irrx', 'c5'], ['q1', 'rem', [68, 0]], ['l1', 'led', 'b14'], ['r1', 'r', 'd15'], ['l2', 'led', 'b22', { color: 'blue' }], ['r2', 'r', 'd23']], 'u.11>b.e5>y b.e6>b.b-6>k b.e7>b.b+7>r u.5V>b.b+2>r u.GND>b.b-2>k u.7>b.a19>o u.6>b.a27>b b.e14>b.b-14>k b.e22>b.b-22>k', `
#include <IRremote.h>

const int RECEIVER = 11;
bool red = false;
bool blue = false;

void setup() {
  Serial.begin(9600);
  pinMode(7, OUTPUT);
  pinMode(6, OUTPUT);
  IrReceiver.begin(RECEIVER);
}

void loop() {
  if (IrReceiver.decode()) {
    int code = IrReceiver.decodedIRData.command;
    Serial.print("Button 0x");
    Serial.println(code, HEX);
    if (code == 0x0C) red = !red;     // button 1
    if (code == 0x18) blue = !blue;   // button 2
    digitalWrite(7, red);
    digitalWrite(6, blue);
    IrReceiver.resume();
  }
}`),
  () => buildEx('Four digit counter', 'Multiplex a 4-digit display by hand.', [['s1', 'seg4', 'd12'], ['r1', 'r', 'a8'], ['r2', 'r', 'a15'], ['r3', 'r', 'b16'], ['r4', 'r', 'j17']], 'u.2>b.b13>r u.3>b.c17>o u.4>b.i15>y u.5>b.i13>g u.6>b.i12>b u.7>b.b14>p u.8>b.i16>w u.10>b.b8>y u.11>b.c19>g u.12>b.d20>b u.13>b.i21>o', `
// Lights one digit at a time, fast enough to look steady.
const int SEGMENTS[] = {2, 3, 4, 5, 6, 7, 8};   // a to g
const int DIGITS[] = {10, 11, 12, 13};
const byte SHAPES[] = {
  0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110,
  0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111
};

void setup() {
  for (int i = 0; i < 7; i++) pinMode(SEGMENTS[i], OUTPUT);
  for (int i = 0; i < 4; i++) {
    pinMode(DIGITS[i], OUTPUT);
    digitalWrite(DIGITS[i], HIGH);
  }
}

void showDigit(int place, int number) {
  for (int i = 0; i < 7; i++) {
    digitalWrite(SEGMENTS[i], bitRead(SHAPES[number], i));
  }
  digitalWrite(DIGITS[place], LOW);    // on
  delay(3);
  digitalWrite(DIGITS[place], HIGH);   // off
}

void loop() {
  int count = millis() / 100 % 10000;
  showDigit(0, count / 1000);
  showDigit(1, count / 100 % 10);
  showDigit(2, count / 10 % 10);
  showDigit(3, count % 10);
}`),
  () => buildEx('555 blinker', 'No Arduino: a timer chip, two resistors and a capacitor.', [['v1', 'bat', [-4, 17]], ['i1', 'c555', 'e8'], ['r1', 'r', 't+9', { r: 10000 }, 1], ['r2', 'r', 'b9', { r: 47000 }], ['c1', 'cap', 'd13', { c: 10 }], ['l1', 'led', 'g16', { color: 'green' }], ['r3', 'r', 'h16', { r: 470 }, 1]], 'v1.+>b.b+1>r v1.->b.b-2>k b.b+3>b.t+3>r b.d8>b.t+8>r b.i8>b.b-8>k b.i11>b.b+11>r b.d10>b.g9>y b.a10>b.a13>y b.e14>b.b-14>k b.j10>b.j17>g', '', { board: null, bbx: 4 }),
  () => buildEx('Filter on the scope', 'Watch a resistor and capacitor round off a square wave.', [['g1', 'fgen', [-8, 14], { w: 'square', f: 10, a: 5 }], ['r1', 'r', 'c5', { r: 10000 }], ['c1', 'cap', 'c9', { c: 1 }], ['o1', 'osc', [54, 18], { td: 20, vd: 1 }]], 'g1.+>b.b+1>r g1.->b.b-2>k b.b+5>b.e5>r b.e10>b.b-10>k b.d9>o1.+>y b.b-20>o1.->k', '', { board: null, bbx: 2 }),
  () => buildEx('ATtiny on batteries', 'No Uno: one tiny chip, two AA cells and a fading LED.', [['v1', 'aa', [-3, 14], { n: 2 }], ['l1', 'led', 'c20'], ['r1', 'r', 'b21']], 'v1.+>b.b+2>r v1.->b.b-3>k b.b+5>b.t+5>r b.b-7>b.t-7>k b.a10>b.t+10>r b.j13>b.b-13>k b.a13>b.a25>o b.e20>b.b-20>k', `
// The ATtiny85 runs this by itself, with no Uno.
const int LED = 0;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int level = 0; level <= 255; level += 5) {
    analogWrite(LED, level);
    delay(12);
  }
  for (int level = 255; level >= 0; level -= 5) {
    analogWrite(LED, level);
    delay(12);
  }
}`, { board: 't85', bbx: 4, bx: 14, by: 9 }),
  () => buildEx('Solar fan', 'No Arduino: slide the light and watch the fan and the fuse.', [['v1', 'solar', [0, 0]], ['f1', 'fuse', [11, -9]], ['m1', 'mot', [22, 0]], ['a1', 'met', [23, 18], { m: 'V' }]], 'v1.+>f1.1>r f1.2>m1.+>r v1.->m1.->k m1.+>a1.+>r m1.->a1.->k', '', { board: null, bb: 'none' })
];
if (typeof module !== 'undefined') Object.assign(globalThis, { EXAMPLES, buildEx });
