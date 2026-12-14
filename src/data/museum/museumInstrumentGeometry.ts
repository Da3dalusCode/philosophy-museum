import type {MuseumPose} from './museumWorldTypes';

// Relative to the frame of the associated wall exhibit, in metres.
export const dreamRelief = {x: 2.45, y: 1.7, z: -.955};
export const musicBoxX = 1.56;

// Both west bays face -Z. A shallow mounting on the partition beside
// each existing artwork leaves the floor and the sightlines open.
export const MUSEUM_CAMUS_VISIT = {
  hallId: 'phenomenology-existence-embodiment', id: 'camus-absurd-revolt',
  pose: {x: -9.3, z: 13.5, yaw: Math.PI, pitch: .045},
} as const;
export const camusRelief = {x: 3.75, y: 1.85, z: -.44};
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
  if (aspect > 0 && id === 'hume-causation-billiard-table') {
    const distance = Math.min(5.05, 2.55/aspect);
    if (distance > 2.45) return {...pose,z: 10.45+distance, pitch: Math.atan2(-.918,distance)};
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
