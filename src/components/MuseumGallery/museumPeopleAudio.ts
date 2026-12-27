import {createContext, useContext, useLayoutEffect, useMemo, useRef, type RefObject} from 'react';
import type {Camera} from 'three';
import {museumFloorLevel} from '../../data/museum/museumAuditorium';
import type {MuseumPose} from '../../data/museum/museumWorldTypes';
import {createMuseumRoomSound} from './museumRoomSound';
import murmurUrl from '../../assets/museum/people/audio/murmur.mp3';
import shoesUrl from '../../assets/museum/people/audio/shoes.mp3';

export const MuseumSound = createContext<() => GainNode | undefined>(() => undefined);
export const useMuseumSound = () => useContext(MuseumSound);

/** World coordinates. A step is a heel strike on this frame, not a walking state. */
export type MuseumAudibleVisitor = {
  nodeId?: string;
  x: number;
  z: number;
  talking?: boolean;
  step?: boolean;
};

function openContext() {
  try {
    const context = new AudioContext();
    void context.resume().catch(() => {});
    return context;
  } catch {
    // Audio is optional, including on browsers with no available output device.
    return undefined;
  }
}

// The menu's click precedes the canvas receiving its new props. Transfer the
// gesture-unlocked context once, and release it if no pilot scene is mounted.
let pending: AudioContext | undefined;
export function unlockMuseumPeopleAudio() {
  const context = pending ??= openContext();
  if (!context) return;
  window.setTimeout(() => {
    if (pending !== context) return;
    pending = undefined;
    void context.close();
  }, 2000);
}

