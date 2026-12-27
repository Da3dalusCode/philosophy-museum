import {AnimationMixer, CatmullRomCurve3, MathUtils, Quaternion, Vector3, type AnimationAction, type AnimationClip, type Object3D} from 'three';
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

// A person can leave the meeting point with a tour, then return to the
// entrance. Keep one skeleton and one set of animation bindings throughout.
export function visitorPlayer({scene}: MuseumPersonModel, clips: AnimationClip[], guide: boolean) {
  const mixer = new AnimationMixer(scene);
  const actions: Record<string, AnimationAction> = {};
  const bound: AnimationAction[] = [];
  const adjusted: {bone: Object3D; original: Quaternion}[] = [];
  const toes: Object3D[] = [];
  function correct(...bones: Object3D[]) {
    for (const bone of bones) {
      if (!adjusted.some(b => b.bone === bone)) adjusted.push({bone, original: bone.quaternion.clone()});
    }
  }
  function bind(names: string[]) {
    for (const clip of clips) {
      if (actions[clip.name] || !names.includes(clip.name)) continue;
      const action = mixer.clipAction(clip);
      actions[clip.name] = action;
      bound.push(action);
    }
    if (!toes.length && (actions.walk || actions.stroll)) {
      for (const side of ['L','R']) {
        const toe = scene.getObjectByName('Bip01_' + side + '_Toe0')!;
        toes.push(toe);
        correct(toe.parent!);
      }
    }
  }
  function begin() {
    for (const {bone, original} of adjusted) bone.quaternion.copy(original);
    for (const action of bound) action.enabled = false;
  }
  function pose(name: string, time: number, weight: number) {
    if (weight <= 0) return;
    const action = actions[name];
    action.enabled = true;
    action.play();
    action.time = time % action.getClip().duration;
    action.setEffectiveWeight(weight);
  }
  function apply(travel: number) {
    mixer.update(0);
    for (const {bone, original} of adjusted) original.copy(bone.quaternion);
    // A blend between two clear poses can still put the swinging toe
    // through the stone. Probe 8 cm along the toe and 6 mm below it,
    // correcting just this ankle during acceleration and braking.
    if (travel <= 0 || travel >= 1) return;
    for (const toe of toes) {
      toe.updateWorldMatrix(true, false);
      const m = toe.matrixWorld.elements;
      const depth = .006 * m[5] - .08 * m[1] - m[13];
      if (depth > 0 && m[1] < 0) {
        const reach = Math.max(.102, .19 + .105 * m[1]);
        toe.parent!.rotateZ(Math.min(.29, depth / reach) * Math.min(1, 12 * travel * (1 - travel)));
      }
    }
  }
  // These weighted joints are present in the guide's mesh but the
  // archived gestures don't animate them. The head's local X points up.
  // Restore from the bind pose on every frame, including a paused visit
  // and the first frame back from a walk.
  const brows = guide ? ['LInner','LOuter','MMiddle','RInner','ROuter'].map((name,i) => {
    const joint = scene.getObjectByName('Bip01_' + name + 'Eyebrow')!;
    return {joint, base: joint.position.x, weight: [.94,.78,.7,1,.93][i]};
  }) : [];
  function raiseBrows(metres: number) {
    for (const {joint,base,weight} of brows) joint.position.x = base + weight*metres;
  }
  return {actions, bind, correct, begin, pose, apply, raiseBrows};
}
export type MuseumVisitorPlayer = ReturnType<typeof visitorPlayer>;

// Both eye joints are direct children of the head on every packed body.
// Project the focus into that frame once instead of walking the whole
// skeleton for the position and direction of each eye.
export function createEyeMotion(head: Object3D, player: MuseumVisitorPlayer) {
  const eyes = ['L','R'].map(side => head.getObjectByName('Bip01_' + side + 'Eye')!);
  player.correct(...eyes);
  const local = new Vector3(), forward = new Vector3(), target = new Vector3();
  const adjust = new Quaternion();
  return (focus: Vector3, weight: number, limit: number) => {
    head.worldToLocal(local.copy(focus));
    for (const eye of eyes) {
      forward.set(1,0,0).applyQuaternion(eye.quaternion);
      target.copy(local).sub(eye.position).normalize();
      adjust.setFromUnitVectors(forward,target).multiply(eye.quaternion);
      eye.quaternion.slerp(adjust,Math.min(weight,limit/Math.max(.001,forward.angleTo(target))));
    }
  };
}

