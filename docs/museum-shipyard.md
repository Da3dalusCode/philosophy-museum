# The ship of Theseus

December 14, 2026 in Chicago · Grand Entrance

There is a small blue ship on the wall beside the auditorium. Try a single repair first. Watch the old piece all the way to the edge of the model. Decide what you would write in a harbour register if this ship tried to come home.

## A visit

Open **Working exhibits → The ship of Theseus**, or follow the reception wall round to the auditorium. Hold **Z** on desktop to inspect the cut edges. Release it to see both yards. Press **X** for one part, or **2** to finish the repairs. Press **2** while the yard is busy to stop at the end of a repair.

The shipyard waits twice. Use the numbers on screen to answer the first question and then to place the nameplate. You can change the second answer as often as you like. **X** starts again once you have chosen. On a phone, tap the choices. **E**, the book icon or **Interact** opens the log. Walking away suspends an unfinished repair. Returning to the model during the same museum session lets it finish.

Save the second entry in the log until after your first decision. For another encounter with the problem, choose **Audio plays → Two violins** at the auditorium. Imagine writing one catalogue entry for two instruments.

## Where the questions come from

[Plutarch, Life of Theseus 23.1](https://lexundria.com/plut_thes/23/prr) describes an Athenian practice of replacing damaged timbers and the dispute over whether the ship persisted. [Thomas Hobbes, On Body XI.7](https://www.gutenberg.org/files/73877/73877-h/73877-h.htm) imagines the discarded parts being reassembled. The two harbours, twelve pieces, one nameplate and questions addressed to the visitor are modern interpretive choices. The model makes a visitor choose who gets the name. That decision can come apart from a claim about numerical identity. Ask whether a change of registration by itself would change which object survived.

## Making the cabinet

The [harbour](../src/data/museum/theseusHarbour.svg) is drawn for this wall. A [single moving mesh](../src/components/MuseumGallery/museumTheseusRelief.ts) holds both sets of twelve curved parts. The blue parts that leave the daylight yard are the ones that come back. The flag, eye, planking and folds of the sail belong to the model. The nameplate is a separate object. The frame and moving parts stay within the clearance of the existing plaster wall.

[The clock](../src/components/MuseumGallery/museumShipClock.ts) advances while the case is in use. The two decisions have no timeout. Reduced motion completes each requested operation immediately. The [six responses and log](../src/data/museum/museumShipyard.ts) live locally. The visit sends no choices to a server and writes no new persistent record.

Run `node scripts/validateMuseumShipyard.mjs` from the project root. It samples 5,114 vertices at 601 instants, checks both sets of parts at rest, tests the standing points and auditorium boundary, pauses a refit and exercises all six outcomes in both motion modes. Check the ship at a distance and close up. Try the nameplate left, right and withheld, then read the corresponding log. Verify by tapping in portrait and landscape. When vertical space is scarce, the log is available through **Interact**.
