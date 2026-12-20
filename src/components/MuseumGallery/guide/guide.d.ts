import type {Group, Vector3} from 'three';
import type {MuseumEscortActor} from '../museumDocentFrame';

export function fitGuide(scene: Group, model: Group, expression: Vector3, coverage: {value: number}): {
  animate(actor: MuseumEscortActor, time: number, still: boolean, rest: number): void;
  dispose(): void;
};
