import assert from 'node:assert/strict';
import {createServer} from 'vite';

// This test walks the actual session clock and the same signed portals as
// the renderer. No audio device, fake camera positions or scene hooks.
const server=await createServer({
  configFile:false, appType:'custom', logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},
  optimizeDeps:{noDiscovery:true,include:[]},
});
const data = name=>server.ssrLoadModule('/src/data/museum/'+name+'.ts');
const scene = name=>server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
const gap = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const position = p=>[p.x,p.z].map(n=>n.toFixed(2)).join(', ');
const storage=new Map();
globalThis.window={location:{search:''}};
globalThis.document={hidden:false};
globalThis.localStorage={getItem:key=>storage.get(key),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};

try {
  const {museumWitnessTour:tour,witnessChapters}=await data('museumWitnessTour');
  const {museumDocentScript:script,museumDocentQuestions:questions}=await data('museumDocentScript');
  const {MUSEUM_RUNTIME_NODES:nodes,MUSEUM_DIRECTED_CONNECTIONS:connections}=await data('museumBuildingRuntime');
  const {createDocentSession}=await scene('museumDocentSession');
  const {tourNode,tourRecordingKey:key,tourIncludes,findTourArrival,readTourBookmark}=await scene('museumDocentRoute');
  const {museumPoseToWorld:world,museumPointFromWorld:local}=await scene('museumWorldTransform');
  const {isValidMuseumPosition:valid}=await scene('museumMovement');
  const {resolveMuseumStep:step}=await scene('museumHallTransitions');
  const {museumHallEntryReadinessKey:entry}=await scene('museumRuntime');
  const {resolveMuseumInteractionTargetAtPose:target}=await scene('museumInteractionTarget');
  const route = nodes.filter(n=>tourIncludes(tour,n));
  assert.equal(route.length,6);
  const ready = new Set(connections.map(c=>entry(nodes.find(n=>n.id===c.targetNodeId).publicHallId,c.targetEntranceId)));
  const walls = new Map(route.map(n=>[n.id,[...n.layout.wallColliders,...n.layout.obstacleColliders]]));
  const canStand = (n,p,r)=>valid(p,r,n.layout.bounds,walls.get(n.id),n.layout.spatialCells);
  const rooms=new Set();
  assert.equal(tour.stops.length,16);
  assert.equal(new Set(tour.stops.map(s=>s.id)).size,16);
  assert.deepEqual(witnessChapters.map(ch=>ch.first),[1,5,9,12]);
  for (const [i,s] of tour.stops.entries()) {
    const n=tourNode(tour,i+1), l=n.layout;
    assert.equal(n.publicHallId,s.hallId);
    const item=[...l.exhibits,...l.supplementalExhibits].find(e=>e.id===s.id);
    assert(item,s.id+' has no display');
    rooms.add(item.zoneId);
    const id=key(tour,i+1), recording=script[id];
    assert(recording?.duration && questions[id]?.answer?.duration,id+' missing dialogue');
    assert(s.indicate.every(([a,b])=>a>=0 && a<b && b<=recording.duration),id+' late gesture');
    if (s.detail) assert(s.detail.until<=recording.duration+1.85,id+' late study');
    if (witnessChapters.some(c=>c.first===i+1)) assert(script['walk-'+id]?.duration,id+' missing passage');
  }
  assert.equal(rooms.size,16);

  // Leave each conversation at a known sentence. Browse every other work
  // using the actual camera and E target, then return to the same instant.
  const {witnessRoom}=await scene('museumWitnessRooms');
  const {witnessAsides}=await data('museumWitnessAsides');
  const sideSeen=new Set();
  for (const [i,stop] of tour.stops.entries()) {
    const index=i+1, node=tourNode(tour,index);
    const room=witnessRoom(stop,witnessAsides);
    const session=createDocentSession(tour,node,false,()=>{},index);
    let pose=findTourArrival(tour,index,session.view(index,16/9),false).arrival;
    session.frame.ready=true;
    const tick=(dt=.05)=>session.tick(pose,dt,16/9,false,node);
    for(let t=0;t<55;t++) tick();
    assert.equal(session.get().phase,'speaking');
    const stamp=session.frame.seconds;
    const before={...pose};
    if (i%2===0) session.togglePause();
    for(const [position,work] of room.works.entries()) {
      assert(session.stepAside({room,position}));
      pose={...work.pose};
      tick();
      assert(canStand(node,pose,node.layout.playerRadius),work.id+' unreachable');
      const found=target(node,pose);
      assert.equal(found?.exhibitId ?? found?.supplementalExhibitId,work.id,work.id+' wrong reader');
      assert.equal(session.get().aside.room.anchor,stop.id);
      // Check the view as well as which reader E would open. A seated
      // figure's hands can disappear behind the head of a waiting guest.
      const display = [...node.layout.exhibits,...node.layout.supplementalExhibits].find(e=>e.id===work.id);
      const {x,z} = display.position;
      const distance=Math.hypot(x-pose.x,z-pose.z);
      for(const actor of session.frame.actors) {
        const guest = local(node,actor);
        const dx = guest.x-pose.x, dz = guest.z-pose.z;
        const forward = -dx*Math.sin(pose.yaw)-dz*Math.cos(pose.yaw);
        const side = Math.abs(dx*Math.cos(pose.yaw)-dz*Math.sin(pose.yaw));
        assert(gap(pose,guest)>.94,work.id+' too close to the waiting group');
        if(forward>0 && forward<distance-.35)
          assert(side > .27 + .26*forward, work.id+' study view blocked by a guest');
      }
      assert.equal(session.get().caption,work.recording.cues[0].text);
      assert.equal(readTourBookmark(tour),index);
      session.togglePause();
      assert.equal(tick(),Infinity);
      session.togglePause();
      session.replay();
      for(let t=0;t<work.recording.duration*20+3;t++) tick();
      assert.equal(session.get().caption,work.recording.cues.at(-1).text);
      assert.equal(tick(),Infinity);
      sideSeen.add(work.id);
    }
    session.rejoin();
    tick(0);
    assert.equal(session.get().phase,'speaking');
    assert.equal(session.get().paused,i%2===0);
    assert.equal(session.frame.seconds,stamp);
    assert(gap(pose,before)<1e-4);
    // The room can also play in order. No click, no second chapter write
    // or reset of an earlier pause when the final observation ends.
    assert(session.stepAside({room,position:0,playAll:true}));
    pose={...room.works[0].pose};
    const montage=new Set();
    for(let t=0;t<4000 && session.get().aside;t++) {
      const {position}=session.get().aside;
      const item=room.works[position], found=target(node,pose);
      assert.equal(found?.exhibitId ?? found?.supplementalExhibitId,item.id);
      montage.add(item.id);
      tick();
    }
    assert.equal(session.get().phase,'speaking');
    assert.deepEqual([...montage],room.works.map(w=>w.id));
    tick(0);
    assert.equal(session.frame.seconds,stamp);
    assert.equal(session.get().paused,i%2===0);
    assert(gap(pose,before)<1e-4);
    if (session.get().paused) session.togglePause();
    session.toggleQuestion();
    session.ask();
    tick();
    assert.equal(session.get().phase,'answering');
    session.next();
    tick(0);
    assert.equal(session.frame.seconds,stamp);
    session.dispose();
  }
  assert.equal(sideSeen.size,84);
  console.log('Verified all 84 side visits, including sightlines, E, pause, replay, complete room visits and return to interrupted speech.');

  // Fast double Next used to let a late G02 frame rewrite G03's local
  // arrival. Run the previous renderer five times after each chapter cut.
  for (const {first} of witnessChapters.slice(1)) {
    const previous = tourNode(tour,first-1);
    let cut;
    const session = createDocentSession(tour,previous,false,()=>{},first-1,d=>{cut=d;});
    session.frame.ready = true;
    const initial = findTourArrival(tour,first-1,session.view(first-1,16/9),false).arrival;
    for(let frame=0;frame<15;frame++) session.tick(initial,.05,16/9,false,previous);
    session.next();
    session.tick(initial,.05,16/9,false,previous);
    session.next();
    session.tick(initial,.05,16/9,false,previous);
    const {targetNode,arrival} = cut;
    const held = structuredClone(arrival);
    assert(session.awaitingRoom(previous));
    for(let late=0;late<5;late++) {
      assert.equal(session.tick(arrival,.05,16/9,false,previous),Infinity);
      assert.deepEqual(arrival,held);
    }
    assert.equal(targetNode.id,tourNode(tour,first).id);
    session.tick(arrival,0,16/9,false,targetNode);
    assert(gap(arrival,held)<1e-4);
    assert(!session.awaitingRoom(previous));
    session.dispose();
  }
  console.log('All three Next shortcuts preserve the pending arrival on delayed frames.');

  function visit(reduced,aspect,start=0) {
    let node=tourNode(tour,start), jumps=0, gates=0, crossings=0, frames=0;
    let minEye=Infinity,minPair=Infinity,maxLead=0,maxStep=0;
    let pose;
    const session=createDocentSession(tour,node,false,()=>{},start,({targetNode,arrival})=>{
      assert(reduced,'A normal tour jumped to '+targetNode.id);
      node=targetNode;
      pose=arrival;
      jumps++;
    });
    session.frame.ready=true;
    pose=findTourArrival(tour,start,session.view(start,aspect,0,reduced),false).arrival;
    const seen=new Set(), captions=new Set();
    const hz=30;
    for(;frames<hz*2400;frames++){
      const before=world(node,pose), prev={...pose}, initial=node;
      session.tick(pose,1/hz,aspect,reduced,node);
      if (initial===node) {
        const raw=step(node,prev,pose,new Set());
        if(raw.kind==='blocked'){
          assert.equal(raw.reason,'unready');
          assert.deepEqual(raw.pose,prev);
          // Three missed deadlines. The same step must still cross once ready.
          const expected={...pose};
          for(let j=0;j<3;j++) {
            pose={...prev};
            session.tick(pose,0,aspect,reduced,node);
            assert(gap(pose,expected)<1e-6);
          }
          gates++;
        }
        const next=step(node,prev,pose,ready);
        if(next.kind==='transition'){
          const {targetNode,arrival}=next.transition;
          assert(gap(world(node,pose),world(targetNode,arrival))<1e-6);
          node=targetNode;
          pose=arrival;
          crossings++;
        } else assert.equal(next.kind,'moved');
      }
      const state=session.get(), camera=world(node,pose);
      const at=state.index+' · '+state.phase+' · frame '+frames;
      const stride=gap(camera,before);
      if (!reduced) {
        maxStep=Math.max(stride,maxStep);
        assert(stride<1.65/hz,at+' sudden camera step '+stride);
      }
      assert(canStand(node,pose,node.layout.playerRadius),at+' obstructed camera '+position(camera));
      if (state.caption) captions.add(state.speaker);
      if (state.index && state.phase==='speaking') {
        const stop=tour.stops[state.index-1];
        const found=target(node,pose);
        assert.equal(found?.exhibitId ?? found?.supplementalExhibitId,stop.id,at+' wrong reader');
        assert.equal(readTourBookmark(tour),state.index);
        seen.add(stop.id);
      }
      if (!reduced && aspect>1) {
        const actors=session.frame.actors;
        assert.equal(actors.length,7,'The guide and six guests must all be present');
        maxLead=Math.max(maxLead,gap(camera,actors[0]));
        for(const [i,a] of actors.entries()) {
          assert(route.some(room=>canStand(room,local(room,a),.38)),at+' obstructed actor '+i+' '+position(a));
          const d=gap(camera,a);
          minEye=Math.min(minEye,d);
          assert(d>1,at+' camera crosses actor '+i+' at '+d);
          for(let j=0;j<i;j++) {
            const g=gap(a,actors[j]);
            minPair=Math.min(minPair,g);
            assert(g>.8,at+' overlap '+i+'/'+j+' at '+g);
          }
        }
      }
      if(state.phase==='finished') break;
    }
    assert.equal(session.get().phase,'finished');
    assert.equal(seen.size,tour.stops.length-Math.max(0,start-1));
    assert.equal(readTourBookmark(tour),0);
    if(!start) {
      assert.equal(captions.size,3);
      assert.equal(crossings,reduced ? 0 : 5);
      assert.equal(jumps,reduced ? 4 : 0);
      assert.equal(gates,reduced ? 0 : 4);
    }
    assert(maxLead<6.1);
    console.log({reduced,aspect,start,frames,seconds:frames/hz,stops:seen.size,gates,crossings,jumps,
      ...(!reduced&&aspect>1 ? {minEye,minPair,maxLead,maxStep} : {})});
    session.dispose();
  }
  visit(false,16/9);
  visit(false,390/844);
  visit(true,390/844);
  for(const {first} of witnessChapters) visit(true,16/9,first);
} finally {
  await server.close();
}
