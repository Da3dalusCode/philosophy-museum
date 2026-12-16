import {useCallback, useEffect, useLayoutEffect, useMemo} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {Vector3} from 'three';
import {MUSEUM_SCENE_IMAGE_PLANE_Z, museumPrintArea} from '../../data/museum/museumMediaPolicy';
import type {MuseumSupplementalExhibitLayout} from '../../data/museum/museumWorldTypes';
import {makeRaphaelReels} from './museumRaphaelReels';
import {registerMuseumInstrument, updateMuseumInstrument, type InstrumentAction} from './museumInstrumentExperience';
import {guidedReels, mountLongDisplay, raphaelTurn as duration} from './museumLongVisitDisplays';
import type {MuseumDocentFrame} from './museumDocentFrame';
import {MuseumInteractionMaterial} from './MuseumInteractionMaterial';

const id='greek-philosophy-reception';
// Covers both knobs from the farthest portrait arrival.
const reelRange=8;

export default function MuseumRaphaelCase({running,reduced,anchor,tour}: {
  running:boolean; reduced:boolean; anchor:MuseumSupplementalExhibitLayout; tour?:MuseumDocentFrame;
}) {
  const invalidate=useThree(state=>state.invalidate);
  const mount=anchor.mediaMount;
  const model=useMemo(()=>makeRaphaelReels(museumPrintArea(mount,anchor.label)),[mount,anchor.label]);
  const stage=useMemo(()=>({from:0,to:0,time:duration,eye:new Vector3(),paused:true}),[]);
  useEffect(()=>()=>model.dispose(),[model]);
  const publish=useCallback(()=>{
    updateMuseumInstrument(id,{phase:stage.time<duration ? 'playing' : 'waiting',
      step:stage.to,reduced,sound:false,quiet:true});
  },[stage,reduced]);
  const advance=useCallback((action:InstrumentAction)=>{
    if (action!=='play'||!running) return;
    if (stage.time<duration) {
      stage.time=duration;
    } else {
      stage.from=stage.to;
      stage.to=(stage.to+1)%4;
      stage.time=reduced ? duration : 0;
    }
    model.sample(stage.from,stage.to,stage.time/duration);
    publish();
    invalidate();
  },[running,reduced,model,stage,publish,invalidate]);
  useLayoutEffect(()=>{
    if (!tour) return;
    stage.from=stage.to=0;
    stage.time=duration;
    model.sample(0,0,1);
    return mountLongDisplay('first-02');
  },[tour,stage,model]);
  useLayoutEffect(()=>{
    if (tour) return;
    const release=registerMuseumInstrument(id,advance);
    stage.paused=true;
    if (reduced) stage.time=duration;
    if (stage.time===duration) model.sample(stage.to,stage.to,1);
    publish();
    return release;
  },[advance,publish,stage,model,reduced,tour]);

  useFrame(({camera},dt)=>{
    if (tour) {
      if (running && tour.exhibit===id) model.sample(...guidedReels(tour.seconds ?? 0,reduced));
      return;
    }
    if (!running || (stage.to===0 && stage.time===duration)) return;
    // On leaving the bay, rewind the reels. A reader or pause leaves
    // them exactly where the visitor put them.
    const eye=model.root.worldToLocal(stage.eye.copy(camera.position));
    if (eye.z<0 || eye.lengthSq()>reelRange*reelRange) {
      stage.from=stage.to=0;
      stage.time=duration;
      model.sample(0,0,1);
      publish();
    } else if (stage.time<duration) {
      stage.time=Math.min(duration,stage.time+(stage.paused ? 0 : Math.min(.06,dt)));
      stage.paused=false;
      model.sample(stage.from,stage.to,stage.time/duration);
      if(stage.time===duration)publish();
      else invalidate();
    }
  });
  const [x,y,z]=mount.position;
  return <group position={[x,y,z+MUSEUM_SCENE_IMAGE_PLANE_Z]}>
    <primitive object={model.root}/>
    {!tour && [-1,1].map(side=><mesh key={side} userData={{instrumentHandle:id,handleRange:reelRange}} position={[side*1.465,-1.435,.17]} onClick={e=>{
      if (e.delta>7 || e.distance>reelRange || e.eventObject.worldToLocal(e.ray.origin.clone()).z<0) return;
      e.stopPropagation();
      advance('play');
    }}>
      <planeGeometry args={[.34,.34]}/>
      <MuseumInteractionMaterial/>
    </mesh>)}
  </group>;
}
