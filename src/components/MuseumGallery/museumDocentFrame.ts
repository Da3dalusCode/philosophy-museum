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
  /** A long-visit listener is following a person, rather than reading or walking. */
  attending?: boolean;
  subject?: [number, number, number];
  gesture: number;
  badge?: number;
  answering?: boolean;
  exchange?: number;
  greeting?: number;
  mouth: number;
  speaking: boolean;
  /** Position in the current voice take. It may differ from time at this stop. */
  firstLine?: number;
  spokenStop?: string;
  spokenTime?: number;
  turn: number;
};

export type MuseumDocentFrame = {
  time: number;
  /** Keep the group in place while the gallery clock continues to run. */
  holding?: boolean;
  /** Focus on the small reproduction at the end of the welcome. */
  poster?: number;
  /** The welcome photograph still covers the first live frame. */
  preparing?: boolean;
  /** Is every frame actually being requested, rather than a timed redraw? */
  continuousDraw?: boolean;
  tourId?: string;
  exhibit?: string;
  seconds?: number;
  /** Approach a framed detail during the final steps, before speech. */
  incomingLens?: number;
  /** The guide and two speaking guests lead. Additional listeners follow. */
  actors: [MuseumEscortActor, MuseumEscortActor, MuseumEscortActor, ...MuseumEscortActor[]];
  ready: boolean;
};
