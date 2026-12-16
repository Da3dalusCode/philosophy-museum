import type {MuseumNavigationLayout, MuseumPose} from '../../data/museum/museumWorldTypes';
import {isValidMuseumPosition} from './museumMovement';

// Very narrow phones can run out of floor before both ends of the label
// enter the view. Keep a minimum horizontal angle for the whole walk, so
// moving away from a staged reading never causes a sudden change of lens.
const minAspect = .52;
export function museumWalkingFov(vertical: number, aspect: number) {
  if (aspect >= minAspect) return vertical;
  return Math.min(98, 360/Math.PI * Math.atan(Math.tan(vertical*Math.PI/360)*minAspect/Math.max(.01, aspect)));
}

// The original study points aim at the picture. On arrival, give the whole
// installation room, including its title above the frame. Stay on the
// authored centreline and never cross an obstacle to obtain a wider view.
export function museumRouteViewpoint(layout: MuseumNavigationLayout, id?: string, aspect = 1): MuseumPose | undefined {
  if (!id) return;
  const item = layout.exhibits.find(e => e.id === id) ?? layout.supplementalExhibits?.find(e => e.id === id);
  if (!item) return;
  const {position, viewpoint, rotationY} = item;
  const primary = 'scene' in item;
  const footprint = primary ? item.scene.footprint : item.footprint;
  const backing = primary ? item.scene.objectBounds.find(b => b.id.endsWith('-backing')) : undefined;
  const front = primary
    ? (backing ? backing.center.z + backing.size.depth/2 + .05 : 0)
    : item.label.position[2] + .04;
  const top = primary ? footprint.height : item.label.position[1] + item.label.height/2;
  const fov = layout.cameraFov * Math.PI/180;
  const fromEye = top - layout.eyeHeight;
  const faceDepth = (viewpoint.x-position.x)*Math.sin(rotationY) + (viewpoint.z-position.z)*Math.cos(rotationY) - front;
  // On a phone the title can be wider than the view, even if the top
  // clears the screen. Keep the same standing point on landscape screens.
  const wide = Math.max(top,footprint.width)*.61;
  const horizontal = footprint.width * .54 / Math.max(minAspect, aspect);
  // Raphael's two reels sit below the picture. Leave them above the
  // touch controls and the title below the upper menu on short phones.
  const reels = id === 'greek-philosophy-reception'
    ? Math.max(0, Math.min(1, (.99-aspect)/.23)) : 0;
  const desired = Math.max(Math.max(wide, horizontal)/Math.tan(fov/2), 7.31*reels);
  const stepX = Math.sin(viewpoint.yaw), stepZ = Math.cos(viewpoint.yaw);
  const colliders = [...layout.wallColliders, ...layout.obstacleColliders];
  const pose = {...viewpoint};
  let distance = faceDepth;
  while (distance + .001 < desired) {
    const step = Math.min(.12, desired-distance);
    const next = {x:pose.x+stepX*step, z:pose.z+stepZ*step};
    if (!isValidMuseumPosition(next,layout.playerRadius,layout.bounds,colliders,layout.spatialCells)) break;
    pose.x = next.x;
    pose.z = next.z;
    distance += step;
  }
  // In confined bays give the upper inscription priority over the plinth.
  const high = Math.atan2(fromEye,distance);
  const low = Math.atan2(.12-layout.eyeHeight,distance);
  pose.pitch = Math.max((high+low)/2 - .13*reels, high - fov*.41);
  pose.arrival = {id:item.id, x:pose.x, z:pose.z, yaw:pose.yaw};
  return pose;
}
