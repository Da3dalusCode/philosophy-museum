import {AnimationMixer, CatmullRomCurve3, MathUtils, Quaternion, Vector3, type AnimationClip} from 'three';
import type {MuseumVisitorRoute, MuseumVisitorStop} from '../../data/museum/museumVisitorRoutes';
import type {MuseumPersonModel} from './museumPersonModel';

const {smoothstep, clamp, lerp} = MathUtils;
const facing = (s: MuseumVisitorStop) => Math.atan2(s.look[0] - s.x, s.look[2] - s.z);
const delta = (a: number, b: number) => Math.atan2(Math.sin(b-a), Math.cos(b-a));
const beat = (time: number, start: number, end: number, fade: number) =>
  smoothstep(time, start, start + fade) * (1 - smoothstep(time, end - fade, end));
const ramp = .46;
// Integral of a linear acceleration, cruise and brake. Speed is zero while
// turning. The very same distance drives the heel strikes and the pelvis.
function easedSeconds(t: number, duration: number) {
  if (t < ramp) return .5 * t * t / ramp;
  if (duration - t < ramp) return duration - ramp - .5 * (duration - t) ** 2 / ramp;
  return t - ramp * .5;
}

// Pass through the gap between two baffles, then bear to one side of the
// crosscut. Sample by arc length to keep the feet in sync on the bends.
export function visitorPassage({stops, crossing}: MuseumVisitorRoute) {
  if (!crossing) return;
  const point = (s: MuseumVisitorStop) => new Vector3(s.x, 0, s.z);
  const curve = new CatmullRomCurve3([point(stops[0]), ...crossing.via.map(([x,z]) => new Vector3(x, 0, z)), point(stops[1])]);
  curve.arcLengthDivisions = 2048;
  return curve;
}

function itinerary(route: MuseumVisitorRoute) {
  const {stops, speed} = route;
  const curve = visitorPassage(route);
  let period = 0;
  const legs = stops.map((stop, i) => {
    const previous = stops[(i + stops.length - 1) % stops.length];
    const next = stops[(i + 1) % stops.length];
    const x = next.x - stop.x, z = next.z - stop.z;
    const distance = curve?.getLength() ?? Math.hypot(x, z);
    const duration = speed ? distance / speed + ramp : 0;
    const start = period;
    period += stop.dwell + duration;
    const tangent = curve?.getTangentAt(i);
    const exit = tangent ? Math.atan2(tangent.x, tangent.z) + i * Math.PI : Math.atan2(x, z);
    return {
      stop, next, distance, start, end: period, duration,
      arrival: tangent ? exit + Math.PI : Math.atan2(stop.x - previous.x, stop.z - previous.z), exit, curve, reverse: i === 1,
    };
  });
  return {legs, period};
}