export function createMuseumPeopleMix(context: AudioContext) {
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  const room = createMuseumRoomSound(context, master);
  const voices = context.createGain();
  voices.gain.value = 0;
  const pan = context.createStereoPanner();
  const air = context.createBiquadFilter();
  air.type = 'lowpass';
  air.Q.value = -.5;
  voices.connect(air).connect(pan).connect(room.dry);

  const downloads = new AbortController();
  let steps: AudioBuffer | undefined;
  async function load(url: string, ready: (buffer: AudioBuffer) => void) {
    try {
      const response = await fetch(url, {signal: downloads.signal});
      if (!response.ok) return;
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      if (!downloads.signal.aborted) ready(buffer);
    } catch {
      // A cancelled, missing or unsupported clip must not interrupt the visit.
    }
  }
  void load(shoesUrl, buffer => {steps = buffer;});
  void load(murmurUrl, buffer => {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(voices);
    source.start(0, Math.random() * buffer.duration);
  });

  let playing = false;
  let suspendTimer: number | undefined;
  let lastX = NaN, lastZ = NaN;
  let stride = 0, lastStep = -1, side = 1;
  let lastVoice = -1, lastPan = 0, lastMuffled = false;
  let guestSample = 0, ownSample = 0;

  function play(active: boolean) {
    window.clearTimeout(suspendTimer);
    playing = active;
    master.gain.setTargetAtTime(active ? 1 : 0, context.currentTime, active ? .12 : .015);
    if (active) {
      if (context.state !== 'running') void context.resume().catch(() => {});
    } else {
      lastX = NaN;
      stride = 0;
      suspendTimer = window.setTimeout(() => void context.suspend().catch(() => {}), 120);
    }
  }

  function step(direction: number, level: number, distance: number) {
    if (!steps || level < .008) return;
    const hit = context.createBufferSource();
    const gain = context.createGain();
    const stereo = context.createStereoPanner();
    stereo.pan.value = direction;
    gain.gain.value = level * (10 ** (-27/20));
    hit.buffer = steps;
    // The player hears one dry contact underfoot. Distant shoes have their
    // own room reflections. Keep their variations independent of the player.
    const own = distance === 0;
    if (own) ownSample = (ownSample + 1 + Math.floor(Math.random() * 5)) % 6;
    else guestSample = (guestSample + 1 + Math.floor(Math.random() * 7)) % 8;
    hit.playbackRate.value = own ? .97 + Math.random() * .05 : .96 + Math.random() * .11;
    if (distance > 1) {
      const damp = context.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 5500 / (1 + distance / 4);
      hit.connect(damp).connect(gain);
    } else {
      hit.connect(gain);
    }
    gain.connect(stereo).connect(room.dry);
    if (own) hit.start(context.currentTime, 6 + ownSample * .4, .36);
    else hit.start(context.currentTime + distance / 343, guestSample * .75, .68);
  }

  function frame(camera: Camera, people: readonly MuseumAudibleVisitor[], node: string, pose?: MuseumPose) {
    if (!playing) return;
    room.update(camera, node);
    const now = context.currentTime;
    const {x, y, z} = camera.position;
    const yaw = camera.rotation.y;
    const rightX = Math.cos(yaw), rightZ = -Math.sin(yaw);
    let nearest = 22, direction = 0, muffled = false;
    for (const person of people) {
      if (!person.talking && !person.step) continue;
      const dx = person.x - x, dz = person.z - z;
      const across = Boolean(person.nodeId && person.nodeId !== node);
      const distance = Math.hypot(dx, dz) + (across ? 4 : 0);
      if (distance >= 22) continue;
      const bearing = (dx * rightX + dz * rightZ) / Math.max(1, distance);
      // Let footsteps fall below the playback threshold beyond the immediate
      // group. The distant conversation has its own independent mix.
      if (person.step) step(bearing * .86, .035 / (1 + (distance / 3.6) ** 2), distance);
      if (person.talking && distance < nearest) {
        nearest = distance;
        muffled = across;
        direction = bearing;
      }
    }

    // One diffuse, filtered voice field. Moving the nearest group across the
    // listener shifts the murmur without stacking copies of the recording.
    if (nearest !== lastVoice || direction !== lastPan || muffled !== lastMuffled) {
      voices.gain.setTargetAtTime(.115 * (1 - nearest / 22) / (1 + (nearest / 9) ** 2), now, .28);
      pan.pan.setTargetAtTime(direction * .62, now, .09);
      air.frequency.setTargetAtTime(muffled ? 680 : 2200 - 70 * nearest, now, .14);
      lastMuffled = muffled;
      lastVoice = nearest;
      lastPan = direction;
    }

    // The walk controls advance at 5.625 m/s. Keep a natural cadence at that
    // speed. Ignore teleports, blocked input and the low/high slide/jump poses.
    const travelled = Math.hypot(x - lastX, z - lastZ);
    lastX = x;
    lastZ = z;
    // Match the camera's interpolated floor on stairs, including overlapping decks.
    const floor = pose ? museumFloorLevel(node, pose, true) : 0;
    if (!(travelled > 0 && travelled < 1) || Math.abs(y - floor - 1.7) > .06) {
      stride = 0;
      return;
    }
    stride += travelled;
    if (stride >= (now - lastStep > .8 ? .58 : 2.68) && now - lastStep >= .31) {
      side *= -1;
      step(side * .018, .024, 0);
      stride = 0;
      lastStep = now;
    }
  }

  function dispose() {
    downloads.abort();
    window.clearTimeout(suspendTimer);
    master.gain.setTargetAtTime(0, context.currentTime, .012);
    window.setTimeout(() => void context.close(), 85);
  }

  return {play, frame, dispose, context, master};
}

export function useMuseumPeopleAudio(enabled: boolean, running: boolean, node: string, poseRef?: RefObject<MuseumPose>) {
  const mix = useRef<ReturnType<typeof createMuseumPeopleMix> | undefined>(undefined);
  const active = useRef(false);
  useLayoutEffect(() => {
    if (!enabled) return;
    const unlock = (event?: Event) => {
      if (event && !event.isTrusted) return;
      if (mix.current && (!active.current || mix.current.context.state === 'running')) return;
      if (!mix.current) {
        const context = pending ?? openContext();
        pending = undefined;
        if (!context) return;
        mix.current = createMuseumPeopleMix(context);
      }
      mix.current.play(active.current);
    };
    if (pending || navigator.userActivation?.hasBeenActive) unlock();
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    return () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      mix.current?.dispose();
      mix.current = undefined;
    };
  }, [enabled]);

  useLayoutEffect(() => {
    const sync = () => {
      active.current = enabled && running && !document.hidden;
      mix.current?.play(active.current);
    };
    sync();
    if (!enabled) return;
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [running, enabled]);

  return useMemo(() => ({
    output: () => active.current ? mix.current?.master : undefined,
    frame: (camera: Camera, people: readonly MuseumAudibleVisitor[]) => mix.current?.frame(camera, people, node, poseRef?.current),
  }), [node, poseRef]);
}
