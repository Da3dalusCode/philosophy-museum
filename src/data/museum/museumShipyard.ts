import type {MuseumPose} from './museumWorldTypes';

// Entrance-local metres. A shallow mechanical relief between the tall
// sconce and the auditorium jamb, inside the wall's existing clearance.
export const shipyard = {
  x:-19.797, y:2.29, z:-15.98, width:5.26, height:2.97,
  title:'The ship of Theseus',
  prompt:'Replace the ship piece by piece. How long would you keep its name?',
  action:'Read the ship’s log',
};
export const shipParts = [
  'Keel', 'First plank', 'Second plank', 'Third plank', 'Fourth plank', 'Fifth plank',
  'Rail', 'Stern', 'Bow', 'Mast', 'Sail and yard', 'Pennant',
] as const;
export const parts = shipParts.length;

export function yardView(aspect:number): MuseumPose {
  const distance = Math.min(10.5,Math.max(4.22,4.54/Math.max(.36,aspect)));
  return {x:shipyard.x+distance,z:shipyard.z,yaw:Math.PI/2,
    pitch:Math.atan2(shipyard.y-1.7,distance)-.065};
}

export function facingYard(pose: MuseumPose) {
  const x = pose.x-shipyard.x, z = pose.z-shipyard.z;
  if (x < .16 || x > 10.95 || Math.abs(z)>4.15 || Math.abs(pose.pitch)>.84) return false;
  const forward = Math.sin(pose.yaw);
  return forward > .42 && Math.abs(z-x*Math.cos(pose.yaw)/forward)<shipyard.width/2;
}

export type ShipName = 'left' | 'right' | 'neither';
export function shipQuestion(same:boolean, label:ShipName) {
  if (label==='neither') return same
    ? 'You kept the name through every repair. How could work on a different ship take that name away?'
    : 'If even the old pieces can’t bring it back, what else would a ship need to survive a winter in pieces?';
  if (label==='left') return same
    ? 'The ship on the left has the voyages. Would you let it keep the name if all twelve pieces changed in one night?'
    : 'You took the name away after the repairs. What did the arrival of a rival give back to the ship on the left?';
  return same
    ? 'The repaired ship kept its name until a second ship appeared. When did the name cross the water?'
    : 'You followed the old pieces. Would you still choose this ship if the keel came from another boat?';
}

export const shipLog = [
  {work:'Plutarch · Life of Theseus, 23.1', href:'https://lexundria.com/plut_thes/23/prr',
    text:'Plutarch tells of a ship kept by the Athenians, with decaying timbers replaced over time. Philosophers could agree on every repair and disagree over whether the ship had survived.'},
  {work:'Thomas Hobbes · On Body, XI.7', href:'https://www.gutenberg.org/files/73877/73877-h/73877-h.htm',
    text:'Hobbes asks us to save the discarded timbers and put them back together in their former order. One ship has a continuous history of repairs. The other has the original parts. If each is identical with the first ship, how could they be two different ships?'},
];
