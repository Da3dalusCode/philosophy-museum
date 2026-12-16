# Museum people

These 25 clothed adult models are derivatives of [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (© 2020 Microsoft, [MIT](https://github.com/microsoft/Microsoft-Rocketbox/blob/0943055db6ec570bcef9f2c8b41c9e5467c808f9/LICENSE.md)). The intermediate GLBs come from [rocketbox-threejs v0.1.3](https://github.com/ch-bas/rocketbox-threejs/releases/tag/v0.1.3) (© 2026 bassem chagra, [MIT](https://github.com/ch-bas/rocketbox-threejs/blob/v0.1.3/LICENSE)). Each model contains the Microsoft notice and license in glTF asset.copyright. See [the conversion license](./conversion-license.txt) and the separate [motion](../motion/README.md) and [audio](../audio/README.md) sources.

The [mid archive](https://github.com/ch-bas/rocketbox-threejs/releases/download/v0.1.3/rocketbox-threejs-mid.zip) used for this pilot has SHA-256 `6b212909b4dc295462f95c3d6dd925f50e13116224373fec84e5a43d35b8ada7`. Input filenames share the local stems with a .mid.glb suffix. No external requests are needed during a visit.

## Selection and conversion

A common adult Biped rig handles detailed hand poses, articulated walking and facial motion. Sharing a native skeleton with the animation takes avoids fitting a new skeleton for each wardrobe. The pilot favors ordinary contemporary clothing, distinct silhouettes and quiet colors. These are game characters. Close views expose simplified hair and skin.

The preprocessing recipe in the local philosophy-museum-people skill uses glTF Transform 4.5.1, sharp 0.35.6 and meshoptimizer 1.3.0. Copy scripts/pack.mjs into a separate scratch directory, install the packages there, place the .mid.glb inputs and the upstream Microsoft license named LICENSE-ROCKETBOX.md there, then run the recipe in that directory. Review packed/ before bringing files into the Museum.

- Preserve mesh, skeleton and UVs. Discard normal and metallic/roughness maps unused by the figure shader.
- Resize base color to square WebP at quality 90, alpha quality 96. The receptionist's face/body/transparent layers use 640/448/384 pixels. Ordinary visitors and the bookseller use 288/320/160. The runtime makes distant copies at 64/52/32. The docent has a separate glasses layer as detailed below. Check museumPeopleBudget.ts before increasing any allocation.
- Combine the matching left and right blink and smile deltas and retain the jaw-open delta. Store these in _BLINK, _SMILE and _JAW vertex attributes. Remove the original target arrays and orphan data, then quantize and encode with EXT_meshopt_compression.
- Use the stable cast table in src/data/museum/museumVisitorRoutes.ts for model, scale, sole correction and optional garment dye. The GLB filename selects the motion rig. The two counter roles use Business_Female_01 and Female_Adult_09 at unit scale. The seated roles have their own clips.
- For the expanded cast, include Business_Male_04, Female_Adult_04/05/07/09/17 and Male_Adult_08/13/14/16/18 in the recipe's input list. Only Business_Female_01 receives the large maps. On repeat appearances, the shader tints the outerwear using spine and arm weights from the same rig.
- Run `node scripts/validateMuseumPeople.mjs` and `node scripts/validateMuseumVisitorRoutes.mjs` from the repository root. Review the complete approach, turn, stop, blink, near and far appearance in the Museum. The tests cannot evaluate likeness or social timing.

## The tour guide and the party

For the guide, add `Business_Female_02.mid.glb` from the same verified archive to the packer. Size the `_glasses` material first at 80 pixels, then use 336 for the head, 256 for the body and 160 for the remaining transparent layer. Distant maps use 64/48/32 plus 16 for glasses. This keeps all four layers within the standard three-map visitor allocation. The original geometry, glasses and facial offsets remain in the GLB.

The guide wears a folded silk scarf and an enamel lapel pin. Both are local geometry in `museumDocentBadge.ts`, attached to `Bip01_Spine2` in one untextured draw. The jacket dye, blouse mask, small corrections to the fringe UVs and cutoff for the glasses are specific to this model in `museumPersonModel.ts`. If replacing or repacking her mesh, inspect the parting, shirt collar and frames from both sides. The stepped border follows the diagonal fold around the knot.

`museumPeopleBudget.ts` reserves close-up slots for the tour. On short tours two visitors share the second slot in most galleries. In Gallery 21 all three share a single slot. From reception to Gallery 04, Jon and Kit use 160/144/88 maps and the other four guests use 120/104/64. All six fit within one regular visitor's maps, leaving the guide her full resolution. The renderer releases the previous close maps before uploading another set. `node scripts/validateMuseumEscortCast.mjs` reads the embedded WebP dimensions and counts every mip level. It also checks for duplicate cast members in neighboring rooms and exercises the packed bodies over the real tour paths.
