import {useCallback, useEffect, useLayoutEffect, useMemo} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {Float32BufferAttribute, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Texture, Vector3} from 'three';
import {MUSEUM_SCENE_IMAGE_PLANE_Z, museumPrintArea} from '../../data/museum/museumMediaPolicy';
import type {MuseumSupplementalExhibitLayout} from '../../data/museum/museumWorldTypes';
import {makeRaphaelReels} from './museumRaphaelReels';
import {registerMuseumInstrument, updateMuseumInstrument, type InstrumentAction} from './museumInstrumentExperience';
import {guidedReels, mountLongDisplay, raphaelTurn as duration} from './museumLongVisitDisplays';
import type {MuseumDocentFrame} from './museumDocentFrame';
import {MuseumInteractionMaterial} from './MuseumInteractionMaterial';
import {raphaelTile} from './museumRaphaelStudy';
import {ease} from './museumDocentPath';
import detailUrl from '../../assets/museum/raphael-detail.webp?url';

const id='greek-philosophy-reception';
// Covers both knobs from the farthest portrait arrival.
const reelRange=8;

type DetailLevel = {width:number; height:number};

// One registered tile from the original CC0 Wilfredor photo, between the
// regular print and the actual moving threads. Keep the uninterrupted base
// image in place for small texture budgets and failed/late requests.
function RaphaelDetail({level,print}: {level:DetailLevel; print:ReturnType<typeof museumPrintArea>}) {
  const {gl,invalidate}=useThree();
  const tile=useMemo(()=>{
    const {left,top,width,height}=raphaelTile;
    const geometry=new PlaneGeometry(print.width*width/1280,print.height*height/870,24,24);
    const uv=geometry.getAttribute('uv');
    const colors=[];
    // A rectangular patch is obvious partway through the push. Fade over
    // a broad oval around the two faces and a second one over the steps.
    for (let i=0; i<uv.count; i++) {
      const u=uv.getX(i),v=uv.getY(i);
      const pair=2*Math.hypot(u-.5,v-.5);
      const steps=Math.hypot((left+width*u-733)/139,(top+height*(1-v)-687)/97);
      colors.push(1,1,1,1-ease(Math.min(pair,steps),.47,1));
    }
    geometry.setAttribute('color',new Float32BufferAttribute(colors,4));
    const mesh=new Mesh(geometry,new MeshBasicMaterial({
      vertexColors:true,toneMapped:false,transparent:true,depthWrite:false,
    }));
    mesh.name='Raphael · Plato and Aristotle';
    mesh.visible=false;
    mesh.position.set(((left+width/2)/1280-.5)*print.width,
      (.5-(top+height/2)/870)*print.height+print.offsetY,.0015);
    mesh.raycast=()=>{};
    return mesh;
  },[print]);
  useEffect(()=>()=>{tile.geometry.dispose();tile.material.dispose();},[tile]);
  useLayoutEffect(()=>{
    if (typeof createImageBitmap!=='function') return;
    const abort=new AbortController();
    const {signal}=abort;
    let pixels:ImageBitmap|undefined;
    async function load() {
      const response=await fetch(detailUrl,{signal});
      if (!response.ok) return;
      const bitmap=await createImageBitmap(await response.blob(),{
        imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none',
        resizeWidth:level.width,resizeHeight:level.height,resizeQuality:'high',
      });
      if (signal.aborted || bitmap.width!==level.width || bitmap.height!==level.height) {
        bitmap.close();
        return;
      }
      pixels=bitmap;
      const map=new Texture(bitmap);
      map.colorSpace=SRGBColorSpace;
      map.name=detailUrl;
      map.needsUpdate=true;
      // Queue the upload during the stationary wide shot, before the push.
      gl.initTexture(map);
      tile.material.map=map;
      tile.material.needsUpdate=true;
      invalidate();
    }
    void load().catch(()=>{ /* Ordinary print stays mounted. */ });
    return ()=>{
      abort.abort();
      tile.visible=false;
      tile.material.map?.dispose();
      tile.material.map=null;
      pixels?.close();
    };
  },[tile,level,gl,invalidate]);
  useFrame(({camera})=>{
    tile.material.opacity=ease(camera.zoom,1.1,2.8);
    tile.visible=!!tile.material.map && tile.material.opacity>0;
  });
  return <primitive object={tile}/>;
}

export default function MuseumRaphaelCase({running,reduced,anchor,tour,level}: {
  running:boolean; reduced:boolean; anchor:MuseumSupplementalExhibitLayout; tour?:MuseumDocentFrame;
  level?:DetailLevel;
}) {
  const invalidate=useThree(state=>state.invalidate);
  const mount=anchor.mediaMount;
  const print=useMemo(()=>museumPrintArea(mount,anchor.label),[mount,anchor.label]);
  const model=useMemo(()=>makeRaphaelReels(print),[print]);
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
      if (running && tour.exhibit===id) model.sample(...guidedReels(tour.seconds ?? 0,reduced),ease(camera.zoom,1.2,4));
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
    {tour && level && <RaphaelDetail level={level} print={print}/>}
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
