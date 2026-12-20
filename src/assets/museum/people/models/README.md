# Museum people

These 25 clothed adult models are derivatives of [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (© 2020 Microsoft, [MIT](https://github.com/microsoft/Microsoft-Rocketbox/blob/0943055db6ec570bcef9f2c8b41c9e5467c808f9/LICENSE.md)). The intermediate GLBs come from [rocketbox-threejs v0.1.3](https://github.com/ch-bas/rocketbox-threejs/releases/tag/v0.1.3) (© 2026 bassem chagra, [MIT](https://github.com/ch-bas/rocketbox-threejs/blob/v0.1.3/LICENSE)). Each model contains the Microsoft notice and license in glTF asset.copyright. See [the conversion license](./conversion-license.txt) and the separate [motion](../motion/README.md) and [audio](../audio/README.md) sources.

The [mid archive](https://github.com/ch-bas/rocketbox-threejs/releases/download/v0.1.3/rocketbox-threejs-mid.zip) used for this pilot has SHA-256 `6b212909b4dc295462f95c3d6dd925f50e13116224373fec84e5a43d35b8ada7`. Input filenames share the local stems with a .mid.glb suffix. No external requests are needed during a visit.

## Selection and conversion

A common adult Biped rig handles detailed hand poses, articulated walking and facial motion. Sharing a native skeleton with the animation takes avoids fitting a new skeleton for each wardrobe. The pilot favors ordinary contemporary clothing, distinct silhouettes and quiet colors. These are game characters. Close views expose simplified hair and skin.

The models were packed using glTF Transform 4.5.1, sharp 0.35.6 and meshoptimizer 1.3.0 with the .mid.glb inputs and LICENSE-ROCKETBOX.md. The application loads the packed models directly.

- Preserve mesh, skeleton and UVs. Discard normal and metallic/roughness maps unused by the figure shader.
- Resize base color to square WebP at quality 90, alpha quality 96. The receptionist's face/body/transparent layers use 640/448/384 pixels. Ordinary visitors and the bookseller use 288/320/160. The runtime makes distant copies at 64/52/32. The docent has a separate glasses layer as detailed below. Check museumPeopleBudget.ts before increasing any allocation.
- Combine the matching left and right blink and smile deltas and retain the jaw-open delta. Store these in _BLINK, _SMILE and _JAW vertex attributes. Remove the original target arrays and orphan data, then quantize and encode with EXT_meshopt_compression.
- Use the stable cast table in src/data/museum/museumVisitorRoutes.ts for model, scale, sole correction and optional garment dye. The GLB filename selects the motion rig. The two counter roles use Business_Female_01 and Female_Adult_09 at unit scale. The seated roles have their own clips.
- For the expanded cast, include Business_Male_04, Female_Adult_04/05/07/09/17 and Male_Adult_08/13/14/16/18 in the recipe's input list. Only Business_Female_01 receives the large maps.
- Run `node scripts/validateMuseumPeople.mjs` and `node scripts/validateMuseumVisitorRoutes.mjs` from the repository root. Review the complete approach, turn, stop, blink, near and far appearance in the Museum. The tests cannot evaluate likeness or social timing.

## Visitor outfits

Two local derivatives replace the stock outfits from the original pack. Preserve them when repacking. Both retain the Microsoft license and use the same motion rigs and map budgets.

- Male_Adult_18 uses his original face texture and facial landmarks fitted to the complete short-haired head from Male_Adult_12. The knit sweater and slacks use Male_Adult_02 geometry, with adjusted hands, neckline and colors.
- Business_Male_04 keeps his original head and expressions. His casual shirt and trousers use Male_Adult_14 geometry with a new rust check, denim and brown shoe finish.

For repeats, `museumGarments.ts` selects complete fabric panels from the body UV layout. Each pair marks the centre of a panel's bounding box on a 320-pixel atlas, folded horizontally so one mark covers mirrored sleeves. Unknown panels retain their original colors. After changing a body or its UVs, review the panel list, run the people validator and compare bare skin, cuffs, belts and hems from both sides. The counter staff and guide have dedicated models.

## The tour guide and the party

For the guide, add `Business_Female_02.mid.glb` from the same verified archive to the packer. Size the `_glasses` material first at 80 pixels, then use 336 for the head, 256 for the body and 160 for the remaining transparent layer. Distant maps use 64/48/32 plus 16 for glasses. This keeps all four layers within the standard three-map visitor allocation. The original geometry, glasses and facial offsets remain in the GLB.

The tour uses the skeleton in this pack to play the recorded motion. Its surfaces are hidden. The visible guide comes from `src/assets/museum/guide/guide.glb`, loaded once for the docent role. The enamel pin in `museumDocentBadge.ts` attaches to the visible jacket's upper spine. After a model change check the pin, neckline, facial expressions and gesture targets at reception and during the first walk.

`museumPeopleBudget.ts` reserves close-up slots for the group. Both current tours use Anna, two speaking guests and six additional listeners. The speaker maps use 160/144/88 pixels and listener maps use 120/104/64. Anna’s separate textures stay at full resolution outside the visitor map count. `node scripts/validateMuseumEscortCast.mjs` checks the driver and cast. Inspect the visible guide and pin in the running scene.
