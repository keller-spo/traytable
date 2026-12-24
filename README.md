<p align="center"><img src="docs/banner.png" alt="TrayTable: build Arduino circuits, code them and run them with no internet" width="100%"></p>

<h1 align="center">TrayTable</h1>

<p align="center"><b>A free, offline alternative to Tinkercad Circuits.</b><br>Build a circuit on a breadboard, write the Arduino code and run it, all with no internet and no account.</p>

<p align="center">
<img src="docs/badge-offline.png" alt="Works offline" height="24">
<img src="docs/badge-parts.png" alt="92 parts" height="24">
<img src="docs/badge-runs.png" alt="Runs on Windows, Mac, Linux and Android" height="24">
<img src="docs/badge-fritzing.png" alt="Opens Fritzing files" height="24">
<img src="docs/badge-mit.png" alt="MIT licence" height="24">
</p>

<p align="center">
<a href="../../releases/latest"><img src="docs/get-windows.png" alt="Get the Windows app" height="60"></a>&nbsp;
<a href="TrayTable.html"><img src="docs/get-file.png" alt="Get the single HTML file for any computer" height="60"></a>&nbsp;
<a href="#android"><img src="docs/get-phone.png" alt="Use it on Android" height="60"></a>
</p>

<p align="center"><a href="#features">Features</a> · <a href="#install">Install</a> · <a href="#your-first-circuit">First circuit</a> · <a href="#saving-and-opening-files">Saving</a> · <a href="#every-feature">Every feature</a> · <a href="#all-92-parts">Parts</a> · <a href="#questions">Questions</a></p>

<p align="center"><img src="docs/demo.gif" alt="Placing a resistor, wiring it to an Uno, running the circuit, then turning a knob to move a servo" width="100%"></p>

I made this because I was about to get on a flight and Tinkercad needs a connection. It's one HTML file, so you can put it on a laptop, a USB stick or a phone and it just works.

## Features

<table>
<tr>
<td width="50%" valign="top"><img src="docs/f-wires.png" alt="A selected wire in TrayTable with 24 colours and four path shapes"><br><b>Wires that tidy themselves</b><br>Click two pins and the wire takes the shortest clean path. Wires to the same part share a colour. Pick from 24 colours and up to five path shapes.</td>
<td width="50%" valign="top"><img src="docs/f-strip.png" alt="Hovering over a breadboard hole highlights the holes joined to it"><br><b>See inside the breadboard</b><br>Hover over any hole and the ones it connects to light up green. Pin names show right next to your mouse.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/f-settings.png" alt="The settings panel for a resistor, with its value, stripe colours and help"><br><b>Clear settings, built-in help</b><br>Click a part to change it. The <b>?</b> says what it does and how to wire it. Resistors show their stripe colours, so you can find the right one in your kit.</td>
<td width="50%" valign="top"><img src="docs/f-volt.png" alt="Pointing at a wire shows 2.50 V while a potentiometer is adjusted"><br><b>Live voltages</b><br>While it runs, point at any pin or wire to read its voltage. Turn knobs, press buttons and slide sensors as you go.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/f-scope.png" alt="An oscilloscope showing a filtered square wave"><br><b>Real test gear</b><br>A multimeter, oscilloscope, function generator and bench supply. Circuits are properly solved, so an LED with no resistor burns out.</td>
<td width="50%" valign="top"><img src="docs/f-graph.png" alt="The serial monitor graphing two values from a light sensor"><br><b>Serial monitor and graph</b><br>Read what your sketch prints, send text back, or switch to a live graph.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/f-error.png" alt="A code error explained in plain English"><br><b>Errors you can understand</b><br>Mistakes are marked as you type and explained in plain English, with the line number.</td>
<td width="50%" valign="top"><img src="docs/f-pause.png" alt="The code paused at a line with its variables listed"><br><b>Pause and step</b><br>Click a line number to pause there. See every variable, then step through one line at a time.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/f-menu.png" alt="The File menu with Save, Save as, Save a picture and Parts and wiring list"><br><b>Files you keep</b><br>Save a circuit, a picture, the code, or a full parts and wiring list. Files stay on your device.</td>
<td width="50%" valign="top"><img src="docs/f-examples.png" alt="The Examples window with circuits to start from"><br><b>25 examples</b><br>From one blinking LED to an RFID door. Open one, run it, then change it.</td>
</tr>
</table>

