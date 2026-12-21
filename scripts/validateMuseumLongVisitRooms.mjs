// Check B and E together. The waiting group is different at each stop,
// even when a pair of stops share the same gallery room.
import assert from 'node:assert/strict';
import {createServer} from 'vite';

const server=await createServer({
  configFile:false, appType:'custom', logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false}, optimizeDeps:{noDiscovery:true,include:[]},
});
const data=name=>server.ssrLoadModule('/src/data/museum/'+name+'.ts');
const scene=name=>server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
const aspects=[16/9,1,.95,.84,.75,.66,.57,.52,390/844];
const failures=new Map();
try {
  globalThis.window={location:{search:''}};
  const {longVisits}=await data('museumLongVisits');
  const {witnessAsides}=await data('museumWitnessAsides');
  const {getMuseumRuntimeHallNode:hall}=await data('museumBuildingRuntime');
  const {museumPointFromWorld:local}=await scene('museumWorldTransform');
  const {isValidMuseumPosition:valid,circleIntersectsCollider:blocked}=await scene('museumMovement');
  const {witnessRoom}=await scene('museumWitnessRooms');
  const {createDocentMotion}=await scene('museumDocentMotion');
  const {tourNode}=await scene('museumDocentRoute');
  const {resolveMuseumInteractionTargetAtPose:target}=await scene('museumInteractionTarget');
  for(const tour of longVisits){
    const ids=new Set(tour.stops.map(s=>s.id)),works=new Set();
    let visits=0,readers=0,closest=Infinity,margin=Infinity;
    const motion=createDocentMotion(tour,tourNode(tour,0));
    for(const [i,stop] of tour.stops.entries()){
      const node=hall(stop.hallId),layout=node.layout;
      const colliders=[...layout.wallColliders,...layout.obstacleColliders];
      const items=[...layout.exhibits,...layout.supplementalExhibits??[]];
      const anchor=items.find(w=>w.id===stop.id);
      const expected=items.filter(w=>w.zoneId===anchor.zoneId&&!ids.has(w.id));
      motion.rest(i+1,0,motion.view(i+1,16/9));
      const party=motion.frame.actors;
      assert.equal(party.length,9);
      const guests=party.map(p=>local(node,p));
      const fallback=witnessRoom(stop,undefined,tour,1,party);
      assert(fallback?.works.length,stop.id+' empty room');
      assert(fallback.works.every(w=>w.question&&!w.recording),stop.id+' no reading fallback');
      assert.deepEqual(fallback.works.map(w=>w.id).sort(),expected.map(w=>w.id).sort());
      for(const aspect of aspects) {
        const room=witnessRoom(stop,witnessAsides,tour,aspect,party);
        assert.equal(room.anchor,stop.id);
        assert.deepEqual(room.works.map(w=>w.id),fallback.works.map(w=>w.id));
        for(const work of room.works){
          const {id,pose}=work,display=expected.find(w=>w.id===id);
          const key=stop.id+' → '+id;
          const check=(ok,reason)=>{if(!ok&&!failures.has(key))failures.set(key,reason+' @'+aspect.toFixed(2));};
          const found=target(node,pose);
          assert.equal(found?.exhibitId??found?.supplementalExhibitId,id,key+' wrong E target');
          assert.equal(work.recording,witnessAsides[id],key+' wrong recording');
          assert.equal(work.asset?.id,display.assetId??display.scene?.mediaMounts[0]?.assetId,key+' wrong picture');
          check(valid(pose,layout.playerRadius,layout.bounds,colliders,layout.spatialCells),'off floor');
          const distance=Math.hypot(pose.x-display.position.x,pose.z-display.position.z);
          const c=Math.cos(pose.yaw),s=Math.sin(pose.yaw);
          for(const p of guests){
            const dx=p.x-pose.x,dz=p.z-pose.z;
            const gap=Math.hypot(dx,dz),forward=-dx*s-dz*c;
            closest=Math.min(closest,gap);
            check(gap>.94,'only '+gap.toFixed(2)+' m from a guest');
            if(forward>0&&forward<distance-.35) {
              const side=Math.abs(dx*c-dz*s)-.27-.26*forward;
              margin=Math.min(margin,side);
              check(side>0,'guest in view');
            }
          }
          // Sample the sightline as far as the front of its own installation.
          for(let t=.1;t<distance-.58;t+=.16){
            const p={x:pose.x-s*t,z:pose.z-c*t};
            const wall=colliders.find(b=>b.id!==display.collider.id&&b.kind!=='planter'&&blocked(p,.05,b));
            check(!wall,'behind '+wall?.id);
          }
          if(aspect===aspects[0]) {
            works.add(id); visits++;
            if(!work.recording) readers++;
          }
        }
      }
    }
    console.log(tour.id,{stops:tour.stops.length,visits,unique:works.size,readers,poses:visits*aspects.length,closest,margin});
  }
  if(failures.size)console.log([...failures.entries()]);
  assert.equal(failures.size,0,'room sightlines');
} finally {
  await server.close();
}
