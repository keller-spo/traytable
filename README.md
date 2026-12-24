# TrayTable

**An offline alternative to Tinkercad Circuits.** Build Arduino circuits on a breadboard, write the code and run it with no internet. The whole app is one HTML file.

![A shift register circuit running in TrayTable](docs/screenshot.png)

## Get it

1. Download [`TrayTable.html`](TrayTable.html) (use the download button at the top right of the file view).
2. Open it in Chrome, Edge, Firefox or Safari. On Android, open it with Chrome.
3. Press **Run**.

There is nothing to install and no account. Circuits autosave in the browser, and **Save** gives you a file you can keep or share.

## What it does

- **Boards:** Uno, Nano, Mega 2560, Leonardo and Micro, a bare ATtiny85 that runs on batteries, plus mini, half and full-size breadboards.
- **Parts:** 81 more, including almost everything in the common "Most Complete" Uno starter kits: 1602 LCD, keypad, joystick, rotary encoder, servo, stepper, relay, 7-segment displays, LED matrix, RFID, clock module, gyro, DHT11, ultrasonic, motion and IR remote. Also AA packs, a solar panel and fuses that really blow.
- **Chips:** 74HC595, L293D, 555, op-amp, comparator, optocoupler, logic gates, flip-flops and counters.
- **Instruments:** multimeter, oscilloscope, function generator and bench supply.
- **Code editor:** readable error messages, pause points, stepping, a serial monitor and a graph.
- **Real circuit maths:** currents and voltages are solved, so a missing resistor burns out the LED and a floating pin reads random values.
- **Tidy wiring:** click two pins and the wire takes the shortest clean path, with up to five route shapes to pick from. Printed labels stay readable where a wire crosses them.
- **Smart wire colours:** wires to the same part share a colour, so an LCD's signal wires all come out orange. Power stays red and ground black unless you turn that off. Pick any of 24 named colours, or your own, for one wire or a whole group.
- **Your look:** 8 themes and 8 canvas backgrounds, from plain to graph paper, blueprint and cutting mat.

There are 25 examples to start from.

## Libraries

Servo, LiquidCrystal, LiquidCrystal_I2C, Keypad, Stepper, DHT, Adafruit_NeoPixel, IRremote, LedControl, MFRC522, RTClib, SPI, Wire and EEPROM. Each one is reimplemented for the simulator and covers the commonly used functions, not every function.

## How code runs

Sketches are translated to JavaScript with the sizes used on 8-bit boards, so `int` is 16-bit and `60 * 1000` overflows just as it does on a real Uno.

Not supported yet:

- Classes, pointers, templates and references to simple variables
- Direct register access such as `PORTB`
- More than one programmable board in a circuit
- Block coding, a schematic view and 32-bit boards such as ESP32

Always check a circuit on real hardware before relying on it.

## Working with wires

| Do this | To |
| --- | --- |
| Click a pin, then another | Add a wire |
| Drag a wire | Slide it. Its ends stay plugged in |
| Click a wire | Add a point you can drag |
| Drag a point | Bend it. It snaps straight when it lines up |
| Drag an end | Plug it in somewhere else |
| Tab | Try the next route shape |

## Shortcuts

| Key | Action |
| --- | --- |
| Ctrl+Enter | Run or stop |
| Ctrl+Z, Ctrl+Y | Undo, redo |
| R | Rotate |
| Ctrl+C, Ctrl+V | Copy, paste |
| Ctrl+D | Duplicate |
| Delete | Delete |
| F | Fit to screen |
| 1 to 9, 0 | Colour of the selected wire |
| F8, F10 | Continue, step (when paused) |

## Develop

Needs only Node.js.

```
npm test        # compiler, circuit and library tests
npm run build   # rebuilds TrayTable.html and index.html
```

| File | Purpose |
| --- | --- |
| `src/lang.js` | Sketch compiler |
| `src/sim.js` | Circuit solver and runtime |
| `src/parts.js` | Parts: pins and electrical behaviour, boards and chips |
| `src/art.js` | What each part looks like and how it moves |
| `src/icons.js` | Drawings built from `icons/` by `node tools/icons.js` |
| `src/route.js`, `src/wires.js` | Wire paths, colours and grouping |
| `src/ui.js` | Editor, wiring and run loop |

## Licence

The code is MIT.

Many part drawings are adapted from the [Fritzing parts library](https://github.com/fritzing/fritzing-parts) and stay under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). That covers `icons/`, `src/icons.js`, `src/art.js` and the drawing code in `src/parts.js`. They were split up, recoloured and animated. If you share them, credit Fritzing and keep the same licence.

TrayTable is an independent project. It is not affiliated with or endorsed by Autodesk or Arduino. Tinkercad is a trademark of Autodesk, and Arduino is a trademark of Arduino SA.
