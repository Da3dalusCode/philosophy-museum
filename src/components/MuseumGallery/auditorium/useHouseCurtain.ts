import {createContext, useCallback, useEffect, useLayoutEffect, useMemo, useState, type RefObject} from 'react';
import type {MuseumPose,MuseumRuntimeNodeDefinition} from '../../../data/museum/museumWorldTypes';
import {initialPerformance} from '../../../data/museum/museumRehearsal';
import {DebatePlayback} from './debatePlayback';
import {withCurtain} from './curtain';
import {SeatMotion,seatZone} from './rehearsalSeat';


type Zone=ReturnType<typeof seatZone>|SeatMotion['phase']|'settled';
type Cast='loading'|'ready'|'failed';
export const CurtainContext=createContext<ReturnType<typeof useHouseCurtain>['cue']>(null!);

export function useHouseCurtain(node:MuseumRuntimeNodeDefinition,pose:RefObject<MuseumPose>,reduce:boolean,active:boolean,quiet:boolean) {
  const inside=node.kind==='auditorium';
  const enabled=active && inside;
  const seat=useMemo(()=>new SeatMotion(),[inside]);
  const [zone,setZone]=useState<Zone>('away');
  const [cast,setCast]=useState<Cast>('loading');
  const [open,arrive]=useState(false);
  const [started,setStarted]=useState(false);
  const [audience]=useState(()=>new URLSearchParams(window.location.search).get('audience')!=='0');
  const [show,select]=useState(()=>initialPerformance(new URLSearchParams(window.location.search).get('debate')));
  const [player,setPlayer]=useState<DebatePlayback>();
  const update=useCallback((p:MuseumPose,dt:number)=>{
    const changed=seat.step(p,dt,reduce);
    const next=seat.phase==='walking'?seat.approach(p):seat.settled?'settled':seat.phase;
    if(next!==zone){
      setZone(next);
      // The first settled seat starts a performance for this visit to the hall.
      if(next==='settled')setStarted(true);
    }
    return changed;
  },[seat,reduce,zone]);
  const seated=zone==='seated'||zone==='settled';
  const raised=inside && started && cast==='ready';
  const action=enabled && (zone==='near'||seated);
  const toggle=useCallback(()=>{
    if(!action)return;
    if(seated){
      if(!started)setPlayer(undefined);
      seat.stand();
      setZone('leaving');
    }else{
      seat.sit(pose.current);
      if(seat.phase!=='entering')return;
      if(!player){
        const next=new DebatePlayback(show,quiet);
        next.prime();
        setPlayer(next);
      }
      setZone('entering');
    }
  },[action,seated,seat,pose,player,quiet,started,show]);

  useLayoutEffect(()=>{
    if(!inside){setZone('away');setPlayer(undefined);setCast('loading');setStarted(false);arrive(false)}
  },[inside]);
  useEffect(()=>()=>player?.dispose(),[player]);
  useEffect(()=>player?.setQuiet(quiet),[player,quiet]);
  useEffect(()=>{
    player?.setActive(enabled && open && raised);
  },[enabled,player,open,raised]);
  const cue=useMemo(()=>({show,raised,reduce,paused:!active,arrive,inside,seat,update,player,setCast,open,
    audience:audience && !quiet}),
    [show,raised,reduce,active,inside,seat,update,player,open,quiet,audience]);
  const definition=useMemo(()=>withCurtain(node,open && raised),[node,open,raised]);
  return {definition,cue,select,show,toggle,enabled,zone,cast,seated,action,started,player};
}
