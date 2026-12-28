import assert from 'node:assert/strict';
import {Group, Matrix4, Quaternion, Vector3} from 'three';
import {createServer} from 'vite';
import {readRig,surface} from './museumPersonTestRig.mjs';
import {checkModerator} from './checkAuditoriumModerator.mjs';

const server=await createServer({
  configFile:false,appType:'custom',logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},
  optimizeDeps:{noDiscovery:true,include:[]},
});

try {
  globalThis.window={location:{search:''}};
  const component=n=>server.ssrLoadModule('/src/components/MuseumGallery/auditorium/'+n+'.ts');
  const {stageCast}=await component('actorTypes');
  const {portraitFor,sculptPortrait}=await component('portraits');
  const {wardrobeFor}=await component('actorCostume');
  const {performances}=await server.ssrLoadModule('/src/data/museum/museumRehearsal.ts');
  const {stageY,house}=await server.ssrLoadModule('/src/data/museum/museumAuditorium.ts');
  const {stageMotion}=await component('stageMotion');
  const parent=new Group();
  parent.rotation.y=Math.PI/2;
  parent.position.set(17,0,-28);
  parent.updateMatrixWorld(true);
  const poses=['offer','question','weigh','heart','cut','pinch','count','sweep','both'];
  const point=new Vector3(), axis=new Vector3(), rotation=new Quaternion();
  const mm=x=>(x*1000).toFixed(1);
  // One full rehearsal for each distinct pair, including the original cuts.
  const pairs=[stageCast,...performances.map(show=>show.cast.map(c=>c.model))];
  const seen=new Set(),roles=new Map(),shapes=new Set();
  for(const {cast} of performances)for(const {name,model} of cast){
    if(roles.has(model[0]))assert.equal(roles.get(model[0]),name,'Reused guest model');
    roles.set(model[0],name);
  }
  assert.equal(roles.size,14);
  for(const pair of pairs) {
    const key=JSON.stringify(pair.map(p=>p[0]));
    if(seen.has(key))continue;
    seen.add(key);
    const actors=[];
    for(const [side,[role,rig]] of pair.entries()){
      const {source:name}=portraitFor(role);
      const root=new Group(),{scene}=await readRig('models/'+name);
      const wardrobe=wardrobeFor(name);
      if(wardrobe)wardrobe.fit(scene,(await readRig('models/'+wardrobe.name)).scene);
      sculptPortrait(scene,role);
      scene.traverse(mesh=>{
        if(!mesh.isSkinnedMesh || !mesh.material.name.endsWith('_head'))return;
        const vertices=mesh.geometry.attributes.position;
        const shape=Array.from(vertices.array);
        assert(shape.every(Number.isFinite));
        const key=JSON.stringify(shape);
        assert(!shapes.has(key),'Identical heads on stage '+role);
        shapes.add(key);
      });
      const {animations}=await readRig('motion/'+rig);
      root.add(scene);
      parent.add(root);
      const bone=n=>scene.getObjectByName('Bip01_'+n);
      const expression=new Vector3(),head=bone('Head'),eye=bone('LEye');
      const animate=stageMotion({scene,root,head,expression,ground(){}},animations,side,name);
      const sign=side?1:-1;
      const local=new Matrix4().makeRotationY(sign*.31)
        .multiply(new Matrix4().makeTranslation(-sign*house.lectern,-stageY,-house.lecternV))
        .multiply(parent.matrixWorld.clone().invert());
      const samples=['L','R'].map(arm=>surface(scene,new RegExp(arm+'_(Hand|Forearm|Finger)')));
      const soles=surface(scene,/Foot|Toe/);
      const wrist=['L','R'].map(arm=>bone(arm+'_Hand'));
      let lowest=Infinity, highest=-Infinity, farthest=0, clearance=Infinity, lamp=Infinity;
      let time=0,grille=Infinity;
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
            grille=Math.min(grille,Math.hypot(x-sign*.024,y-1.427,z+.131)-.036);
            lamp=Math.min(lamp,Math.max(Math.abs(x)-.34,Math.abs(y-1.28)-.045,Math.abs(z-.077)-.052));
            clearance=Math.min(clearance,leather,bookStop,desk);
            return leather;
          });
          if(rest)farthest=Math.max(farthest,gap);
        }
      }

      const arrive=(t,reduce=false)=>{
        animate(t,1/24,false,0,0,t,reduce,{},undefined,0,1);
        parent.updateMatrixWorld(true);
      };
      const mark=root.position.clone();
      for(const reduced of [false,true]){
        arrive(.5,reduced);
        assert(!root.visible,'guest waiting on stage before introduction');
        arrive(3,reduced);
        assert(root.visible && (reduced ? root.position.equals(mark) : sign*root.position.x>4));
        arrive(8,reduced);
        assert(root.position.equals(mark));
        arrive(0,reduced);
        assert(!root.visible,'guest failed to leave on rewind');
      }
      for(let step=0;step<144;step++){
        arrive(1+step/24);
        const foot=soles(p=>p.y-stageY);
        assert(Math.abs(foot)<.006,'lost stage on approach '+name+' '+step+' '+foot);
        if(step>93)for(const sample of samples){
          const gap=sample(p=>{
            const {x,y,z}=p.applyMatrix4(local);
            const v=.97*z+.243*(y-1.087),d=.97*(y-1.087)-.243*z;
            return Math.min(Math.max(d-.1105,Math.abs(v+.293)-.0125,Math.abs(x)-.356,-d-.04),
              Math.max(d-.0715,Math.abs(v)-.275,Math.abs(x)-.418,-d-.043),
              Math.max(Math.abs(d)-.0425,Math.abs(v)-.32,Math.abs(x)-.464));
          });
          assert(gap>-.002,'hand clips lectern during arrival '+name+' '+step+' '+gap);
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
      console.log('Windscreen clearance (mm)',mm(grille));
      assert(grille>.005,'hand contacted microphone');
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
    parent.clear();
  }
  assert.equal(shapes.size,roles.size);
  await checkModerator(component,performances,parent,stageY,house);
} finally {
  delete globalThis.window;
  await server.close();
}