export function createVisitorMotion(model: MuseumPersonModel, route: MuseumVisitorRoute, clips: AnimationClip[], seed: number) {
  const {root, scene, head, expression} = model;
  const {legs, period} = itinerary(route);
  const feet = route.speed ? ['L','R'].map(side => {
    const toe = scene.getObjectByName('Bip01_' + side + '_Toe0')!;
    const ankle = toe.parent!;
    return {toe, ankle, original: ankle.quaternion.clone()};
  }) : [];
  const mixer = new AnimationMixer(scene);
  const staff = route.role === 'reception' || route.role === 'clerk';
  const social = route.role === 'speaker' || route.role === 'listener';
  const guide = route.role === 'docent', guest = route.role === 'guest';
  const seat = route.role === 'rest' ? 'sit_chair_idle' : route.role === 'reader' ? 'sit_table_idle' : null;
  const walk = route.speed < 1 ? 'stroll' : 'walk';
  // Each action binds hundreds of bone tracks. Only bind this role's takes.
  const takes = seat ? [seat] : staff ? ['work_table'] : social ? ['talk', 'listen']
    : guest ? ['listen', 'idle'] : ['idle', 'idle_breathe', walk, 'turn_left_90', 'turn_right_90'];
  if (guide) takes.push('talk');
  const actions = Object.fromEntries(clips.filter(clip => takes.includes(clip.name))
    .map(clip => [clip.name, mixer.clipAction(clip)]));
  const bound = Object.values(actions);
  const gait = actions[walk]?.getClip();
  const metadata = gait?.userData as {speed: number; heelStrikes: number[]; source: string} | undefined;
  const strikes = metadata?.heelStrikes ?? [];
  const stride = (metadata?.speed ?? 0) * root.scale.x;
  const lead = metadata?.source.startsWith('f_') ? .5 : 0;
  const focus = new Vector3(), glance = new Vector3(), forward = new Vector3(), target = new Vector3();
  const world = new Quaternion(), adjust = new Quaternion(), parent = new Quaternion(), original = head.quaternion.clone();
  const chest = guest ? scene.getObjectByName('Bip01_Spine2') : undefined;
  const stance = chest?.quaternion.clone();
  let torso = 0;
  const state = {x: 0, z: 0, step: false, talking: false, moving: false, nodeId: route.nodeId};
  let yaw = 0, turn = 0, turnTime = 0, travel = 0, gaitTime = 0, lastGait = 0, previous = -1;
  let speaking = 0, aim = 0, attention = 0, clock = 0;
  let turnClip = 'turn_left_90';
  function pivot(from: number, to: number, t: number) {
    const arc = delta(from, to);
    const steps = Math.abs(arc) > 2.25 ? 2 : 1;
    const phase = clamp(t / (steps === 1 ? 1.46 : 2.3), 0, 1) * steps;
    const index = Math.min(steps - 1, Math.floor(phase));
    turnTime = phase - index;
    yaw = from + arc * (index + smoothstep(turnTime, 0, 1)) / steps;
    turnClip = arc > 0 ? 'turn_left_90' : 'turn_right_90';
    turn = beat(phase, 0, steps, .16) * smoothstep(Math.abs(arc), .12, .7);
    focus.set(state.x + Math.sin(yaw) * 4, 1.6, state.z + Math.cos(yaw) * 4);
    aim = turn * .59;
  }

  function sample(time: number, eye: Vector3, leader?: {x: number; z: number}) {
    clock = time;
    const t = (time + route.offset) % period;
    const leg = legs.find(l => t < l.end)!;
    const {stop, next, start, arrival, exit, duration, distance} = leg;
    const elapsed = t - start, walkTime = elapsed - stop.dwell;
    state.x = stop.x;
    state.z = stop.z;
    state.step = state.talking = false;
    yaw = facing(stop);
    turn = travel = speaking = 0;
    torso = 0;
    aim = .8;
    focus.fromArray(stop.look);
    if (staff) {
      const dx = eye.x - stop.x, dz = eye.z - stop.z;
      const ahead = route.role === 'reception' ? dx : dz;
      const welcome = (1 - smoothstep(Math.hypot(dx,dz), 3.2, 6.8)) * smoothstep(ahead, .7, 2);
      // Reduced motion can reset the clock mid-greeting. Never extrapolate
      // a blend backwards, which would push facial weights out of range.
      attention = previous < 0 || time < previous ? welcome : MathUtils.damp(attention, welcome, 4, time - previous);
      focus.lerp(glance.fromArray(stop.glance!), beat(t, 3, 14, 1.1)).lerp(eye, attention);
      focus.y -= attention * (.095 + .13 * Math.sin(Math.PI * attention));
      aim = .52 + .42 * attention;
    } else if (social) {
      const phase = t / period;
      const first = route.role === 'speaker';
      const study = beat(phase, first ? .58 : .61, first ? .91 : .95, .065);
      speaking = first ? beat(phase, .012, .34, .055) : beat(phase, .325, .62, .05);
      state.talking = speaking > .05;
      glance.fromArray(stop.glance!);
      yaw += delta(yaw, Math.atan2(glance.x - stop.x, glance.z - stop.z)) * .35;
      focus.lerp(glance, study);
      aim = .66;
    } else if (seat || guest) {
      const study = beat(t / period, .68, .84, .06);
      if (guest && leader) {
        focus.x = leader.x;
        focus.z = leader.z;
        // Guests follow the docent with their eyes and shoulders, keeping
        // their feet oriented between the group and the gallery door.
        const direction = Math.atan2(leader.x - stop.x, leader.z - stop.z);
        torso = clamp(delta(yaw, direction) * .48, -.64, .64);
      }
      focus.lerp(glance.fromArray(stop.glance!), study);
      aim = seat ? .94 : .74;
    } else if (walkTime >= 0) {
      const metres = easedSeconds(walkTime, duration) * route.speed;
      if (leg.curve) {
        const u = leg.reverse ? 1 - metres / distance : metres / distance;
        const p = leg.curve.getPointAt(u, target);
        const tangent = leg.curve.getTangentAt(u, forward);
        state.x = p.x;
        state.z = p.z;
        yaw = Math.atan2(tangent.x, tangent.z) + (leg.reverse ? Math.PI : 0);
      } else {
        state.x = lerp(stop.x, next.x, metres / distance);
        state.z = lerp(stop.z, next.z, metres / distance);
        yaw = exit;
      }
      travel = beat(walkTime, 0, duration, ramp);
      // Fit a whole number of steps to the leg. Blending out halfway
      // through a swing otherwise drags both feet backwards at the stop.
      const cycles = Math.round(2 * distance / (stride * gait.duration)) * .5;
      gaitTime = (lead + cycles * metres / distance) * gait.duration;
      aim = 0;
      if (time - previous < .25 && travel > .45)
        state.step = strikes.some(at => Math.floor((gaitTime-at)/gait.duration) > Math.floor((lastGait-at)/gait.duration));
      lastGait = gaitTime;
    } else {
      const settle = Math.abs(delta(arrival, yaw)) > 2.25 ? 2.3 : 1.46;
      const depart = Math.abs(delta(yaw, exit)) > 2.25 ? 2.3 : 1.46;
      if (elapsed < settle) pivot(arrival, yaw, elapsed);
      else if (-walkTime < depart) pivot(yaw, exit, walkTime + depart);
      else {
        const progress = (elapsed - settle) / (stop.dwell - settle - depart);
        if (stop.glance) focus.lerp(glance.fromArray(stop.glance), beat(progress, .22, .83, .13));
        if (guide) {
          speaking = beat(progress, .02, .43, .1) + beat(progress, .58, .98, .1);
          state.talking = speaking > .05;
        }
        aim *= beat(progress, 0, 1, .18);
      }
    }
    previous = time;
    if (route.crossing) {
      const {west, east, doorX} = route.crossing;
      state.nodeId = state.x < -doorX ? west : state.x > doorX ? east : route.nodeId;
    }
    state.moving = travel > 0 || turn > 0;
    root.position.x = state.x;
    root.position.z = state.z;
    root.rotation.y = yaw;
    return state;
  }

  function pose(name: string, time: number, weight: number) {
    if (weight <= 0) return;
    const action = actions[name];
    action.enabled = true;
    action.play();
    action.time = time % action.getClip().duration;
    action.setEffectiveWeight(weight);
  }

  // Sample absolute times, so a culled figure resumes in step on the very
  // first frame. Never accumulate a gaze correction into the next keyframe.
  function animate(fade: number) {
    head.quaternion.copy(original);
    if (chest && stance) chest.quaternion.copy(stance);
    for (const foot of feet) foot.ankle.quaternion.copy(foot.original);
    for (const action of bound) action.enabled = false;
    const t = clock * (.88 + (seed % 5) * .048) + seed * 3.19;
    if (seat) pose(seat, t, 1);
    else if (staff) pose('work_table', clock + route.offset, 1);
    else if (guest) {
      const listen = .68 + .29 * Math.sin(t * .63);
      pose('listen', t, listen);
      pose('idle', t, 1 - listen);
    }
    else if (social) {
      pose('talk', t, speaking);
      pose('listen', t, 1 - speaking);
    } else {
      if (guide) pose('talk', t, speaking);
      const idle = 1 - travel - turn - speaking;
      const shift = .25 + .22 * Math.sin(t * .76);
      pose('idle', t, idle * (1 - shift));
      pose('idle_breathe', t, idle * shift);
      pose(walk, gaitTime, travel);
      pose(turnClip, turnTime * actions[turnClip].getClip().duration, turn);
    }
    mixer.update(0);
    original.copy(head.quaternion);
    if (chest && stance) {
      stance.copy(chest.quaternion);
      chest.parent!.getWorldQuaternion(parent);
      forward.set(0,1,0).applyQuaternion(parent.invert());
      chest.quaternion.premultiply(adjust.setFromAxisAngle(forward, torso));
    }
    // A blend between two clear poses can still put the swinging toe
    // through the stone. Probe 8 cm along the toe and 6 mm below it,
    // correcting just this ankle during acceleration and braking.
    for (const foot of feet) {
      foot.original.copy(foot.ankle.quaternion);
      if (travel <= 0 || travel >= 1) continue;
      foot.toe.updateWorldMatrix(true, false);
      const m = foot.toe.matrixWorld.elements;
      const depth = .006 * m[5] - .08 * m[1] - m[13];
      if (depth > 0 && m[1] < 0) {
        const reach = Math.max(.102, .19 + .105 * m[1]);
        foot.ankle.rotateZ(Math.min(.29, depth / reach) * Math.min(1, 12 * travel * (1 - travel)));
      }
    }
    if (aim > 0) {
      head.getWorldQuaternion(world);
      forward.set(0,1,0).applyQuaternion(world);
      target.copy(focus).sub(head.getWorldPosition(glance)).normalize();
      adjust.setFromUnitVectors(forward, target);
      const weight = Math.min(aim, .85 / Math.max(.001, forward.angleTo(target)));
      head.parent!.getWorldQuaternion(parent);
      head.quaternion.slerp(parent.invert().multiply(adjust).multiply(world), weight);
    }
    const blink = (t + .33 * Math.sin(t * 1.04)) % (3.5 + (seed % 6) * .39);
    expression.set(beat(blink, 0, .195, .09),
      staff ? .17 + .42 * attention : social ? .24 - .1 * speaking : .05,
      speaking * (.1 + .085 * Math.sin(t * 26) + .035 * Math.sin(t * 17)));
    model.ground(fade);
  }
  return {sample, animate, period};
}