export function createVisitorMotion(model: MuseumPersonModel, route: MuseumVisitorRoute, clips: AnimationClip[], seed: number,
  besideTour?: MuseumVisitorRoute, besideVisit?: MuseumVisitorRoute) {
  const {root, scene, head, expression} = model;
  const ordinary = itinerary(route);
  const passing = besideTour && besideTour !== route ? itinerary(besideTour) : ordinary;
  const visiting = besideVisit && besideVisit !== besideTour ? itinerary(besideVisit) : passing;
  const staff = route.role === 'reception' || route.role === 'clerk';
  const social = route.role === 'speaker' || route.role === 'listener';
  const guide = route.role === 'docent', guest = route.role === 'guest';
  const seat = route.role === 'rest' ? 'sit_chair_idle' : route.role === 'reader' ? 'sit_table_idle' : null;
  const walk = route.speed < 1 ? 'stroll' : 'walk';
  // Each action binds hundreds of bone tracks. Only bind this role's takes.
  const takes = seat ? [seat] : staff ? ['work_table'] : social ? ['talk', 'listen']
    : guest ? ['listen', 'idle'] : ['idle', 'idle_breathe', walk, 'turn_left_90', 'turn_right_90'];
  if (guide) takes.push('talk');
  const player = visitorPlayer(model, clips, guide);
  player.bind(takes);
  player.correct(head);
  const {actions, pose} = player;
  const gait = actions[walk]?.getClip();
  const metadata = gait?.userData as {speed: number; heelStrikes: number[]; source: string} | undefined;
  const strikes = metadata?.heelStrikes ?? [];
  const stride = (metadata?.speed ?? 0) * root.scale.x;
  const lead = metadata?.source.startsWith('f_') ? .5 : 0;
  const focus = new Vector3(), glance = new Vector3(), forward = new Vector3(), target = new Vector3();
  const world = new Quaternion(), adjust = new Quaternion(), parent = new Quaternion();
  const chest = guest ? scene.getObjectByName('Bip01_Spine2') : undefined;
  if (chest) player.correct(chest);
  const studying = route.role === 'visitor' && route.nodeId.startsWith('hall:');
  const eyes = guide || studying ? createEyeMotion(head,player) : undefined;
  // A reader divides the upward glance at a label between head and eyes.
  // The guide faces the person directly in front of her.
  const tilt = guide ? .156 : studying ? .092 : 0;
  const sight = new Vector3(Math.sin(tilt),Math.cos(tilt),0);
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

  function sample(time: number, eye: Vector3, leader?: {x: number; z: number}, procession: boolean | 'visit' = false) {
    clock = time;
    const {legs,period} = procession==='visit' ? visiting : procession ? passing : ordinary;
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
          // Welcome someone entering the open side of the group. Only
          // engage during a dwell and while they are in front of us.
          const dx = eye.x - state.x, dz = eye.z - state.z;
          const range = Math.hypot(dx,dz);
          const facing = (dx*Math.sin(yaw) + dz*Math.cos(yaw))/Math.max(.01,range);
          const meet = (1-smoothstep(range,2.75,5.3))*smoothstep(facing,.12,.78);
          attention = previous < 0 || time < previous ? meet : MathUtils.damp(attention,meet,5,time-previous);
          focus.lerp(eye,attention);
          aim += .15*attention;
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

  // Sample absolute times, so a culled figure resumes in step on the very
  // first frame. Never accumulate a gaze correction into the next keyframe.
  function animate(fade: number, reduced = false) {
    player.begin();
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
    player.apply(travel);
    if (chest) {
      chest.parent!.getWorldQuaternion(parent);
      forward.set(0,1,0).applyQuaternion(parent.invert());
      chest.quaternion.premultiply(adjust.setFromAxisAngle(forward, torso));
    }
    if (aim > 0) {
      head.getWorldQuaternion(world);
      forward.copy(sight).applyQuaternion(world);
      target.copy(focus).sub(head.getWorldPosition(glance)).normalize();
      adjust.setFromUnitVectors(forward, target);
      const weight = Math.min(aim, .85 / Math.max(.001, forward.angleTo(target)));
      head.parent!.getWorldQuaternion(parent);
      head.quaternion.slerp(parent.invert().multiply(adjust).multiply(world), weight);
      eyes?.(focus,smoothstep(aim,0,.61),.21);
    }
    const blink = (t + .33 * Math.sin(t * 1.04)) % (3.5 + (seed % 6) * .39);
    const greeting = guide ? attention * aim : 0;
    if (guide) player.raiseBrows(.0038*greeting + .0014*speaking);
    const lid = guide ? .12+.076*greeting : 0;
    expression.set(lid+(1-lid)*beat(blink, 0, .195, .09),
      staff ? .17 + .42 * attention : guide ? .29 + .46*greeting : social ? .24 - .1 * speaking : .05,
      speaking * (.1 + .085 * Math.sin(t * 26) + .035 * Math.sin(t * 17)));
    // Anna's visible skeleton follows the same driver at the meeting point
    // as on tour. Ease out of the standing pose as she turns or walks.
    if (model.guide) {
      // The two speech waves can dip below the closed-jaw pose.
      expression.z = Math.max(0, expression.z);
      model.guide.animate(undefined, clock, reduced, 1 - travel - turn);
    }
    model.ground(fade);
  }
  return {sample, animate, period: ordinary.period, player};
}
