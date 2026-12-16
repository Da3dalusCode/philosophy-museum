# One bronze, two shadows

Gallery 04 · Classical South Asia · Contemporary museum experiment

From **Working exhibits**, choose **One bronze, two shadows**. You can also search for **one bronze**. The cabinet is on the return beside the Jambūdvīpa map.

1. Stay with the horse for a moment. Look at the metal in the middle. Where does the line of its back end?
2. **Switch lamps** with **X**, the button or the case itself. Check the metal again.
3. **Light both**. Look for the space under the horse’s belly and the two holes beside the vessel’s neck. What does each view leave out?
4. **Tilt the bronze**. Try to describe what stayed the same. **Reset lamps** returns to the first view.

**E** opens the existing Jainism exhibit. Leave time for the account of living beings, nonviolence, bondage and liberation. A theory of knowledge is one part of that story.

## What the comparison can carry

This is an original museum construction. The horse and vessel come from our staging of the shadows in [Plato’s Republic VII, 514a–517a](https://classics.mit.edu/Plato/republic.8.vii.html). The specific pair is the museum’s choice. Its reappearance in Gallery 04 invites comparison across rooms. It offers no evidence of historical transmission between Greek and Jain thinkers.

Later Jain authors ask what qualifies a claim about a complex object. For one point of comparison, see the discussion of many-sidedness, standpoints and qualified assertion in [Jaina Philosophy, §3.4](https://plato.stanford.edu/entries/jaina-philosophy/). On this cabinet, “a horse appears on the left under the amber lamp” can be tested. “A horse appears on the right under the green lamp” fails the same test. Both accurate descriptions still leave out the metal, its weight, the angle and much else. The visitor can change the conditions of observation without altering the identity of the object. The optics illustrate the need to state conditions. They cannot establish a system of metaphysics.

## How the metal works

The model uses the same two contours as the Cave, including the separate handles. Normalise each to 78 cm in height. At every horizontal cut, find the occupied intervals of the horse and the vessel. Pair each horse interval with each vessel interval. In these two coordinates each pair is a rectangle. Transform it back into space between the lamps and join the edges to the next cut, closing only exposed ends. This yields one faceted casting with real open spaces.

Each lamp represents a narrow bank of parallel rays. For a point at horizontal position `x` and depth `d` ahead of the glass, the two shadows fall at `x − 17d` and `x + 17d`, both at the original height. Both projections share the casting’s actual vertex positions and triangle indices. Tilting the casting changes both outlines through that same transformation. The model treats each bank as a collimated source and the shadows as hard edged. The glass, spill light and metallic finish use vertex shading, with no additional shadow pass or image download.

On the long tour, the horse appears first. The lamps switch at 8–11 seconds. The left shutter opens again at 19–22 seconds. From 22 seconds the visitor can take over, including during the invitation near 51 seconds. The tour clock drives the shutters, so replay and seeking return them to the correct pose. Reduced motion offers discrete views. In free exploration another press during a transition settles the current move.

## A third shadow

At the end of **What did you see?**, choose the postcard and **Turn over**. This is the visitor’s turn to make an impression from the same casting. Move the lamp between 0 and 100 and look closely at the two points of light that remain at the middle setting. **Download PNG** makes a print at the selected position. The print shows the upright casting even if you tilted the one on the wall.

[The profiles](../src/components/MuseumGallery/museumBronzeProfiles.ts) supply the same horizontal cuts to [the foundry](../src/components/MuseumGallery/museumBronzeCasting.ts) and [the print room](../src/components/MuseumGallery/museumThirdShadow.ts). Measure the two horizontal shadow coordinates from their respective centres and call them `h` and `v`. At setting `100t` the slope of a ray is `17(2t−1)`. After centring on the pin, a point projects to `(1−t)h + tv`. The two coefficients are nonnegative, so each occupied rectangle at one height projects from its low-low to its high-high corner. The printer joins these intervals between successive cuts. The resulting strips overlap and share the same winding, leaving gaps wherever light really passes through.

The dial is linear in slope. It is a schematic for a bank of parallel rays. The end views can be recognised directly. At an intermediate setting, ask which features justified the new name you supplied. No names for these other views are built into the print.

## Maintenance

The instrument follows the resident gallery. Assembly during a walking approach is divided into short pieces while two solid baffles still hide the case. Entering directly finishes any remaining work before the first visible frame. The shutters ask for frames only in motion. The casting, irises, projecting lamps and crank stay inside the existing wall clearance, with 91 mm left at the nearest point, beyond the 80 mm near plane.

Run `node scripts/validateMuseumBronze.mjs` when changing the Cave contours, optics, sightlines, interaction targeting or cabinet timing. Alongside the projection equations, the test sends 2,418 independent rays through the real solid and checks both masks against the original contours. It also checks 8,325 rays through the solid at nine postcard lamp positions, 1,200 rays through closed shutters, source coverage during a tilt, wall clearance, the two baffles, material disposal, eight screen shapes and the existing 30 exhibit destinations in the room.

## Local observations

The first version built the whole object at once. A fast walk from Gallery 02 through 03 to 04 showed this cost on the frame that admitted a new room. In a repeat on the same machine, the longest piece of the staged build took 4 ms in Chrome and 7 ms in Firefox. The whole cabinet uses ten meshes and 26,752 triangles. The object asks for no further frames once it is still. With the room empty, the frame counter stayed unchanged with both lamps on, with the bronze tilted and after turning away.

On that 1600 × 900 route with Shift held, the walk, return and second approach had a median frame interval of 18 ms in Chrome and 17.9 ms in Firefox. The 95th percentiles were 18.5 ms and 35.88 ms. Turns were measured separately. Occasional long pauses after standing still also appeared in control builds with the cabinet removed. Include a pause and a turn in future tests. Straight walks alone can miss them.

Local evidence is under `artifacts/dec15-bronze/`. The `chrome-print` set covers the guided conversation through the tilt and replay. The `chrome-observe` run covers the free cursor, map, interruptions and return. The `*-ab*` runs compare the installation present and absent. The `*-warm1` runs time the staged assembly. Profiles, matched images and measurements are local and can be absent from a fresh checkout.
