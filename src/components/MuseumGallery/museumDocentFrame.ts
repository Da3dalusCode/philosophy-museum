/** Shared by the player rig and the touring actors. World metres,
 * Y up. Positive yaw turns a person from +Z toward +X. */
export type MuseumEscortActor = {
  x: number;
  z: number;
  yaw: number;
  speed: number;
  distance: number;
  legLength?: number;
  turnPhase?: number;
  focus: [number, number, number];
  subject?: [number, number, number];
  gesture: number;
  badge?: number;
  answering?: boolean;
  exchange?: number;
  greeting?: number;
  mouth: number;
  speaking: boolean;
  turn: number;
};

export type MuseumDocentFrame = {
  time: number;
  tourId?: string;
  exhibit?: string;
  seconds?: number;
  /** The guide and two speaking guests lead. Longer walks add four listeners. */
  actors: [MuseumEscortActor, MuseumEscortActor, MuseumEscortActor, ...MuseumEscortActor[]];
  ready: boolean;
};
