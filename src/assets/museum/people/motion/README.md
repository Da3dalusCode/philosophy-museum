# Museum character animation

The source rigs and motions are [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox/tree/0943055db6ec570bcef9f2c8b41c9e5467c808f9/Assets/Animations), copyright 2020 Microsoft, [MIT](https://github.com/microsoft/Microsoft-Rocketbox/blob/0943055db6ec570bcef9f2c8b41c9e5467c808f9/LICENSE.md). The [rocketbox-threejs conversion](https://github.com/ch-bas/rocketbox-threejs/blob/v0.1.3/docs/phase3.md) by bassem chagra supplied the matched glTF rigs and animations. Each file includes the Microsoft and conversion project MIT notices in `asset.copyright`.

The [v0.1.3 motion archive](https://github.com/ch-bas/rocketbox-threejs/releases/download/v0.1.3/rocketbox-threejs-animations.zip) has SHA-256 `5d55aadd98c6e9eec288f8513334283c7e5680623bb18357aaa2f377cafebf0f`. The four local files contain only rig nodes and animation data. They require the Three.js meshopt decoder. Each clip records its original Rocketbox take in `extras.source`.

## Playback

Both rigs have `idle`, `idle_breathe`, `idle_look_around`, `walk`, `stroll`, `talk` and `listen`. The female rig also has `work_table`. All loop endpoints match. The conversion keeps 30 samples per second for locomotion, counter work, head, spine, arms, hands, eyes and jaw. It halves the sampling rate on slower channels and collapses constant tracks before compression.

Both rigs also have `turn_left_90` and `turn_right_90` for quarter turns. The original female takes shifted the figure sideways by up to 15.6 cm. The adapted clips reposition feet during each step and solve the knee and hip rotations to finish at the original center. For linear clip progress `u` from 0 to 1, add `turnRadians * u * u * (3 - 2 * u)` to the starting yaw. The left turn is positive about Y. The right turn is negative. Each take returns to the same local stance with both feet planted.

During walks, advance the clip by distance travelled divided by native speed and the figure's uniform scale. Local forward is +Z. The Museum files remove only the forward travel. They preserve the original weight shift, adjust toe roll at push-off and fit pelvis height to the pilot cast's shoe contact. Each gait's `extras.speed` is in metres per second, and `extras.heelStrikes` lists the estimated contacts in clip seconds.

| Take | Female speed | Female contacts | Male speed | Male contacts |
| --- | ---: | --- | ---: | --- |
| Walk | 1.213379 | 0.333, 0.933 | 1.011556 | 0.300, 0.900 |
| Stroll | 0.926339 | 0.433, 1.133 | 0.693152 | 0.300, 1.100 |

The 28.3-second `work_table` loop is fitted to `Business_Female_01` at original scale and checked separately on `Female_Adult_09` at the bookshop. Place each at floor level with the rear edge of the 1.16 m counter 0.415 m ahead. The original take reached below this counter. The Museum version reduces the lean, directs the gaze between the register and the hall, and uses a two-bone inverse kinematics solve on each arm to set the hands on the stone. Hand and finger poses are baked into the clip. Adjust the head and neck independently when greeting a visitor to keep the hands in contact.

## Guided tours

The people from the entrance keep their original rig and animation mixer. `museumEscortMotion.ts` binds additional takes when they first join a tour. Distance along each path drives a whole number of steps and the corresponding heel strikes. Curves and shortened steps can make a foot slip even when its height is correct. `museumEscortFootwork.ts` holds the planted forefoot near a world-space anchor, solves the knee and releases the correction as the shoe leaves the stone. It preserves the captured ankle orientation after easing the toe down for landing.

The docent looks toward the visitor, the group or the actual object in the room. Her shoulders and head turn through a bounded angle. Interpolating directly between two world points can swing a listener's gaze through their own head. `museumDocentGesture.ts` positions the near hand toward the subject and the right hand toward her lapel at the Sartre stop. The jaw uses the recording's sampled envelope. The original talk clip supplies body language. The muted tour retains the same timing and facial cues. Reduced motion uses still poses.

The two current tours add six listeners to the guide and two speaking guests. See `museumLongVisitPartyPaths.ts` and `museumLongVisitParty.ts`. The earlier *What did you see?* route adds four listeners to the usual trio. Their paths in `museumProcessionPaths.ts` use world metres. `museumProcession.ts` samples all seven walkers on the same distance clock. At the bronze Jon and Kit look across the case and later exchange places. The person speaking and their voice always travel together. A skip during the greeting or exchange lets each moving guest finish their approach and turn into their own departure lane. A direct visit to the final stop starts in the original order. Reduced motion keeps the party in place.

Run `node scripts/validateMuseumEscortCast.mjs` for the packed models on every tour. It checks shoe height, forefoot drift, head turns, gaze, hands, the badge, expression, separation from local readers and decoded map allocation. Run `node scripts/validateMuseumWitness.mjs` for world paths, walls, group spacing and handoffs. Also watch the sequence in the Museum to judge timing, scale and occlusion.

## Seated takes

The two seated takes come from the same archive. They load separately for the two entrance seats and use the same compression and loop handling as the standing takes.

- `seated-female.glb` contains `sit_chair_idle` for Female_Adult_05 on the orientation bench, with the seat at 0.46 m and a root lift of 16.5 mm.
- `seated-male.glb` adapts `sit_table_idle` to Male_Adult_14 in a 0.455 m chair on a 16 mm rug. The root lift is 8 mm. Both thighs rotate −0.021 radians about world X in the forward-facing source pose. A two-bone solve plants the wrists at ±0.206, −0.031, −0.095 in the book's coordinates. Finger poses and the downward neck adjustment are baked into the clip. The open book is centered at (0, 0.824, 0.382) in model space and pitched −0.64 radians about X. Its geometry is local to the figure.
