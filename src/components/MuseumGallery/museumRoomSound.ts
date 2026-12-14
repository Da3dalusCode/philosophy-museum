import type {Camera} from 'three';
import {MUSEUM_BUILDING_MANIFEST} from '../../data/museum/museumBuildingManifest';
import {MUSEUM_ATRIUM} from '../../data/museum/museumEntranceAtrium';
import {MUSEUM_BOOKSHOP_TABLE} from '../../data/museum/museumBookshop';

// Short, fixed reflection paths. Cross-fade the sends, never change the
// delay of a live source (that would bend its pitch crossing a threshold).
function reflection(context: AudioContext, master: GainNode, seconds: number, decay: number) {
  const send = context.createGain();
  send.gain.value = 0;
  const wall = context.createBiquadFilter();
  wall.frequency.value = 2800;
  const delay = context.createDelay(.15);
  delay.delayTime.value = seconds;
  const feedback = context.createGain();
  feedback.gain.value = decay;
  send.connect(wall).connect(delay).connect(master);
  delay.connect(feedback).connect(wall);
  return send;
}

export function createMuseumRoomSound(context: AudioContext, master: GainNode) {
  const dry = context.createGain();
  dry.connect(master);
  const near = reflection(context, master, .027, .27);
  const far = reflection(context, master, .081, .47);
  dry.connect(near);
  dry.connect(far);
  const entrance = MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId;
  const hall = MUSEUM_BUILDING_MANIFEST.nodes.find(n => n.id === entrance)!;
  const centerX = (hall.bounds.minX + hall.bounds.maxX) / 2;
  const centerZ = (hall.bounds.minZ + hall.bounds.maxZ) / 2;

  // Two quiet, local details made from filtered noise. No files, looping
  // ambience or timers survive a pause. The click has a short brass ring.
  const paper = context.createBuffer(1, Math.ceil(context.sampleRate * .49), context.sampleRate);
  const escapement = context.createBuffer(1, Math.ceil(context.sampleRate * .13), context.sampleRate);
  for (const buffer of [paper, escapement]) {
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; ++i) {
      const t = i / context.sampleRate;
      const noise = Math.random() * 2 - 1;
      const high = noise - last;
      last += high * .45;
      data[i] = buffer === paper
        ? high * Math.sin(Math.PI * i / data.length) ** 2 * (.36 + .17 * Math.cos(36 * t) + .07 * Math.sin(142 * t))
        : high * Math.exp(-240 * t) + .18 * Math.sin(t * 11735) * Math.exp(-52 * t);
    }
  }

  let room = '', nextPage = 0, nextTick = 0;
  const update = (camera: Camera, node: string) => {
    const now = context.currentTime;
    if (node !== room) {
      room = node;
      const underDome = node === entrance;
      const long = node.startsWith('crossing:') || node === MUSEUM_BUILDING_MANIFEST.forumNodeId;
      near.gain.setTargetAtTime(underDome ? .062 : long ? .084 : .105, now, .18);
      far.gain.setTargetAtTime(underDome ? .114 : long ? .075 : .018, now, .24);
      nextPage = now + 4 + Math.random() * 5;
    }
    if (room !== entrance || (now < nextPage && now < nextTick)) return;
    const local = (x: number, z: number, buffer: AudioBuffer, range: number, level: number) => {
      const dx = centerX + x - camera.position.x, dz = centerZ + z - camera.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance >= range) return;
      const source = context.createBufferSource(), pan = context.createStereoPanner(), gain = context.createGain();
      source.buffer = buffer;
      source.playbackRate.value = .92 + .16 * Math.random();
      pan.pan.value = .72 * (dx * Math.cos(camera.rotation.y) - dz * Math.sin(camera.rotation.y)) / Math.max(1, distance);
      gain.gain.value = level * (1 - (distance / range) ** 2) ** 2;
      source.connect(gain).connect(pan).connect(dry);
      source.start();
    };
    if (now >= nextPage) {
      const {x,z} = MUSEUM_BOOKSHOP_TABLE.center;
      local(x, z, paper, 8, .005);
      nextPage = now + 12 + Math.random() * 15;
    }
    if (now >= nextTick) {
      local(MUSEUM_ATRIUM.centerX, MUSEUM_ATRIUM.centerZ, escapement, 9, .004);
      nextTick = now + 3.2;
    }
  };
  return {dry, update};
}