<p align="center"><img src="docs/phone.png" alt="TrayTable on a phone: building, changing an LED and running" width="49%"> <img src="docs/f-themes.png" alt="Four of the looks: dark, blueprint, sand and cutting mat" width="49%"></p>
<p align="center">It has its own phone layout, plus 8 themes and 8 backgrounds.</p>

## Install

### Windows

1. Open the [latest release](../../releases/latest).
2. Download **TrayTable-Setup.exe** and open it. It adds TrayTable to your desktop and Start menu.
3. If Windows says "unknown publisher", choose **More info**, then **Run anyway**. The app isn't signed, because that costs money every year.

Can't install things on your computer? Use **TrayTable-Portable.exe** instead. It opens straight away, though a little slower.

### Any computer, in a browser

Works on Windows, Mac, Linux and Chromebooks.

1. Download [`TrayTable.html`](TrayTable.html). On its page, press the download button at the top right of the file.
2. Double-click it. It opens in your browser.
3. That's it. Turn your Wi-Fi off and it still works.

Chrome and Edge are best, because **Save** can update the same file each time.

### Android

1. Download [`TrayTable.html`](TrayTable.html) to your phone.
2. Open it from your Downloads and choose **Chrome**.
3. Use **File > Save** to keep your circuits, because phones sometimes clear what a browser stores.

### iPhone and iPad

Safari can't run a web page saved on the device, so this needs TrayTable hosted as a website. Turn on GitHub Pages for your own copy of this repo, open it in Safari, then choose **Share** and **Add to Home Screen**. After that it works offline.

### Linux app

Download **TrayTable.AppImage** from the [latest release](../../releases/latest), allow it to run as a program, and open it.

## Your first circuit

1. Open TrayTable. A blinking LED is already there. Press **Run** to see it work.
2. Press **Stop**, then **File > New** for an empty breadboard.
3. Click **LED** in the list on the right, then click the breadboard to place it. Do the same with a **Resistor**.
4. Click pin **13** on the Uno, then the hole you want the wire to go to. Add another from **GND**.
5. Press **Code**, write your sketch, then **Run**.

Stuck? Click any part and press the **?**.

## Saving and opening files

Your work is kept automatically in the app or browser you're using. Save a file as well if you want to back it up, move it or share it.

| To do this | Use |
| --- | --- |
| Save the circuit and code | **File > Save** or `Ctrl+S`. Makes one `.fzz` file |
| Save a second copy | **File > Save as** or `Ctrl+Shift+S` |
| Open a file | **File > Open** or `Ctrl+O`, or drag it onto the window |
| Go back to a recent circuit | The list at the bottom of the **File** menu |
| Put the code on a real Arduino | **File > Save the code (.ino)**, then open it in the Arduino IDE |
| Share a picture | **File > Save a picture** |
| Get a shopping and wiring list | **File > Parts and wiring list** |

