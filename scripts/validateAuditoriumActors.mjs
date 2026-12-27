import assert from 'node:assert/strict';
import {Group, Matrix4, Quaternion, Vector3} from 'three';
import {createServer} from 'vite';
import {readRig,surface} from './museumPersonTestRig.mjs';

const server=await createServer({
  configFile:false,appType:'custom',logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},
  optimizeDeps:{noDiscovery:true,include:[]},
});

try {
  globalThis.window={location:{search:''}};
  const component=n=>server.ssrLoadModule('/src/components/MuseumGallery/auditorium/'+n+'.ts');
  const {stageCast}=await component('actorTypes');
  const {stageY,house}=await server.ssrLoadModule('/src/data/museum/museumAuditorium.ts');
  const {stageMotion}=await component('stageMotion');
  const parent=new Group();
  parent.rotation.y=Math.PI/2;
  parent.position.set(17,0,-28);
  parent.updateMatrixWorld(true);
  const poses=['offer','question','weigh','heart','cut','pinch','count','sweep','both'];
  const point=new Vector3(), axis=new Vector3(), rotation=new Quaternion();
  const mm=x=>(x*1000).toFixed(1);
  const actors=[];
  for(const [side,[name,rig]] of stageCast.entries()){
    const root=new Group(),{scene}=await readRig('models/'+name);
    const {animations}=await readRig('motion/'+rig);
    root.add(scene);
    parent.add(root);
    const bone=n=>scene.getObjectByName('Bip01_'+n);
    const expression=new Vector3(),head=bone('Head'),eye=bone('LEye');
    const animate=stageMotion({scene,root,head,expression,ground(){}},animations,side);
    const sign=side?1:-1;
    const local=new Matrix4().makeRotationY(sign*.31)
      .multiply(new Matrix4().makeTranslation(-sign*house.lectern,-stageY,-house.lecternV))
      .multiply(parent.matrixWorld.clone().invert());
    const samples=['L','R'].map(arm=>surface(scene,new RegExp(arm+'_(Hand|Forearm|Finger)')));
    const soles=surface(scene,/Foot|Toe/);
    const wrist=['L','R'].map(arm=>bone(arm+'_Hand'));
    let lowest=Infinity, highest=-Infinity, farthest=0, clearance=Infinity, lamp=Infinity;
    let time=0;
    function pose(talking,elapsed,turn,direction,reduce=false){
      const envelope=.71+.24*Math.cos(20*elapsed);
      animate(time,1/24,talking,envelope,turn,elapsed,reduce,direction);
      time+=1/24;
      parent.updateMatrixWorld(true);
      assert.equal(expression.z,talking?envelope*.73:0);
      assert(head.matrixWorld.elements.every(Number.isFinite));
    }
    function check(rest){
      for(const sample of samples){
        const gap=sample(p=>{
          // Inverse of the inclined desktop transform in lecterns.ts.
          const {x,y,z}=p.applyMatrix4(local);
          const v=.97*z+.243*(y-1.087);
          const depth=.97*(y-1.087)-.243*z;
          const bookStop=Math.max(depth-.1105,Math.abs(v+.293)-.0125,Math.abs(x)-.356);
          const leather=Math.max(depth-.0715,Math.abs(v)-.275,Math.abs(x)-.418);
          const desk=Math.max(depth-.0425,Math.abs(v)-.32,Math.abs(x)-.464);
          lamp=Math.min(lamp,Math.max(Math.abs(x)-.34,Math.abs(y-1.343)-.045,Math.abs(z-.077)-.052));
          clearance=Math.min(clearance,leather,bookStop,desk);
          return leather;
        });
        if(rest)farthest=Math.max(farthest,gap);
      }
    }

    const peaks=[];
    for(const [turn,kind] of poses.entries()){
      const direction={focus:turn%2?'house':'partner',gestures:[[1,kind,.4]]};
      let peak=0;
      for(let frame=0;frame<72;frame++){
        pose(true,frame/24,turn,direction);
        check(frame===0||frame>60);
        if(frame>=24 && frame<=32)for(const hand of wrist){
          peak=Math.max(peak,hand.getWorldPosition(point).applyMatrix4(local).y);
        }
        if(frame%12===0){
          const sole=soles(p=>p.y-stageY);
          lowest=Math.min(lowest,sole);
          highest=Math.max(highest,sole);
        }
      }
      peaks.push(+peak.toFixed(3));
    }
    for(const kind of ['nod','agree','doubt','consider']){
      for(let frame=0;frame<48;frame++){
        pose(false,frame/24,4,{replies:[[.14,kind]]});
        check(true);
      }
    }
    pose(true,1,4,{gestures:[[1,'both']]});
    pose(false,0,5,{});
    assert(wrist.some(hand=>hand.getWorldPosition(point).applyMatrix4(local).y>1.35),'hand snapped down on interruption');
    for(let f=1;f<=18;f++)pose(false,f/24,5,{});
    check(true);
    pose(true,1,4,{gestures:[[1,'both']]},true);
    check(true);
    // Let the last nod and downward glance settle before measuring gaze.
    for(let frame=0;frame<48;frame++)pose(false,frame/24,4,{});
    actors.push({eye,name});
    console.log(name,'mm on sloped lectern, max gap',mm(farthest),'minimum clearance',mm(clearance),'lamp',
      mm(lamp),'soles',mm(lowest),mm(highest),'peaks m',peaks);
    assert(peaks.every(h=>h>1.35),'missing gesture');
    assert(farthest<.003,'hands hovering over leather');
    assert(clearance>-.002,'hand clipping desk or book stop');
    assert(lamp>.015,'hand too close to shade');
    assert(lowest>-.002 && highest<.004,'feet off stage');
  }
  for(const [i,{eye,name}] of actors.entries()){
    const target=actors[1-i].eye.getWorldPosition(new Vector3()).sub(eye.getWorldPosition(point));
    const sight=axis.set(1,0,0).applyQuaternion(eye.getWorldQuaternion(rotation));
    const degrees=target.angleTo(sight)*180/Math.PI;
    console.log(name,'partner gaze error',degrees.toFixed(2),'degrees');
    assert(degrees<1,'missed listener');
  }
} finally {
  delete globalThis.window;
  await server.close();
}
