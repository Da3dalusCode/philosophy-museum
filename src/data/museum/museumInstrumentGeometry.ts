import type {MuseumCollider, MuseumPose} from './museumWorldTypes';
import {MUSEUM_TREE_VISIT, treeArrival} from './museumTreeGeometry';

// Relative to the frame of the associated wall exhibit, in metres.
export const dreamRelief = {x: 2.45, y: 1.7, z: -.955};
export const berkeleyCase = {x: -3.98, y: 2.03, z: -.929};
export const musicBoxX = 3.55;
export const musicBoxZ = -.438;
export const humeTable = {z: 1.75, width: 3.9, depth: 1.95};
export const MUSEUM_HUME_VISIT = {
  hallId: 'empiricism-science-political-order', id: 'hume-causation-billiard-table',
  pose: {x: -6.04, z: 15.43, yaw: -.15, pitch: -.225},
} as const;
export const MUSEUM_BERKELEY_VISIT = {
  hallId: 'empiricism-science-political-order', id: 'berkeley-vision-learned-distance',
  pose: {x: -8.94, z: -5.93, yaw: .18, pitch: .113},
} as const;
export const MUSEUM_HUSSERL_VISIT = {
  hallId: 'phenomenology-existence-embodiment', id: 'husserl-time-consciousness',
  pose: {x: 9.42, z: -24.6, yaw: .10, pitch: .05},
} as const;

// The north return beside the Jambūdvīpa map. The casing stays within
// the existing wall clearance, including the two projecting lamp housings.
export const bronzeCase = {x:-9.69, y:1.87, z:-16.618};
// The openings at z=±5.6 are too narrow to see this far west through
// both. Leave a margin beyond each solid wall, including the rear one.
export const bronzeSightline = {rear:-17.1, front:5.95};
export const MUSEUM_BRONZE_VISIT = {
  hallId:'classical-south-asian-worlds', id:'jainism',
  title:'One bronze, two shadows',
  invitation:'Switch the lamps in a modern experiment beside the Jainism exhibit. Can one description tell the whole story?',
  pose:{x:-9.19, z:-13.22, yaw:.148, pitch:.05},
} as const;

// Same partition as the MODIS photograph. The mount is in hall coordinates
// so that a portrait arrival and a walk up to either end use the same target.
export const ridgeCase = {x:9.66, y:2.16, z:5.405};
export const MUSEUM_NYAYA_VISIT = {
  hallId:'classical-south-asian-worlds', id:'nyaya-smoke-fire-inference',
  title:'Nyāya · Over the ridge',
  invitation:'Two plumes rise behind a hill. Lower either side of the ridge to find out where they come from.',
  pose:{x:ridgeCase.x, z:2.16, yaw:Math.PI, pitch:.117},
} as const;

export function facingRidgeCase(pose: MuseumPose) {
  const dz = ridgeCase.z - pose.z, dx = pose.x - ridgeCase.x;
  if (dz < .3 || dz > 7.48 || Math.abs(dx)>3.85 || Math.abs(pose.pitch)>.9) return false;
  return Math.cos(pose.yaw)<-.43 && Math.abs(dx + dz*Math.tan(pose.yaw))<1.75;
}

export function facingBronzeCase(pose: MuseumPose) {
  const dx = pose.x-bronzeCase.x, dz = pose.z-bronzeCase.z;
  if (dz < .3 || dz > 7.75 || Math.abs(dx) > 3.7 || Math.abs(pose.pitch) > .82) return false;
  return Math.cos(pose.yaw) > .25 && Math.abs(dx - dz*Math.tan(pose.yaw)) < 1.86;
}

// The carom table and its wall case form one installation. The 25 cm
// separation behind the table is too narrow to enter. Keep the original
// rear edge and ownership so the sightline to Chardin still ends here.
export function withBilliardTable(collider: MuseumCollider): MuseumCollider {
  if (collider.id !== 'supplemental:' + MUSEUM_HUME_VISIT.id) return collider;
  const back = -collider.size.depth/2;
  const front = humeTable.z + humeTable.depth/2;
  return {
    ...collider,
    center: {...collider.center, z: collider.center.z + (front + back)/2},
    size: {width: Math.max(collider.size.width, humeTable.width), depth: front - back},
  };
}