**Fritzing:** a `.fzz` file opens in both TrayTable and [Fritzing](https://fritzing.org), with the parts, wires, colours and code in place. TrayTable opens circuits made in Fritzing too, and tells you if it had to leave out a part it doesn't have.

**Tinkercad:** it can't open circuit files from any other program, so there's no way to send it one. The wiring list and **Copy code** make it quick to rebuild a circuit there.

## Every feature

**Building**
- **Place a part:** drag it in, or click it and then click where it goes.
- **Plug it in:** parts snap to the holes. Green dots are plugged in, red ones are loose.
- **Move a breadboard** and everything plugged into it comes along.
- **Pick several:** Shift+drag around them, then move, copy, delete or change them together. Copies keep the wires between them.
- **Swap the board:** change an Uno for a Mega in its settings. Wires stay on every pin both boards have.
- **Right-click** a part, a wire or empty space for a menu.
- **Undo** up to 120 steps.

**Wiring**
- **Slide a wire** by dragging it. Its ends stay plugged in.
- **Bend it** by clicking it and dragging the dot. It snaps straight when it lines up.
- **Move an end** by dragging it to another hole.
- **Smart colours:** an LCD's signal wires all come out orange, for example. Power stays red and ground stays black.
- **Tidy** re-routes every wire at once.
- **Readable labels:** if a wire crosses a pin name, the name is drawn on top.

**Coding**
- **Colour-coded editor** with line numbers and errors as you type.
- **Pause points** and stepping, with every variable shown.
- **Libraries:** Servo, LiquidCrystal, LiquidCrystal_I2C, Keypad, Stepper, DHT, Adafruit_NeoPixel, IRremote, LedControl, MFRC522, RTClib, SPI, Wire and EEPROM. Each covers the commonly used functions, not every one.
- **Real Uno number sizes,** so `60 * 1000` overflows here just as it does on the board.

**Running**
- **Use the parts:** press buttons, turn knobs, type on the keypad, set off the motion sensor.
- **Set the sensors:** light, temperature, distance, sound, gas, tilt and more have sliders.
- **Measure anything:** voltages on pins and wires, current through LEDs and resistors.
- **Mistakes show:** LEDs burn out, fuses blow, floating pins read random values, and loose parts are named.
- **Hear it:** buzzers make real sound, which you can turn off.

**Look and feel**
- **8 themes,** including dark and high contrast, and **8 backgrounds,** from plain to blueprint.
- **Keyboard shortcuts** for nearly everything. Press `?` to see them.
- **Private:** no account, no tracking, nothing sent anywhere.

<details>
<summary><b>All the shortcuts</b></summary>

| Key | Action |
| --- | --- |
| Ctrl+Enter | Run or stop |
| Ctrl+S, Ctrl+Shift+S, Ctrl+O | Save, save as, open |
| Ctrl+Z, Ctrl+Y | Undo, redo |
| Ctrl+C, Ctrl+V, Ctrl+D | Copy, paste, duplicate |
| Shift+drag, Shift+click | Select several parts |
| Ctrl+A | Select everything |
| R | Rotate |
| Arrow keys | Nudge |
| Delete | Delete |
| Tab | Next path for a wire |
| 1 to 9, 0 | Colour of a wire |
| F | Fit to screen |
| F8, F10 | Continue, step (when paused) |
| ? | Help |

</details>

## All 92 parts

Covers almost everything in the common "Most Complete" Uno starter kits.

<p align="center"><img src="docs/parts.png" alt="All 92 parts: boards, basics, displays, motors, buttons, sensors, chips and power" width="100%"></p>

<details>
<summary><b>The full list</b></summary>

| Group | Parts |
| --- | --- |
| **Boards** | Uno, Nano, Mega 2560, Leonardo, Micro, ATtiny85, Breadboard, Breadboard (full size), Breadboard (mini) |
| **Basics** | Resistor, Electrolytic capacitor, Ceramic capacitor, Inductor, Diode (1N4007), Zener diode, NPN transistor, PNP transistor, MOSFET (N-channel), MOSFET (P-channel) |
| **Lights and displays** | LED, RGB LED, Light bulb, 7-segment display (1 digit), 7-segment display (4 digits), LCD 16×2 (1602), LCD 16×2 with I²C, LED matrix 8×8 (MAX7219), NeoPixel strip (8), NeoPixel ring (16) |
| **Sound and motion** | Passive buzzer, Active buzzer, Servo (SG90), Stepper motor with driver, DC motor with fan, Gear motor, Vibration motor, Relay (5V) |
| **Buttons and knobs** | Push button, Slide switch, DIP switch (4-way), DIP switch (8-way), Potentiometer, Joystick module, Rotary encoder, Keypad 4×4, IR remote |
| **Sensors** | Light sensor (LDR), Photodiode, Thermistor (10k NTC), Temperature sensor (TMP36), DHT11 temperature and humidity, Ultrasonic sensor (HC-SR04), Ultrasonic sensor (3-pin), Motion sensor (HC-SR501), Tilt switch, Sound sensor, Water level sensor, Soil moisture sensor, Gas sensor (MQ-2), Gas sensor on a round board, Flex sensor, Force sensor, IR receiver, Accelerometer and gyro (GY-521), RFID reader (RC522), Real-time clock (DS1307) |
| **Chips** | Shift register (74HC595), Motor driver (L293D), Timer (NE555), Op-amp (LM741), Comparator (LM393), Optocoupler (4N35), NAND gates (74HC00), NOR gates (74HC02), NOT gates (74HC04), AND gates (74HC08), OR gates (74HC32), XOR gates (74HC86), Flip-flops (74HC74), Decade counter (CD4017), 7-segment decoder (CD4511) |
| **Power and meters** | Battery (9 V), AA batteries, Coin cell (3 V), Solar panel (6 V), Breadboard power module, Bench power supply, 5V regulator (7805), Fuse, Multimeter, Oscilloscope, Function generator |

</details>

## How it compares

As of December 2026.

| | TrayTable | Tinkercad Circuits | Fritzing |
| --- | :---: | :---: | :---: |
| Works with no internet | ✅ | ❌ | ✅ |
| Runs your Arduino code | ✅ | ✅ | ❌ |
| Use it without signing in | ✅ | ❌ | ✅ |
| Open source | ✅ | ❌ | ✅ |
| Price | Free | Free | Paid download |
| Block coding | ❌ | ✅ | ❌ |
| micro:bit | ❌ | ✅ | ❌ |
| Circuit board (PCB) design | ❌ | ❌ | ✅ |

## What it can't do yet

- Classes, pointers, templates and references to simple variables in your code
- Direct register access, such as `PORTB`
- More than one programmable board in a circuit
- Block coding, a schematic view, and 32-bit boards such as the ESP32

It's a simulator, so check a circuit on real hardware before you rely on it.

## Questions

<details>
<summary><b>Can you use Tinkercad offline?</b></summary>
<br>No, Tinkercad needs a connection. For the Circuits part, TrayTable does the same job with no internet. It doesn't do 3D design.
</details>

<details>
<summary><b>Can it open my Tinkercad circuits?</b></summary>
<br>Not yet. You can rebuild one and paste the code across.
</details>

<details>
<summary><b>Can it send code to a real Arduino?</b></summary>
<br>Not directly. Choose <b>File > Save the code (.ino)</b> and open that in the Arduino IDE.
</details>

<details>
<summary><b>Can I use it in a school?</b></summary>
<br>Yes, for free. It needs no accounts and no installing: copy one file to each computer or a shared drive.
</details>

<details>
<summary><b>Is it made by Autodesk or Arduino?</b></summary>
<br>No. It's an independent project with its own code.
</details>

## For developers

Plain JavaScript and SVG, with no dependencies. You only need Node.js.

```
npm test            # compiler, circuit and library tests
npm run build       # rebuilds TrayTable.html and index.html from src/

cd app
npm install
npm start           # the desktop app
npm run win         # build it for Windows (or: linux, mac)
```

The Mac app hasn't been tried. To publish a new version, change the number in `app/package.json`, then run **Release** in the Actions tab.

<details>
<summary><b>What each file does</b></summary>

| File | Purpose |
| --- | --- |
| `src/lang.js` | Turns a sketch into JavaScript |
| `src/sim.js` | Solves the circuit and runs the sketch |
| `src/parts.js` | Every part's pins and electrical behaviour |
| `src/help.js` | What each part is for and how to wire it |
| `src/art.js`, `src/icons.js` | What parts look like. `icons.js` is built from `icons/` by `tools/icons.js` |
| `src/route.js`, `src/wires.js` | Wire paths, colours and grouping |
| `src/fritz.js`, `src/fzmap.js` | Reads and writes Fritzing files |
| `src/ui.js` | The editor |
| `app/` | The desktop app |

</details>

Found a bug, or want a part added? [Open an issue](../../issues). Pull requests are welcome.

## Licence and credits

The code is [MIT](LICENSE).

Many part drawings are adapted from the [Fritzing parts library](https://github.com/fritzing/fritzing-parts) and stay under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). That covers `icons/`, `src/icons.js`, `src/art.js`, `src/fzmap.js`, the drawing code in `src/parts.js` and the pictures in `docs/`. They were split up, recoloured and animated. If you share them, credit Fritzing and keep the same licence.

TrayTable is not affiliated with or endorsed by Autodesk, Arduino or Fritzing. Tinkercad is a trademark of Autodesk, and Arduino is a trademark of Arduino SA.
