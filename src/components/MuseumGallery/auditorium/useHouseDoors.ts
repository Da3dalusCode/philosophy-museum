import {createContext, useCallback, useMemo, useState} from 'react';
import type {MuseumRuntimeNodeDefinition} from '../../../data/museum/museumWorldTypes';
import {AuditoriumDoors, type DoorStatus} from './doors';

export const DoorContext = createContext<{
  drive: AuditoriumDoors;
  status: DoorStatus;
  publish: (status:DoorStatus) => void;
  paused: boolean;
  reduce: boolean;
} | null>(null);

export function useHouseDoors(node:MuseumRuntimeNodeDefinition, reduce:boolean, active:boolean) {
  const [drive] = useState(() => new AuditoriumDoors());
  const [status,publish] = useState<DoorStatus>('closed');
  const enter = useCallback(() => {
    drive.enter();
    publish(drive.status);
  },[drive]);
  const cue = useMemo(() => ({drive,status,publish,paused:!active,reduce}),[drive,status,active,reduce]);
  const definition = useMemo(() => drive.withColliders(node),[drive,node]);
  return {definition,cue,enter};
}
