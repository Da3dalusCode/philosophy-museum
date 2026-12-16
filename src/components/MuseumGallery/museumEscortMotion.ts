import {MathUtils, Matrix4, Quaternion, Vector3} from 'three';
import type {MuseumEscortActor} from './museumDocentFrame';
import {createDocentGesture} from './museumDocentGesture';
import {createEscortFootwork} from './museumEscortFootwork';
import type {MuseumPersonModel} from './museumPersonModel';
import {createEyeMotion, type MuseumVisitorPlayer} from './museumVisitorMotion';

const {clamp, smoothstep, damp} = MathUtils;
const angle = (radians: number) => Math.atan2(Math.sin(radians), Math.cos(radians));

/** The tour owns positions, timing and attention. Bind the extra takes only
 * when this particular visitor leaves with the group. */
export function createEscortMotion(model: MuseumPersonModel, player: MuseumVisitorPlayer, slot: number) {
  const {root, scene, head, expression} = model;
  const guide = slot === 0;
  const speaker = slot <= 2;
  const bone = (name: string) => scene.getObjectByName('Bip01_' + name)!;
  const chest = bone('Spine2'), jaw = bone('MJaw');
  const eyes = createEyeMotion(head,player);
  const footwork = createEscortFootwork([bone('L_Toe0'),bone('R_Toe0')],player);
  const gesture = guide || slot === 2 || slot === 6 ? createDocentGesture(scene,player) : undefined;
  player.bind(['walk','turn_left_90','turn_right_90','idle','idle_breathe',guide ? 'talk' : 'listen']);
  if (speaker && !guide) player.bind(['talk']);
  player.correct(chest,jaw);
  const walk = player.actions.walk.getClip();
  const {speed,heelStrikes} = walk.userData as {speed: number; heelStrikes: number[]};
  const stride = speed * root.scale.x * walk.duration;
  const neutral = player.actions.idle.getClip().tracks.find(t => t.name === 'Bip01_MJaw.quaternion');
  const closed = neutral ? new Quaternion().fromArray(neutral.values) : jaw.quaternion.clone();
  const parent = new Quaternion(), desired = new Quaternion();
  const forward = new Vector3(), up = new Vector3(), side = new Vector3(), basis = new Matrix4();
  const target = new Vector3(), focus = new Vector3(), headPosition = new Vector3(), direction = new Vector3();
  // Spoken narration has its own recording. Never add the room's diffuse
  // conversation track on top of the guide's voice.
  const state = {x: 0, z: 0, step: false, moving: false, talking: false};
  let actor: MuseumEscortActor;
  let time = 0, previous = -1, gait = 0, shift = 0, turn = 0, talking = 0, point = 0, badge = 0;
  let glance = 0, range = 0, twist = 0, exchange = 0;
  let still = false;

  function sample(person: MuseumEscortActor, seconds: number, reduced: boolean) {
    actor = person;
    still = reduced;
    const elapsed = seconds - previous;
    const continuous = !still && previous >= 0 && elapsed >= 0 && elapsed < .35;
    previous = seconds;
    time = (still ? 0 : seconds) * (1 - slot*.046) + slot*4.7;
    state.x = root.position.x = person.x;
    state.z = root.position.z = person.z;
    root.rotation.y = person.yaw;
    const speaking = Number(speaker && person.speaking && !still);
    talking = continuous ? damp(talking,speaking,speaking ? 7 : 4,elapsed) : speaking;
    point = still ? 0 : person.gesture;
    badge = still ? 0 : person.badge ?? 0;
    exchange = still ? 0 : person.exchange ?? 0;
    // Fit a whole number of steps to each path. On a curved path the feet
    // and the heel-strike sounds follow the same travelled distance.
    const length = person.legLength;
    const cycles = length ? Math.max(.5,Math.round(2 * length/stride)*.5) * person.distance/length
      : person.distance/stride;
    const next = (cycles + (guide ? .5 : 0)) * walk.duration;
    shift = still ? 0 : smoothstep(person.speed,.03,1);
    const phase = person.turnPhase ?? 0;
    const pivot = smoothstep(phase,0,.2)*(1-smoothstep(phase,.8,1));
    turn = still ? 0 : (1-shift) * pivot * smoothstep(Math.abs(person.turn),.08,.86);
    state.moving = shift > 0 || turn > 0;
    state.step = continuous && shift > .4 && next > gait && heelStrikes.some(at =>
      Math.floor((next-at)/walk.duration) > Math.floor((gait-at)/walk.duration));
    gait = next;

    // A direct interpolation between people on opposite sides can pass
    // straight through the listener's head. Take a bounded arc instead.
    const [x,y,z] = person.focus;
    const aim = clamp(angle(Math.atan2(x-person.x,z-person.z)-person.yaw),-1.74,1.74);
    const metres = Math.max(.5,Math.hypot(x-person.x,z-person.z));
    glance = continuous ? glance + clamp(damp(glance,aim,13,elapsed)-glance,-4*elapsed,4*elapsed) : aim;
    range = continuous ? damp(range,metres,13,elapsed) : metres;
    const shoulder = clamp(glance*.43,-.62,.62) * (1-shift) * (1-turn);
    twist = continuous ? damp(twist,shoulder,11,elapsed) : shoulder;
    const facing = person.yaw + glance;
    focus.set(person.x + range*Math.sin(facing),continuous ? damp(focus.y,y,13,elapsed) : y,
      person.z + range*Math.cos(facing));
    return state;
  }

  function lookAtGroup() {
    // First turn the shoulders, leaving the feet planted. The eyes cover
    // the final few degrees of a glance instead of turning the entire neck.
    chest.parent!.getWorldQuaternion(parent);
    up.set(0,1,0).applyQuaternion(parent.invert());
    chest.quaternion.premultiply(desired.setFromAxisAngle(up,twist));
    const reaction = (time + slot * 2.7) % (7.6 + slot * .86);
    const nod = still ? 0 : (1-shift-turn) * (guide ? exchange : 1)
      * smoothstep(reaction,0,.28) * (1-smoothstep(reaction,.28,.73));
    chest.rotateZ(.057*exchange + .019*point + .038*nod);
    head.getWorldPosition(headPosition);
    headPosition.y += .093;
    direction.copy(focus).sub(headPosition);
    const yaw = actor.yaw + twist + clamp(glance-twist,-.93,.93);
    const breathe = still ? 0 : .018*Math.sin(time*3.6) + .009*Math.sin(time*6.38);
    // On the packed rigs the eyes face 9° above the head's local +Y axis.
    const pitch = clamp(Math.atan2(direction.y,Math.hypot(direction.x,direction.z)),-.6,.49) + breathe - .12*nod - .156;
    side.set(Math.cos(yaw),0,-Math.sin(yaw));
    forward.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    up.crossVectors(forward,side);
    desired.setFromRotationMatrix(basis.makeBasis(up,forward,side));
    head.parent!.getWorldQuaternion(parent);
    head.quaternion.slerp(parent.invert().multiply(desired),(guide ? .91 : .84) - shift*.38);
    eyes(focus,.97,.22);
  }

  function animate(fade: number) {
    const {pose, actions} = player;
    player.begin();
    const rest = 1-shift-turn;
    const speaking = talking * (.81 + .11*Math.sin(.83*time)) * (1 - .79*Math.max(point,badge,exchange));
    const converse = rest * (guide ? speaking : .61 + .27*Math.sin(time*.78));
    const breathe = (rest - converse)*(.34 + .24*Math.cos(.53*time));
    pose('idle',time,rest-converse-breathe);
    pose('idle_breathe',time,breathe);
    if (!guide) pose('listen',time,converse*(1-speaking));
    if (speaker) pose('talk',time,guide ? converse : converse*speaking);
    pose('walk',gait,shift);
    const pivot = actor.turn > 0 ? 'turn_left_90' : 'turn_right_90';
    pose(pivot,(actor.turnPhase ?? 0)*actions[pivot].getClip().duration,turn);
    player.apply(shift);
    footwork(previous,shift,root.position,actor.yaw);
    lookAtGroup();
    if (gesture) {
      gesture(target.fromArray(actor.subject ?? actor.focus),point,badge,guide ? exchange : .74*exchange,
        Boolean(actor.answering) || !guide,
        still ? 0 : actor.greeting);
    }
    if (speaker) {
      // The archived speaker has a different script. Use the envelope from
      // this line's actual audio instead of its baked jaw movements.
      jaw.quaternion.copy(closed);
    }
    const blink = (time + .36*Math.sin(1.04*time) + 1.53) % (3.66 + slot*.51);
    const mouth = !still && actor.speaking ? clamp(actor.mouth,0,1) : 0;
    if (guide) {
      const emphasis = still ? 0 : (.5+.5*Math.sin(time*2.83)) * talking;
      player.raiseBrows(.002*emphasis + .0021*exchange + .0012*point);
    }
    const lid = guide ? .10 + .07*exchange : .12*exchange;
    expression.set(still ? 0 : lid + (1-lid)*smoothstep(blink,0,.082)*(1-smoothstep(blink,.104,.211)),
      guide ? .54 + .09*Math.sin(.85*time) + .21*exchange - .22*mouth :
        .14 + .085*Math.cos(.71*time) + .07*talking + .55*exchange, .72*mouth);
    model.ground(fade);
  }
  return {sample,animate};
}
