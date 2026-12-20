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
  // The shared listening clip puts some fingers through the clothing.
  // Leave a little room at the shoulder without overriding the recorded
  // wrist, elbow or finger movement. Angles in radians, left then right.
  const clearance = [
    undefined, [-.04,.021], [.048,.016], [-.043,.017], [-.044,.026],
    [.08,.04], [.024,.023], [-.038,.016], [.089,.044],
  ][slot];
  const arms = clearance && [bone('L_UpperArm'),bone('R_UpperArm')];
  if (arms) player.correct(...arms);
  player.bind(['walk','turn_left_90','turn_right_90','idle','idle_breathe',guide ? 'talk' : 'listen']);
  if (speaker && !guide) player.bind(['talk']);
  player.correct(chest,jaw);
  const walk = player.actions.walk.getClip();
  const {speed,heelStrikes,source} = walk.userData as {speed: number; heelStrikes: number[]; source: string};
  const stride = speed * root.scale.x * walk.duration;
  const neutral = player.actions.idle.getClip().tracks.find(t => t.name === 'Bip01_MJaw.quaternion');
  const closed = neutral ? new Quaternion().fromArray(neutral.values) : jaw.quaternion.clone();
  const parent = new Quaternion(), desired = new Quaternion();
  const forward = new Vector3(), up = new Vector3(), side = new Vector3(), basis = new Matrix4();
  const target = new Vector3(), focus = new Vector3(), headPosition = new Vector3(), direction = new Vector3();
  // Spoken narration has its own recording. Never add the room's diffuse
  // conversation track on top of the guide's voice.
  const state = {x: 0, z: 0, step: false, moving: false, talking: false, settling: false};
  let actor: MuseumEscortActor;
  let time = 0, previous = -1, gait = 0, shift = 0, turn = 0, talking = 0, point = 0, badge = 0;
  let glance = 0, range = 0, twist = 0, exchange = 0, listening = 0;
  let lastRoom = -1, idleTime = 0, pause = 0, waiting = 0;
  let still = false, stopStep = false, wasHolding = false;
  let lastDistance = 0, departure = 0;
  let release = -1, lead = guide ? .5 : 0;
  const pelvis = bone('Pelvis'), lastHip = new Vector3();
  const swing = ['Pelvis','Spine','Spine1','Spine2','Neck',
    'L_Clavicle','L_UpperArm','L_Forearm','L_Hand','R_Clavicle','R_UpperArm','R_Forearm','R_Hand']
    .map(name=>({joint:bone(name), saved:new Quaternion()}));

  function sample(person: MuseumEscortActor, seconds: number, reduced: boolean, holding = false, room = seconds) {
    actor = person;
    still = reduced;
    // Keep the recorded line, walking distance and camera on tour time.
    // Only the pose continues on room time. Carry the extra seconds into
    // the next take so the first frame back doesn't jump to an old pose.
    const dt = lastRoom < 0 ? 0 : clamp(room-lastRoom,0,.1);
    lastRoom = room;
    if (still || seconds < previous) idleTime = pause = departure = 0;
    const elapsed = holding ? dt : seconds-previous;
    if (!still && holding) idleTime += Math.max(0,dt-Math.max(0,seconds-previous));
    stopStep = !still && holding && !wasHolding && state.moving && seconds === previous &&
      state.x === person.x && state.z === person.z;
    if (!holding && wasHolding && !still && state.settling && state.moving &&
        Math.hypot(state.x-person.x,state.z-person.z)<.3) {
      // Resume during the settling step. Keep the last displayed arm
      // swing and hip height while the legs move into their new stride.
      release = previous+idleTime;
      lastHip.copy(pelvis.position);
      // In the two recorded walks opposite legs swing first. Match that
      // leg to the last one due to leave the floor during the stop.
      const left = footwork.resume();
      if (left !== undefined) lead = left === source.startsWith('f_') ? 0 : .5;
      for (const {joint,saved} of swing) {
        player.correct(joint);
        saved.copy(joint.quaternion);
      }
    }
    if (holding || still || seconds < previous || seconds+idleTime-release >= .32) release = -1;
    pause = still ? 0 : clamp(pause + (holding ? dt/(.53 + (slot*3%5)*.025) : -dt/.27),0,1);
    waiting = smoothstep(pause,0,1);
    state.settling = holding && pause < 1;
    const continuous = !still && previous >= 0 && elapsed >= 0 && elapsed < .35;
    previous = seconds;
    time = (still ? 0 : seconds + idleTime) * (1 - slot*.046) + slot*4.7;
    state.x = root.position.x = person.x;
    state.z = root.position.z = person.z;
    root.rotation.y = person.yaw;
    const speaking = Number(speaker && person.speaking && !still && !holding);
    talking = continuous ? damp(talking,speaking,speaking ? 7 : 4,elapsed) : speaking;
    const attentive = Number(person.attending && !speaking && !holding);
    listening = continuous ? damp(listening,attentive,6,elapsed) : attentive;
    point = still ? 0 : person.gesture*(1-waiting);
    badge = still ? 0 : (person.badge ?? 0)*(1-waiting);
    exchange = still ? 0 : (person.exchange ?? 0)*(1-waiting);
    // Fit a whole number of steps to each path. On a curved path the feet
    // and the heel-strike sounds follow the same travelled distance.
    // An interrupted stride has finished with both feet on the floor.
    // Fit the remaining steps from that stance so a planted shoe doesn't
    // have to slide back to the interrupted phase as travel resumes.
    if (!holding && wasHolding && person.speed > 0) departure = lastDistance;
    if (person.distance < lastDistance || (!holding && !person.speed)) {
      departure = 0;
      lead = guide ? .5 : 0;
    }
    lastDistance = person.distance;
    wasHolding = holding;
    const distance = person.distance - departure;
    const length = person.legLength && person.legLength - departure;
    const cycles = length && length > 0 ? Math.max(.5,Math.round(2 * length/stride)*.5) * distance/length
      : distance/stride;
    const next = (cycles + lead) * walk.duration;
    shift = still ? 0 : Math.min(1-waiting,smoothstep(person.speed,.03,1));
    const phase = person.turnPhase ?? 0;
    const pivot = smoothstep(phase,0,.2)*(1-smoothstep(phase,.8,1));
    turn = still ? 0 : (1-shift-waiting) * pivot * smoothstep(Math.abs(person.turn),.08,.86);
    state.moving = shift > 0 || turn > 0;
    state.step = continuous && !holding && shift > .4 && next > gait && heelStrikes.some(at =>
      Math.floor((next-at)/walk.duration) > Math.floor((gait-at)/walk.duration));
    gait = next;

    // A direct interpolation between people on opposite sides can pass
    // straight through the listener's head. Take a bounded arc instead.
    const [x,y,z] = person.focus;
    const aim = clamp(angle(Math.atan2(x-person.x,z-person.z)-person.yaw),-1.74,1.74);
    const metres = Math.max(.5,Math.hypot(x-person.x,z-person.z));
    const step = (person.attending===undefined ? 4 : 2.7) * elapsed;
    glance = continuous ? glance + clamp(damp(glance,aim,13,elapsed)-glance,-step,step) : aim;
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
    // Acknowledging a visitor makes sense during an exchange. Avoid
    // nodding at the wall or nodding through a paused conversation.
    const acknowledge = guide ? exchange : actor.attending===undefined ? 1 : .74*listening;
    const nod = still ? 0 : (1-shift-turn) * acknowledge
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
    if (stopStep) footwork.stop(time);
    player.begin();
    const rest = 1-shift-turn;
    const speaking = talking * (.81 + .11*Math.sin(.83*time)) * (1 - .79*Math.max(point,badge,exchange));
    const engaged = actor.attending===undefined ? .61 + .27*Math.sin(time*.78)
      : .47 + .19*listening + .13*Math.sin(time*.54);
    const converse = rest * (guide ? speaking : engaged);
    const breathe = (rest - converse)*(.34 + .24*Math.cos(.53*time));
    pose('idle',time,rest-converse-breathe);
    pose('idle_breathe',time,breathe);
    if (!guide) pose('listen',time,converse*(1-speaking));
    if (speaker) pose('talk',time,guide ? converse : converse*speaking);
    pose('walk',gait,shift);
    const pivot = actor.turn > 0 ? 'turn_left_90' : 'turn_right_90';
    pose(pivot,(actor.turnPhase ?? 0)*actions[pivot].getClip().duration,turn);
    player.apply(shift);
    if (release >= 0) footwork.destination();
    const carry = release < 0 ? 0 : 1-smoothstep(previous+idleTime-release,0,.24);
    if (carry > 0) {
      pelvis.position.lerp(lastHip,carry);
      pelvis.position.y -= .016*4*carry*(1-carry);
      for (const {joint,saved} of swing) joint.quaternion.slerp(saved,carry);
    }
    const settling = release >= 0 ? (previous+idleTime-release)/.32 : state.settling ? pause : 0;
    footwork.apply(previous+idleTime,shift,root.position,actor.yaw,settling);
    lookAtGroup();
    if (arms && clearance) {
      const weight = rest*(1-speaking)*(1-carry);
      arms[0].rotateY(-clearance[0]*weight);
      arms[1].rotateY(clearance[1]*weight);
    }
    if (gesture) {
      gesture(target.fromArray(actor.subject ?? actor.focus),point,badge,guide ? exchange : .74*exchange,
        Boolean(actor.answering) || !guide,
        still ? 0 : actor.greeting,1-waiting);
    }
    if (speaker) {
      // The archived speaker has a different script. Use the envelope from
      // this line's actual audio instead of its baked jaw movements.
      jaw.quaternion.copy(closed);
    }
    const blink = (time + .36*Math.sin(1.04*time) + 1.53) % (3.66 + slot*.51);
    const mouth = !still && actor.speaking ? clamp(actor.mouth,0,1)*(1-waiting) : 0;
    if (guide) {
      scene.userData.waiting = waiting;
      const emphasis = still ? 0 : (.5+.5*Math.sin(time*2.83)) * talking;
      player.raiseBrows(.002*emphasis + .0021*exchange + .0012*point);
    }
    const lid = guide ? .10 + .07*exchange : .12*exchange;
    expression.set(still ? 0 : lid + (1-lid)*smoothstep(blink,0,.082)*(1-smoothstep(blink,.104,.211)),
      guide ? .54 + .09*Math.sin(.85*time) + .21*exchange - .22*mouth :
        .14 + .085*Math.cos(.71*time) + .07*talking + .55*exchange, .72*mouth);
    model.guide?.animate(actor, time, still, rest);
    model.ground(fade);
  }
  return {sample,animate};
}
