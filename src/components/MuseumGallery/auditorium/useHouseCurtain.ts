import {createContext, useCallback, useEffect, useLayoutEffect, useMemo, useState, type RefObject} from 'react';
import type {MuseumPose,MuseumRuntimeNodeDefinition} from '../../../data/museum/museumWorldTypes';
import {initialPerformance,type Performance} from '../../../data/museum/museumRehearsal';
import {DebatePlayback} from './debatePlayback';
import {castKey,type Staging} from './actorTypes';
import {clearOfModerator,withCurtain} from './curtain';
import {SeatMotion,seatZone} from './rehearsalSeat';


type Zone=ReturnType<typeof seatZone>|SeatMotion['phase']|'settled';
type Cast='loading'|'ready'|'failed';
export const CurtainContext=createContext<ReturnType<typeof useHouseCurtain>['cue']>(null!);

function initialStaging():Staging {
  const id=new URLSearchParams(window.location.search).get('staging');
  return id==='walk'||id==='floor'||id==='voice'||id==='desk' ? id : 'chair';
}

export function useHouseCurtain(node:MuseumRuntimeNodeDefinition,pose:RefObject<MuseumPose>,reduce:boolean,active:boolean,quiet:boolean) {
  const inside=node.kind==='auditorium';
  const enabled=active && inside;
  const seat=useMemo(()=>new SeatMotion(),[inside]);
  const [zone,setZone]=useState<Zone>('away');
  const [cast,setCast]=useState<Cast>('loading');
  const [open,arrive]=useState(false);
  const [started,setStarted]=useState(false);
  const [audience]=useState(()=>new URLSearchParams(window.location.search).get('audience')!=='0');
  const [onStage,setOnStage]=useState(()=>initialPerformance(new URLSearchParams(window.location.search).get('debate')));
  const [staging,setStaging]=useState(initialStaging);
  const [roomReady,setRoomReady]=useState(false);
  const [level,setLevel]=useState(100);
  const [steady,setSteady]=useState(false);
  const [player,setPlayer]=useState<DebatePlayback>();
  // The next recording can buffer under a falling curtain, but the actors
  // stay in place until the house signals that the curtain is down.
  const show=player?.show??onStage;
  const changing=show!==onStage;
  const select=useCallback((next:Performance,position:Staging)=>{
    setStaging(position);
    if(next!==show){
      if(!player || castKey(next)===castKey(onStage))setOnStage(next);
      if(player){
        const replacement=new DebatePlayback(next,quiet);
        if(player.get().captions)replacement.toggleCaptions();
        replacement.prime();
        setPlayer(replacement);
      }
    }
    // Only amend direct links. Walking through the foyer keeps its route.
    const url=new URL(window.location.href);
    if(url.searchParams.has('debate')){
      url.searchParams.set('debate',next.id);
      url.searchParams.set('staging',position);
      window.history.replaceState(window.history.state,'',url);
    }
  },[show,player,quiet,onStage]);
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
  const raised=inside && started && cast==='ready' && !changing;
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
    if(changing && (!open || !inside)){
      setCast('loading');
      setOnStage(show);
    }
    if(!inside){setZone('away');setPlayer(undefined);setCast('loading');setStarted(false);arrive(false)}
  },[inside,open,show,changing]);
  useEffect(()=>()=>player?.dispose(),[player]);
  useEffect(()=>player?.setLevel(level),[player,level]);
  useEffect(()=>player?.setQuiet(quiet),[player,quiet]);
  useEffect(()=>{
    player?.setActive(enabled && open && raised);
  },[enabled,player,open,raised]);
  const cue=useMemo(()=>({show:onStage,staging,changing,raised,reduce,steady,paused:!active,arrive,inside,seat,update,
    player:changing?undefined:player,setCast,setRoomReady,open,
    audience:audience && !quiet}),
    [onStage,staging,changing,raised,reduce,steady,active,inside,seat,update,player,open,quiet,audience]);
  const definition=useMemo(()=>withCurtain(node,open && raised,started && staging==='floor'),
    [node,open,raised,started,staging]);
  const floorClear=!inside || clearOfModerator(pose.current,node.layout.playerRadius);
  return {definition,cue,select,show,floorClear,toggle,enabled,zone,cast,seated,action,started,player,setSteady,roomReady,level,setLevel};
}
