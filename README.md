# HyperX Cloud Alpha Wireless USB dongle case

A slim, screwless replacement shell for the HyperX Cloud Alpha Wireless USB-A dongle. The case measures **29.83 × 18.04 × 6.30 mm** excluding the plug. The pairing button flexes when pressed and the shell covers the status LED.

**[Download the Bambu Studio project](./Alpha-Slim-V2.4-A1-mini.3mf?raw=true)** · [One-shot design prompt](PROMPT.md) · [Editable geometry](src/model.mjs)

<img src="plate.png" width="320" alt="Inside faces of the tighter button lid above the three-pin tray, arranged for printing">

## What's on the plate

- **V2.2 tray** with three locating pins that fit the PCB holes.
- **V2.4 lid** with four snap catches, a 0.80 mm outer face and a thinner flexible button. Two stops beside the USB plug and a tapered pad at the antenna end take up lengthwise slack. The pad is designed to deflect the rear wall by 0.12 mm.

The tray was used in a working print. The tighter lid has passed geometry checks and slicing. Its physical fit, button travel and effect on wireless range still need testing. Dimensions were estimated from photos of one receiver. Check the hole layout if yours differs.

## Print

Open the 3MF **as a project** in Bambu Studio. Keep both pieces flat at 100% scale with their internal features facing up. If you already have the V2.2 tray, you can disable it and print just the lid.

| Setting | Saved value |
| --- | --- |
| Printer | Bambu Lab A1 mini, 0.4 mm nozzle |
| Material and plate | Generic PETG, textured PEI |
| Layers | 0.20 mm first layer, then 0.10 mm |
| Walls | Arachne, 3 loops |
| Supports, brim and raft | Off |

Use plain opaque PETG to shade the LED. Avoid conductive, metal-filled or carbon-filled filament near the antenna. Check that the selected spool and plate match your printer. Bambu Studio estimated **25 minutes and 1.54 g** for both pieces.

## Assemble

1. Unplug the receiver and remove any putty covering the LED.
2. Place the board in the tray with the gold pairing switch facing up. Guide the USB plug through the opening and align all three holes with the pins. Stop if the board rocks or needs force to seat.
3. Align the button post over the switch. Press along the sides until the four catches engage. Check that the seam closes, the lid stays put and the button clicks and releases before plugging in.

## Build from source

Use Node.js 24 and npm. Run these commands from the repository root.

```sh
npm ci
npm test
```

The test builds both parts, checks component clearances and compares the rebuilt solids, placement and settings with the included 3MF. Vertex rounding can differ between exporters. The fit checks model contact geometry only.

To customise the case, edit the dimensions in [src/model.mjs](src/model.mjs) and run `npm run build`. The output goes to `dist/Alpha-Slim-V2.4-A1-mini.3mf`. The reference file stays unchanged. The regression test expects the stock dimensions.

[Project export](src/project.mjs) combines the generated meshes with the [Bambu project template](src/bambu-template.json) and [A1 mini profile](src/a1-mini.json). No earlier case files are needed.

Independent replacement design for the HyperX Cloud Alpha Wireless USB dongle.

## Licence

The original case design, printable model, source code and documentation are available under the [MIT License](LICENSE).
