import type {
  MuseumPoint, MuseumPoint3, MuseumPose, MuseumRuntimeNodeDefinition, MuseumWalkPoint,
} from '../../data/museum/museumWorldTypes';
import {auditoriumId, auditoriumStoreyAt, museumFloorLevel} from '../../data/museum/museumAuditorium';
import {museumConnectionCrossed, museumWalkColliders} from './museumHallTransitions';
import {clampFrameDelta, isValidMuseumPosition} from './museumMovement';
import {museumPointFromWorld} from './museumWorldTransform';

export type MuseumFloorWalk = {
  hit: MuseumPoint3;
  destination: MuseumWalkPoint;
  remaining: number;
  elapsed: number;
  stalled: number;
  speed: number;
};

/** Only accept a straight, walkable route to a visible part of this node's
 * stone floor or flush inlay. The architecture click already owns the ray.
 * Reject the whole walk if there is no line of passage around an obstacle. */
export function planMuseumFloorWalk(
  definition: MuseumRuntimeNodeDefinition, start: MuseumWalkPoint, hit: MuseumPoint3,
): MuseumFloorWalk | undefined {
  const auditorium = definition.id === auditoriumId;
  if (!Number.isFinite(hit.y) || (!auditorium && Math.abs(hit.y) > .01)) return;
  const destination: MuseumWalkPoint = museumPointFromWorld(definition, hit);
  const {playerRadius, bounds, spatialCells} = definition.layout;
  let colliders = museumWalkColliders(definition, start);
  const valid = (p: MuseumPoint) => isValidMuseumPosition(p, playerRadius, bounds, colliders, spatialCells);
  if (!valid(start) || (!auditorium && !valid(destination))) return;
  const dx = destination.x - start.x, dz = destination.z - start.z;
  const remaining = Math.hypot(dx, dz);
  if (!Number.isFinite(remaining) || remaining < .15) return;
  const steps = Math.ceil(remaining / .1);
  let previous = start;
  for (let i = 1; i <= steps; i++) {
    const point: MuseumWalkPoint = i === steps
      ? destination : {x: start.x + dx * i / steps, z: start.z + dz * i / steps};
    if (auditorium) {
      point.auditoriumStorey = auditoriumStoreyAt(point, previous.auditoriumStorey);
      if (point.auditoriumStorey !== previous.auditoriumStorey) colliders = museumWalkColliders(definition, point);
    }
    if (!valid(point) || museumConnectionCrossed(definition, previous, point)) return;
    previous = point;
  }
  // Check the reached floor, so a click below a balcony cannot move an
  // upstairs visitor to a different surface at the same plan coordinates.
  if (auditorium && Math.abs(hit.y - museumFloorLevel(definition.id, destination)) > .01) return;
  return {hit, destination, remaining, elapsed: 0, stalled: 0, speed: 0};
}

/** Supply axes to the player's existing movement and collision solver.
 * Preserve the visitor's view direction, even when stepping to one side. */
export function advanceMuseumFloorWalk(
  walk: MuseumFloorWalk, pose: MuseumPose, walkingSpeed: number, rawDelta: number,
) {
  const dx = walk.destination.x - pose.x, dz = walk.destination.z - pose.z;
  const remaining = Math.hypot(dx, dz);
  const dt = clampFrameDelta(rawDelta);
  walk.stalled = remaining >= walk.remaining - .00001 ? walk.stalled + dt : 0;
  if (remaining <= .012 || walk.stalled >= .25) return;
  walk.remaining = remaining;
  walk.elapsed += dt;
  // Brake with the same acceleration as takeoff. Bound the last step so
  // even a slow frame arrives without stepping past the clicked point.
  const acceleration = walkingSpeed * 3.5;
  walk.speed = Math.min(walkingSpeed, walk.speed + acceleration * dt,
    Math.sqrt(2 * acceleration * remaining), remaining / Math.max(.00001, dt));
  const cosine = Math.cos(pose.yaw), sine = Math.sin(pose.yaw);
  return {
    strafe: (dx * cosine - dz * sine) / remaining,
    forward: (-dx * sine - dz * cosine) / remaining,
    walkingSpeed: walk.speed,
  };
}
