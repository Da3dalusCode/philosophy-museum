# Museum people

These 24 clothed adult models are derivatives of [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (© 2020 Microsoft, [MIT](https://github.com/microsoft/Microsoft-Rocketbox/blob/0943055db6ec570bcef9f2c8b41c9e5467c808f9/LICENSE.md)). The intermediate GLBs come from [rocketbox-threejs v0.1.3](https://github.com/ch-bas/rocketbox-threejs/releases/tag/v0.1.3) (© 2026 bassem chagra, [MIT](https://github.com/ch-bas/rocketbox-threejs/blob/v0.1.3/LICENSE)). Each model contains the Microsoft notice and license in glTF asset.copyright. See [the conversion license](./conversion-license.txt) and the separate [motion](../motion/README.md) and [audio](../audio/README.md) sources.

The [mid archive](https://github.com/ch-bas/rocketbox-threejs/releases/download/v0.1.3/rocketbox-threejs-mid.zip) used for this pilot has SHA-256 `6b212909b4dc295462f95c3d6dd925f50e13116224373fec84e5a43d35b8ada7`. Input filenames share the local stems with a .mid.glb suffix. No external requests are needed during a visit.

## Selection and conversion

A common adult Biped rig handles detailed hand poses, articulated walking and facial motion. Sharing a native skeleton with the animation takes avoids fitting a new skeleton for each wardrobe. The pilot favors ordinary contemporary clothing, distinct silhouettes and quiet colors. These are game characters. Close views expose simplified hair and skin.

The preprocessing recipe in the local philosophy-museum-people skill uses glTF Transform 4.5.1, sharp 0.35.6 and meshoptimizer 1.3.0. Copy scripts/pack.mjs into a separate scratch directory, install the packages there, place the .mid.glb inputs and the upstream Microsoft license named LICENSE-ROCKETBOX.md there, then run the recipe in that directory. Review packed/ before bringing files into the Museum.

- Preserve mesh, skeleton and UVs. Discard normal and metallic/roughness maps unused by the figure shader.
- Resize base color to square WebP at quality 90, alpha quality 96. The receptionist's face/body/transparent layers use 640/448/384 pixels. All other models use 288/320/160, including the docent and bookseller. The runtime makes distant copies at 64/52/32. Check museumPeopleBudget.ts before increasing any allocation.
- Combine the matching left and right blink and smile deltas and retain the jaw-open delta. Store these in _BLINK, _SMILE and _JAW vertex attributes. Remove the original target arrays and orphan data, then quantize and encode with EXT_meshopt_compression.
- Use the stable cast table in src/data/museum/museumVisitorRoutes.ts for model, scale, sole correction and optional garment dye. The GLB filename selects the motion rig. The two counter roles use Business_Female_01 and Female_Adult_09 at unit scale. The seated roles have their own clips.
- For the expanded cast, include Business_Male_04, Female_Adult_04/05/07/09/17 and Male_Adult_08/13/14/16/18 in the recipe's input list. Only Business_Female_01 receives the large maps. On repeat appearances, the shader tints the outerwear using spine and arm weights from the same rig.
- Run `node scripts/validateMuseumPeople.mjs` and `node scripts/validateMuseumVisitorRoutes.mjs` from the repository root. Review the complete approach, turn, stop, blink, near and far appearance in the Museum. The tests cannot evaluate likeness or social timing.
