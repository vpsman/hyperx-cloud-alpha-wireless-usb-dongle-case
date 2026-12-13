# Design a replacement case for the HyperX Cloud Alpha Wireless USB dongle

Create a slim, screwless enclosure for the **USB-A wireless receiver** that came with my HyperX Cloud Alpha Wireless headset. I opened the original plastic shell and need a replacement I can print on a Bambu Lab A1 mini. Deliver a working design in one pass using the dimensions below. I will check the fit with a physical print, so proceed without requesting photographs, measurements or a paper template.

## Design priorities

The board fits the printed three-pin base. The problem with the first lid was that it could slide **towards the USB port and back towards the antenna** even after the clips engaged. Keep the base compatible with that print. Eliminate free travel along the length of the dongle while preserving the side clearance needed to snap the lid into place. The case should feel solid when I grip it to unplug the receiver.

Keep the enclosure small enough to leave neighbouring USB ports accessible. Leave the mating length of the plug exposed. Use thin walls, local reinforcement and plain opaque PETG. Keep the printed antenna clear of unnecessary plastic, metal and conductive fillers. Leave the exterior plain, without a USB orientation arrow.

## Identify and orient the board

The PCB is marked `2307` and `EP09 94V-D`. The meandering copper trace at the end opposite the plug is the antenna. The gold dome on the reverse is the pairing switch. The white adhesive putty beside it was only there to mask a bright status LED. I will remove the putty before assembly. Cover the LED with the opaque shell and leave out any light window.

Use millimetres. View the switch side face up with the USB plug pointing left. Set the XY origin at the midpoint of the PCB edge beside the plug. Positive X runs towards the antenna and positive Y towards the upper edge in this view. Z runs from the outside of the base towards the lid.

Use these adjustable design values estimated from one receiver. The pin diameters describe the printed pins.

| Feature | Nominal dimensions or position |
| --- | --- |
| PCB length × width × thickness | 27.25 × 15.00 × 0.85 |
| Component allowance above and below the PCB | 1.90 above, 1.85 below |
| USB-A plug and centred opening, width × height | 12.00 × 4.50 plug, 12.64 × 5.00 opening |
| Locating pin nearest the plug | (7.25, −6.10), Ø1.00 |
| Centreline locating pin | (22.50, 0), Ø1.14 |
| Small antenna-side locating pin | (21.15, 6.05), Ø0.78 |
| Pairing switch centre | (17.35, 0) |
| Assembled case excluding the plug | 29.83 × 18.04 × 6.30 |

## Base and board retention

Use all three PCB holes. The small hole near the antenna is partly obscured by marker ink and sits diagonally opposite the hole nearest the plug. Give the pins tapered tips, shorten the small antenna-side pin so it engages last and relieve the front pin along the line towards the centreline pin to accommodate spacing tolerances.

Use a 0.50 mm floor, 1.22 mm side walls and 0.30 mm clearance around the PCB outline. Set the underside of the PCB at Z = 2.575 and the lid seam at Z = 5.50. Support the board along both edges at X = 6.25 and 18.45. Align the lid pads with these supports and allow 0.07 mm of nominal preload to prevent rattle. Keep pressure off the chips, solder joints, USB mounting tabs and antenna trace.

## Lid, catches and pairing button

- **Stiffness.** Increase the main lid face from 0.50 to 0.80 mm. This adds three 0.10 mm layers on the outside while preserving the internal clearances and mating plane.
- **Retention.** Place two snap catches on each long side, centred at X = 9.90 and 14.80. Use 3.84 mm catches in 4.12 mm pockets with 0.20 mm engagement. Taper the entry faces so the case can be assembled by hand without screws or glue.
- **Lengthwise fit.** Seat two flat lid stops against the inside of the front wall, one on each side of the USB opening. Centre a tapered pad against the rear wall. Use a 27.97 mm span between contact faces in the 27.85 mm cavity. The intended 0.12 mm deflection of the rear wall should keep both front stops seated without loading the PCB. Target zero nominal free travel in either direction along X.
- **Pairing.** Provide a flush button that can be pressed with a fingertip. Cut a 0.57 mm wide U-shaped slot with rounded ends around a 0.50 mm flexible tongue. Anchor it towards the antenna and add a 0.20 mm reinforcing rib. Centre an internal post above the gold dome. With the button released, leave the post tip 1.04 mm above the PCB surface, giving an estimated 0.17 mm gap over the dome. The button must spring back and release the switch.

## Print project and verification

Deliver **one native, editable Bambu Studio 3MF** containing exactly two independently selectable objects on one plate, the three-pin base and the tighter button lid. Arrange both at 100% scale with their exterior faces on the bed. Embed the printer, filament and process settings so opening the file as a project retains the presets.

| Setting | Value |
| --- | --- |
| Printer and nozzle | Bambu Lab A1 mini, 0.4 mm |
| Filament and bed | Generic PETG, textured PEI |
| Layer height | 0.20 mm first layer, then 0.10 mm |
| Walls and solid layers | Arachne, 3 wall loops, 4 top and 4 bottom layers |
| Infill | 15% gyroid |
| Seam and elephant foot compensation | Aligned, 0.10 mm compensation |
| First layer and first-layer infill | 25 mm/s |
| Outer walls, inner walls and top surfaces | 35, 60 and 40 mm/s respectively |
| Small perimeters | 20 mm/s with a 6 mm threshold |
| Supports, brim, raft and ironing | Off |

Supply the editable parametric source, rebuild instructions, a preview and a short assembly guide. Check that each part is a single watertight solid. Verify that only the intended pads make interference contact, that both front stops engage and that moving the seated lid 0.01 mm in either direction along X encounters a stop. Reopen and slice the project in Bambu Studio. Inspect the toolpaths for all three pins, four catches, the rear pad and an open button slot. Report which checks were completed and leave physical fit, button feel and radio range for the print test.