// Both west bays face -Z. A shallow mounting on the partition beside
// each existing artwork leaves the floor and the sightlines open.
export const MUSEUM_CAMUS_VISIT = {
  hallId: 'phenomenology-existence-embodiment', id: 'camus-absurd-revolt',
  pose: {x: -9.3, z: 13.5, yaw: Math.PI, pitch: .045},
} as const;
export const camusRelief = {x: 3.75, y: 1.85, z: -.44};
export const sisyphusTitle = 'Sisyphus on the Way Down';
export const workingExhibitCredit = 'An original working exhibit for the Philosophy Museum';
export const MUSEUM_RAWLS_VISIT = {
  hallId: 'justice-democratic-reason', id: 'rawls-original-position',
  pose: {x: -9.3, z: 6.34, yaw: Math.PI, pitch: .053},
} as const;
export const rawlsRelief = {x: 3.75, y: 1.85, z: -.44};

// Keep both ends of each journey in frame on portrait displays. Move
// straight back within the same bay and keep sight of the moving object.
export const camusViewingDepth = 5.35;
export const rawlsViewingDepth = 4.75;
export function museumInstrumentPose(id: string, pose: MuseumPose, aspect: number): MuseumPose {
  if (id===MUSEUM_TREE_VISIT.id) return treeArrival(pose,aspect);
  const portrait = Math.max(0, Math.min(1, (1.1-aspect)/.33));
  if (aspect > 0 && id === MUSEUM_NYAYA_VISIT.id && !pose.arrival) {
    const distance = Math.min(7.39, .28 + 2.91/aspect);
    if (distance > ridgeCase.z - pose.z) {
      return {...pose,z:ridgeCase.z-distance,pitch:Math.atan2(.4,distance)-.127*portrait};
    }
  }
  if (aspect > 0 && id === MUSEUM_BRONZE_VISIT.id && !pose.arrival) {
    const distance = Math.min(7.65, .32 + 3.02/aspect);
    if (distance > pose.z-bronzeCase.z) {
      return {...pose,x:bronzeCase.x+.35,z:bronzeCase.z+distance,
        yaw:Math.atan2(.35,distance),pitch:Math.atan2(.17,distance)-.085*portrait};
    }
  }
  if (aspect > 0 && id === MUSEUM_HUME_VISIT.id) {
    // Fit the projecting shades and both front corners of the frame.
    // Leave Chardin's label below the top controls on a phone.
    const distance = Math.min(8.65, .88 + 3.1/aspect);
    if (distance > 3.23) return {...pose,x: -5.55, z: 10.45+humeTable.z+distance,
      yaw: 0, pitch: Math.atan2(-.86,distance)-.047*portrait};
  }
  if (aspect > 0 && id === MUSEUM_HUSSERL_VISIT.id) {
    const distance = Math.min(5.3, Math.max(3.2+1.41*portrait,2.2/aspect));
    if (distance > 3.2) return {...pose, x: 9.1, z: -27.818+distance, yaw: 0, pitch: .045-.105*portrait};
  }
  if (aspect > 0 && id === MUSEUM_BERKELEY_VISIT.id) {
    const distance = Math.min(6.62, .2 + 2.72/aspect);
    if (distance > 3.1) return {...pose, x: -9.53, z: -9.02+distance,
      yaw: 0, pitch: Math.atan2(.41,distance)-.116*portrait};
  }
  if (aspect > 0 && id === MUSEUM_CAMUS_VISIT.id) {
    const distance = Math.min(camusViewingDepth, 2.42/aspect);
    if (distance > 3.12) return {...pose,z: 16.62-distance,pitch: Math.atan2(.15,distance)};
  }
  if (aspect > 0 && id === MUSEUM_RAWLS_VISIT.id) {
    const distance = Math.min(rawlsViewingDepth, 1.96/aspect);
    if (distance > 2.813) return {...pose,z: 9.153-distance,pitch: Math.atan2(.15,distance)};
  }
  return pose;
}
