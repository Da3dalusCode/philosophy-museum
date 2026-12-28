import {useContext,useEffect,useLayoutEffect,useMemo,useRef,useState,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Color,DoubleSide,Group,InstancedMesh,Matrix4,Mesh,Vector3} from 'three';
import type {MuseumRuntimeNodeDefinition} from '../../../data/museum/museumWorldTypes';
import {atriumFinish} from '../museumAtriumSurface';
import {soundLock,canSeeHouse,nearHouse,behindScreen} from './foyer';
import type {Section} from './craft';
import {unpack} from './packing';
import {houseFinish} from './finish';
import {HouseLighting} from './houseLighting';
import {wovenFinishes} from './fabric';
import {CurtainContext} from './useHouseCurtain';
import {Spectators} from './Spectators';
import {Performers} from './Performers';
import {reeve} from './rigging';
import {guardGlass,paneName} from './guards';
import {house as h} from '../../../data/museum/museumAuditorium';
import {DoorContext} from './useHouseDoors';
import {prepareShadow,stageBuffers} from './admission';
import {doorLeaf} from './doorJoinery';

type HouseData={parts:Section[];pixels:Uint8Array};

function prepareHouse() {
  return new Promise<HouseData>((resolve,reject)=>{
    const worker=new Worker(new URL('./assembly.worker.ts',import.meta.url),{type:'module'});
    worker.onmessage=({data})=>{
      worker.terminate();
      resolve({parts:unpack(data),pixels:data.pixels});
    };
    worker.onerror=e=>{
      worker.terminate();
      reject(e);
    };
  }).catch(async()=>{
    const [assembly,art]=await Promise.all([import('./assembly'),import('./embroidery')]);
    return {parts:assembly.buildHouse(),pixels:art.paintValance()};
  });
}

function mount({parts,pixels}:HouseData, lift:{value:number}, lights:HouseLighting) {
  const group=new Group(), finish=houseFinish(lift,lights), cloth=wovenFinishes(pixels,lights,lift), glass=guardGlass();
  // compileAsync tracks one program per material. Instanced sections
  // need their own finish so both shader variants are ready on reveal.
  const repeated=houseFinish(lift,lights);
  group.name='Grand Auditorium';
  const m=new Matrix4(), scale=new Vector3(), light=new Color();
  for (const {name,geometry,copies} of parts) {
    if(!copies) {
      const mesh=new Mesh(geometry,name==='Lambrequin'?cloth.valance:name==='House curtain'?cloth.drop:finish);
      mesh.name=name;
      group.add(mesh);
      continue;
    }
    const mesh=new InstancedMesh(geometry,name===paneName?glass:repeated,copies.length);
    mesh.name=name;
    // The enclosing box of opposite banks can span the entire stage.
    // Let the museum check the individual bounds before drawing a batch.
    mesh.userData.auditoriumBank=true;
    copies.forEach(({x,y,z,yaw=0,size=1,light:q=1},i)=>{
      mesh.setMatrixAt(i,m.makeRotationY(yaw).scale(scale.setScalar(size)).setPosition(x,y,z));
      mesh.setColorAt(i,light.setRGB(q,q,q));
    });
    mesh.computeBoundingSphere();
    mesh.computeBoundingBox();
    group.add(mesh);
  }
  return {group,free(){
    finish.dispose();
    repeated.dispose();
    glass.dispose();
    cloth.free();
    for(const child of group.children) if(child instanceof InstancedMesh) child.dispose();
    for(const g of new Set(parts.map(p=>p.geometry))) g.dispose();
  }};
}

