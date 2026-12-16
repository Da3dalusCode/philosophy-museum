import type {MuseumPose} from './museumWorldTypes';

// Gallery 01. The inside faces of the north walls are z = +.18 and
// z = -27.82. Both shallow cases sit inside the existing collision margin.
export const greekHall = 'mediterranean-beginnings-classical' as const;
export const greekCases = [
  {
    id:'plato-cave-book-vii', hallId:greekHall,
    title:'Plato · The shadow theatre',
    invitation:'Move the fire behind a brass horse. Which parts of its shadow belong to the horse?',
    position:[-9.44,1.81,-27.818],
    pose:{x:-9.44,z:-24.47,yaw:0,pitch:.038},
    start:1.1, still:6.5,
  },
  {
    id:'zeno-elea', hallId:greekHall,
    title:'Zeno · Halfway there',
    invitation:'Follow a runner from one end of a frieze to the other. How many crossings can fit into a single race?',
    position:[-8.36,1.72,.181],
    pose:{x:-8.36,z:3.68,yaw:0,pitch:.01},
    start:9.8, still:7.55,
  },
] as const;

export type GreekCaseId = typeof greekCases[number]['id'];

export function greekCaseView(id: string, aspect: number): MuseumPose | undefined {
  const entry = greekCases.find(item => item.id === id);
  if (!entry) return;
  const {pose,position} = entry;
  const depth = Math.min(6.65,Math.max(pose.z-position[2], .38+2.84/Math.max(.2,aspect)));
  const z = position[2]+depth;
  return {...pose,z,arrival:{id:entry.id,x:pose.x,z,yaw:0}};
}

export function facingGreekCase(pose: MuseumPose) {
  return greekCases.find(({position:[x,,z]}) => {
    const dx = pose.x-x, dz=pose.z-z;
    if (dz<.28 || dz>6.72 || Math.abs(dx)>2.12) return false;
    return Math.cos(pose.yaw-Math.atan2(dx,dz))>.924 && Math.abs(pose.pitch)<.68;
  });
}
