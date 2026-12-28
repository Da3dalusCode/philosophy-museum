import {useContext,useEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import type {Group} from 'three';
import {portraitFor} from './portraits';
import audienceUrl from '../../../assets/museum/people/crowd.bin?url';
import {CurtainContext} from './useHouseCurtain';
import {loadCrowd} from './crowdMeshes';
import type {HouseLighting} from './houseLighting';

// Keep the audience off the critical path to curtain-up. A change of
// performance can recast the occupied seats without another download.
export function Spectators({lights}:{lights:HouseLighting}){
  const {show,player,staging,reduce,paused}=useContext(CurtainContext);
  const group=useRef<Group>(null);
  const crowd=useRef<Awaited<ReturnType<typeof loadCrowd>>|null>(null);
  const cast=useRef(show.cast);
  const invalidate=useThree(s=>s.invalidate);
  useEffect(()=>{
    cast.current=show.cast;
    crowd.current?.cast(show.cast.map(guest=>portraitFor(guest.model[0]).source));
    invalidate();
  },[invalidate,show.cast]);
  useEffect(()=>{
    const request=new AbortController();
    void loadCrowd(audienceUrl,lights.houseDim,request.signal).then(guests=>{
      if(request.signal.aborted)return guests.dispose();
      crowd.current=guests;
      guests.cast(cast.current.map(guest=>portraitFor(guest.model[0]).source));
      group.current!.add(guests.group);
      invalidate();
    }).catch(()=>{ /* Missing spectators must never hold up the performance. */ });
    return ()=>{
      request.abort();
      crowd.current?.dispose();
      crowd.current=null;
    };
  },[invalidate,lights]);
  useFrame(({camera})=>{
    const guests=crowd.current;
    if(!guests)return;
    if(!paused||reduce)guests.cue(player,staging==='floor',reduce,lights.cast);
    guests.update(camera);
  });
  return <group ref={group}/>;
}
