import {house, sides} from '../../../data/museum/museumAuditorium';
import {MUSEUM_ATRIUM} from '../../../data/museum/museumEntranceAtrium';
import type {MuseumRuntimeNodeDefinition} from '../../../data/museum/museumWorldTypes';

export type DoorStatus = 'closed' | 'preparing' | 'opening' | 'open' | 'closing';

// The leaves slide into the existing wall, leaving all four metres clear.
// One drive per visit, shared by both sides of the seam and by picking.
export class AuditoriumDoors {
  private travel = 0;
  private invitation = 0;
  private linger = 0;
  status: DoorStatus = 'closed';

  get offset() {
    const t = this.travel;
    return 2.02 * t*t*(3-2*t);
  }

  get admitting() {
    return this.invitation > 0;
  }

  enter() {
    this.invitation = 9;
    if (this.travel === 0) this.status = 'preparing';
    else if (this.travel < 1) this.status = 'opening';
  }

  reset() {
    this.travel = this.invitation = this.linger = 0;
    this.status = 'closed';
  }

  // Coordinates are in the drawing section. Keep the sensor below the
  // circle stair, and active across the full jamb including its corners.
  step(u:number, v:number, eye:number, dt:number, ready:boolean, reduce:boolean) {
    const elapsed = Math.min(.1, dt);
    const depth = house.halfLength - v;
    const across = Math.abs(u-house.door);
    const exiting = eye < 4.1 && depth > 0 && depth < 4.5 && across < 3.6;
    const occupied = eye < 4.1 && Math.abs(depth) < 1.45 && across < 2.65;
    // Include every point within reach of either edge of the display,
    // then the whole walk back to the jamb, even on an oblique approach.
    const {screenReach,screenWidth,screenZ,auditoriumZ} = MUSEUM_ATRIUM;
    const reach = screenReach + 1;
    if (depth > 0 || depth < -reach || across > reach + screenWidth/2 + Math.abs(auditoriumZ-screenZ)) this.invitation = 0;
    else if (this.travel === 1) this.invitation = Math.max(0, this.invitation-elapsed);
    if (exiting || (occupied && this.travel > 0)) this.linger = .65;
    else this.linger = Math.max(0, this.linger-elapsed);

    const open = this.invitation > 0 || this.linger > 0;
    const amount = reduce ? 1 : elapsed / 1.35;
    if (!open) this.travel = Math.max(0, this.travel-amount);
    else if (ready) this.travel = Math.min(1, this.travel+amount);
    this.status = open ? (this.travel === 1 ? 'open' : ready ? 'opening' : 'preparing') : (this.travel ? 'closing' : 'closed');
    // Movement wakes the sensor again. A person standing in the doorway
    // should not keep a demand-rendered scene running indefinitely.
    return this.status === 'closing' || (this.status === 'opening' && ready)
      || (this.status === 'open' && !occupied && !exiting);
  }

  withColliders(node:MuseumRuntimeNodeDefinition) {
    if (node.kind !== 'entrance' && node.kind !== 'auditorium') return node;
    const door = node.entrances.find(e => e.id === (node.kind === 'entrance' ? 'auditorium' : 'foyer'));
    if (!door) return node;
    const drive = this;
    const leaves = sides.map(side => ({
      id: node.id+':auditorium-door:'+side,
      center: {x:door.position.x, get z() {return door.position.z + side*(1+drive.offset)}},
      size: {width:.24, depth:2}, rotation:0,
    }));
    return {...node,layout:{...node.layout,obstacleColliders:[...node.layout.obstacleColliders,...leaves]}};
  }
}