function House({promise,ready}:{promise:Promise<HouseData>;ready:RefObject<boolean>}) {
  const [model,setModel]=useState<Group>();
  const {raised,reduce,paused,arrive,inside,audience,changing,player,steady,setRoomReady}=useContext(CurtainContext);
  const lights=useMemo(()=>new HouseLighting(),[]);
  const invalidate=useThree(s=>s.invalidate);
  const gl=useThree(s=>s.gl);
  const camera=useThree(s=>s.camera);
  const scene=useThree(s=>s.scene);
  const lift=useRef({value:Number(raised)});
  const rig=useRef<ReturnType<typeof reeve>|null>(null);
  const staging=useRef<ReturnType<typeof stageBuffers>|null>(null);
  const stagedFrame=useRef(-1);
  useLayoutEffect(()=>{
    if(!model)return;
    staging.current=stageBuffers(model);
    stagedFrame.current=-1;
    invalidate();
    return ()=>{
      staging.current?.restore();
      staging.current=null;
      ready.current=false;
      setRoomReady(false);
    };
  },[model,ready,invalidate,setRoomReady]);
  useLayoutEffect(()=>{
    const mesh=model?.getObjectByName('House curtain');
    if(!(mesh instanceof Mesh))return;
    const cloth=reeve(mesh.geometry);
    rig.current=cloth;
    return ()=>{cloth.release();rig.current=null};
  },[model]);
  useLayoutEffect(()=>{
    if(!rig.current)return;
    if(reduce)lift.current.value=Number(raised);
    rig.current.move(lift.current.value);
    if(lift.current.value===Number(raised))arrive(raised);
    else if(!paused)invalidate();
  },[raised,reduce,paused,arrive,model,invalidate]);
  useLayoutEffect(()=>invalidate(),[steady,reduce,player,paused,invalidate]);
  useFrame((_,dt)=>{
    if(staging.current && model){
      // Keep the current upload batch exposed if the GPU queue deferred
      // that frame. Advancing now would hide it before Three saw it.
      if(stagedFrame.current===gl.info.render.frame){invalidate();return}
      stagedFrame.current=gl.info.render.frame;
      if(staging.current.advance()){
        // The parent checks readiness on the next tick. Keep the model
        // hidden for this frame regardless of callback ordering.
        model.visible=false;
        staging.current=null;
        ready.current=true;
        setRoomReady(true);
      }
      invalidate();
    } else if(model) model.visible=true;
    if(!paused && lights.cue(dt,raised,changing,steady||reduce,player))invalidate();
    const target=Number(raised);
    if(!rig.current||paused||lift.current.value===target)return;
    const distance=Math.min(dt,.1)/(changing ? 2 : 5.8);
    lift.current.value=target?Math.min(1,lift.current.value+distance):Math.max(0,lift.current.value-distance);
    rig.current.move(lift.current.value);
    if(lift.current.value===target)arrive(raised);
    else invalidate();
  });
  useEffect(()=>{
    let active=true, mounted:ReturnType<typeof mount>|undefined;
    const shadow=prepareShadow(gl,camera,scene);
    promise.then(async parts=>{
      if(!active)return;
      const house=mount(parts,lift.current,lights);
      // Keep the leaves shut while parallel links finish. Three polls
      // these materials, so don't dispose them mid-link on a map jump.
      if(gl.extensions.has('KHR_parallel_shader_compile')){
        await Promise.all([shadow?.linked,gl.compileAsync(house.group,camera,scene).catch(()=>undefined)]);
      }
      if(!active){house.free();return}
      mounted=house;
      setModel(house.group);
    });
    return ()=>{
      active=false;
      mounted?.free();
      if(shadow) void shadow.linked.then(shadow.dispose);
    };
  },[promise,gl,camera,scene,lights]);
  return model ? <>
    <primitive object={model}/>
    {inside && <Performers lift={lift.current} lights={lights}/>}
    {inside && audience && <Spectators lights={lights}/>}
  </> : null;
}

export function MuseumAuditorium({node,resident}:{node:MuseumRuntimeNodeDefinition;resident:boolean}) {
  const screen=useMemo(soundLock,[]);
  const leaf=useMemo(doorLeaf,[]);
  useEffect(()=>()=>{screen.dispose();leaf.dispose()},[screen,leaf]);
  const {drive,status,publish,paused,reduce}=useContext(DoorContext)!;
  const left=useRef<Mesh>(null),right=useRef<Mesh>(null),vestibule=useRef<Mesh>(null);
  const details=useRef<Group>(null);
  const ready=useRef(false);
  const house=useRef<Promise<HouseData>|null>(null);
  const [near,setNear]=useState(false);
  const invalidate=useThree(s=>s.invalidate);
  useLayoutEffect(()=>invalidate(),[invalidate,status,paused,reduce]);
  useFrame(({camera},dt)=>{
    const u=node.worldTransform.z-camera.position.z;
    const v=camera.position.x-node.worldTransform.x;
    const inside=resident && v<h.halfLength;
    const close=resident && (drive.admitting || nearHouse(u,v,near));
    if(!resident) house.current=null;
    if(!close) drive.reset();
    else if(!paused && drive.step(u,v,camera.position.y,dt,ready.current,reduce)) invalidate();
    if(status!==drive.status) publish(drive.status);
    if(left.current && right.current){
      left.current.position.x=h.door-drive.offset;
      right.current.position.x=h.door+drive.offset;
    }
    // A closed pair masks even the oblique sightline from the shop. Keep
    // the original residency limits and reuse the assembly on a return.
    const approach=close && (inside || drive.status!=='closed' || near);
    if(approach!==near){
      if(approach) house.current??=prepareHouse();
      setNear(approach);
    }
    const exposed=inside || drive.offset>0;
    if(vestibule.current) vestibule.current.visible=exposed;
    if(details.current){
      details.current.visible=!ready.current || (exposed && canSeeHouse(u,v));
      if(ready.current && details.current.visible){
        const model=details.current.children[0];
        for(const mesh of model?.children ?? []){
          if(!(mesh instanceof Mesh)) continue;
          const bounds=mesh instanceof InstancedMesh ? mesh.boundingBox : mesh.geometry.boundingBox;
          mesh.visible=!bounds || !behindScreen(bounds,u,v,camera.position.y);
        }
      }
    }
  });
  return <group rotation={[0,Math.PI/2,0]}>
    <mesh ref={left} name="Auditorium left door" geometry={leaf} position={[h.door,0,h.halfLength]} scale={[-1,1,1]}>
      <meshBasicMaterial vertexColors toneMapped={false} side={DoubleSide} {...atriumFinish}/>
    </mesh>
    <mesh ref={right} name="Auditorium right door" geometry={leaf} position={[h.door,0,h.halfLength]}>
      <meshBasicMaterial vertexColors toneMapped={false} side={DoubleSide} {...atriumFinish}/>
    </mesh>
    <mesh ref={vestibule} name="Auditorium vestibule" geometry={screen}>
      <meshBasicMaterial vertexColors toneMapped={false} side={DoubleSide} {...atriumFinish}/>
    </mesh>
    <group ref={details} visible={false}>{near && house.current && <House promise={house.current} ready={ready}/>}</group>
  </group>;
}
