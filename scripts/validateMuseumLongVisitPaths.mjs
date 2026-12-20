// Exercise the shipped motion clock against the installed gallery layouts.
// No renderer, recordings, audio context or local authoring files required.
import assert from 'node:assert/strict';
import {createServer} from 'vite';

const server=await createServer({
  configFile:false, appType:'custom', logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false}, optimizeDeps:{noDiscovery:true,include:[]},
});
const data=name=>server.ssrLoadModule('/src/data/museum/'+name+'.ts');
const scene=name=>server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const hz=40, widths=[16/9,1,.94,.84,390/844];
const report={legs:0,cuts:0,stations:0,frames:0,crossings:0};
const worst={};
function measure(key,value,where,min=true) {
  assert(Number.isFinite(value),where+' invalid '+key);
  if (!worst[key] || (min ? value<worst[key].value : value>worst[key].value)) worst[key]={value,where};
}
try {
  globalThis.window={location:{search:''}};
  const {longVisits}=await data('museumLongVisits');
  const {MUSEUM_RUNTIME_NODES:nodes,MUSEUM_DIRECTED_CONNECTIONS:connections}=await data('museumBuildingRuntime');
  const {createDocentMotion}=await scene('museumDocentMotion');
  const {walkingSpeechPlan}=await scene('museumWalkingSpeech');
  const {arc}=await scene('museumDocentPath');
  const {isValidMuseumPosition:valid}=await scene('museumMovement');
  const {museumPoseFromWorld:local}=await scene('museumWorldTransform');
  const {resolveMuseumStep:step}=await scene('museumHallTransitions');
  const {museumHallEntryReadinessKey:entry}=await scene('museumRuntime');
  const byId=id=>nodes.find(n=>n.id===id);
  const entrance=nodes.find(n=>n.kind==='entrance');
  const ready=new Set(connections.map(c=>entry(byId(c.targetNodeId).publicHallId,c.targetEntranceId)));
  const obstacles=new Map(nodes.map(n=>[n,[...n.layout.wallColliders,...n.layout.obstacleColliders]]));
  const clear=(n,p,r=n.layout.playerRadius)=>valid(p,r,n.layout.bounds,obstacles.get(n),n.layout.spatialCells);
  const failures=new Map();
  const check=(pass,key,message)=>{if(!pass&&!failures.has(key))failures.set(key,message);};
  for(const tour of longVisits) {
    if (tour.id === 'giants') {
      assert.deepEqual(tour.stops.filter(s=>!s.transfer).map(s=>s.id),[
        'china-guodian-laozi','nagarjuna-root-verses-middle-way','spinoza-ethics-geometrical-order',
        'enlightenment-rousseau-botany','kierkegaard-fear-trembling','nietzsche-birth-tragedy','camus',
      ],'preserve the seven authored approaches');
    }
    const motion=createDocentMotion(tour,entrance);
    const actors=motion.frame.actors;
    assert.equal(actors.length,9,'the guide, two speaking guests and six listeners');
    let previous=entrance;
    for (const [i,stop] of tour.stops.entries()) {
      const index=i+1,key=tour.id+'-'+String(index).padStart(2,'0');
      const dest=nodes.find(n=>n.publicHallId===stop.hallId);
      assert(dest,key+' unknown gallery');
      const {duration,paths}=motion.legs[i];
      const nearby=[previous,dest,...nodes.filter(n=>n.id.startsWith('crossing:'))];
      function inspect(camera,at,body) {
        report.frames++;
        for (const [j,a] of actors.entries()) {
          measure('eye',gap(camera,a),at+' #'+j);
          check(gap(camera,a)>1,key+' eye '+j,at+' too close to actor '+j);
          if (!body) continue;
          assert([a.x,a.z,a.speed,a.yaw,a.turn].every(Number.isFinite),at+' actor '+j);
          check(nearby.some(n=>clear(n,local(n,a),.38)),key+' actor '+j,at+' obstructed actor at '+a.x+', '+a.z);
          for(let k=0;k<j;k++)measure('pair',gap(a,actors[k]),at+' #'+j+'/'+k);
        }
      }
      if (stop.transfer) {
        report.cuts++;
        assert.equal(duration,0,key+' should transfer');
        assert(paths.every(p=>!p.length),key+' unexpected corridor');
      } else {
        report.legs++;
        assert(duration>0&&paths[3].length>0,key+' missing path');
        const departure=tour.longVisit.recordings[tour.id+'-'+String(i).padStart(2,'0')];
        assert(departure?.duration,key+' previous recording unavailable');
        // These words refer to the next object while the party is still
        // walking. A pass here cannot prove the wall or a guest is clear.
        const cue = {'giants-03':2, 'giants-07':1.65, 'giants-10':1.8, 'giants-21':2.7}[key];
        if(cue) {
          const clip=tour.longVisit.recordings['walk-'+key];
          const {start}=walkingSpeechPlan(key,clip,duration);
          for (const width of widths){
            const pose=motion.walk(index,start+cue,width,1,clip,cue);
            const [x,,z]=stop.object;
            const error=Math.abs(arc(pose.yaw,Math.atan2(pose.x-x,pose.z-z)));
            assert(error<.15,key+' look towards the work at the spoken cue, '+error.toFixed(3)+' rad');
          }
        }
        for (const aspect of widths) {
          // The greeting ends facing the doorway. Measure continuity from
          // the last frame of each actual stop, including reception.
          let room=previous,before,old=motion.view(i,aspect,departure.duration);
          for(let j=0;j<=Math.ceil(duration*hz);j++){
            const t=Math.min(duration,j/hz),at=key+' '+aspect.toFixed(2)+' t='+t.toFixed(3);
            const camera=motion.walk(index,t,aspect,1);
            measure('step',gap(camera,old),at,false);
            measure('turn',Math.abs(arc(old.yaw,camera.yaw)),at,false);
            let p=local(room,camera);
            if (before) {
              const result=step(room,before,p,ready);
              check(result.kind!=='blocked',key+' portal',at+' blocked by '+result.reason);
              if (result.kind==='transition') {
                room=result.transition.targetNode;
                p=result.transition.arrival;
                if(aspect===widths[0]) report.crossings++;
              }
            }
            check(clear(room,p),key+' floor',at+' obstructed viewer at '+camera.x+', '+camera.z);
            inspect(camera,at,aspect===widths[0]);
            old=camera;
            before=p;
          }
          assert.equal(room.id,dest.id,key+' wrong gallery');
          assert(gap(old,motion.view(index,aspect))<1e-5,key+' discontinuous arrival');
        }
      }
      report.stations++;
      // Include the approach to and return from each timed closer look.
      const times=[0];
      for (const {from,until,transition,narrow} of stop.looks ?? []) {
        for(let j=0;j<=Math.ceil(transition*hz);j++)times.push(from+j/hz,until-j/hz);
        if(narrow?.length===4) {
          const t=(from+until)/2;
          for(const still of [false,true]) {
            const detail=motion.view(index,390/844,t,still);
            assert(gap(detail,{x:narrow[0],z:narrow[1]})<.001,key+' missing phone detail');
          }
        }
      }
      for (const aspect of widths) {
        for(const t of times) {
          const view=motion.view(index,aspect,t);
          const at=key+' '+aspect.toFixed(2)+' study '+t.toFixed(3);
          if (t===0) motion.rest(index,0,view);
          check(clear(dest,local(dest,view)),key+' study',at+' obstructed view');
            if(t>0)measure('step',gap(view,motion.view(index,aspect,t-1/hz)),at,false);
          inspect(view,at,t===0&&aspect===widths[0]);
        }
      }
      previous=dest;
    }
  }
  console.log(report,worst);
  assert.deepEqual([...failures.values()],[]);
  assert(worst.eye.value>1,'visitor intersects an actor');
  assert(worst.pair.value>.8,'two actors intersect');
  assert(worst.step.value<.085,'viewer jumps');
  assert(worst.turn.value<.1,'camera snaps during a walk');
  assert.equal(report.stations,50);
  assert.equal(report.cuts,15);
  assert.equal(report.legs,35);
  assert.equal(report.crossings,5);
  console.log('Long visits passed: two tours, nine actors, five camera widths.');
} finally {
  await server.close();
}
