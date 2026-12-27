import assert from 'node:assert/strict';
import {createServer} from 'vite';

const server = await createServer({
  configFile:false, appType:'custom', logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},
  optimizeDeps:{noDiscovery:true,include:[]},
});
const data = name => server.ssrLoadModule('/src/data/museum/'+name+'.ts');
const component = name => server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const point = ([x,z]) => ({x,z});
const round = n => Number(n.toFixed(3));

try {
  globalThis.window = {location:{search:''}};
  const {getMuseumRuntimeHallNode:hall} = await data('museumBuildingRuntime');
  const {museumDocentTours:tours} = await data('museumDocentTours');
  const {museumDocentScript:recordings,museumDocentQuestions:questions} = await data('museumDocentScript');
  const {MUSEUM_WORKING_VISITS:works} = await data('museumVisitGuide');
  const {greekHall,greekCaseView,greekCases} = await data('museumGreekCases');
  const {MUSEUM_ATRIUM} = await data('museumEntranceAtrium');
  const {MUSEUM_RUNTIME_NODES:nodes,getMuseumNodeConnections} = await data('museumBuildingRuntime');
  const {museumInstrumentPose} = await data('museumInstrumentGeometry');
  const {createDocentMotion} = await component('museumDocentMotion');
  const {museumPointFromWorld} = await component('museumWorldTransform');
  const {isValidMuseumPosition,MUSEUM_STANDARD_WALK_SPEED:speed} = await component('museumMovement');
  const {resolveMuseumInteractionTargetAtPose:resolve} = await component('museumInteractionTarget');
  const {museumRouteViewpoint} = await component('museumExhibitArrival');
  const {createMuseumDirectoryIndex} = await component('museumDirectoryIndex');
  const {makeCave,projectCaveShadow} = await component('museumCaveMechanism');
  const {makeZeno} = await component('museumZenoMechanism');
  const layouts = new Map();
  function checkPosition(node,p,r,label) {
    const layout = node.layout;
    if (!layouts.has(node)) layouts.set(node,[...layout.wallColliders,...layout.obstacleColliders]);
    if (!isValidMuseumPosition(p,r,layout.bounds,layouts.get(node),layout.spatialCells)) {
      assert.fail(label+' obstructed at '+round(p.x)+', '+round(p.z)+' (radius '+r+')');
    }
  }
  function checkView(node,p,id) {
    assert(p,'No view for '+id);
    checkPosition(node,p,node.layout.playerRadius,id);
    const target = resolve(node,p);
    assert.equal(target?.exhibitId ?? target?.supplementalExhibitId,id,'Wrong reader at '+id);
  }
  let frames=0, time=0, stops=0, viewFrames=0, minGap=100, minToEye=100, maxLead=0;
  for (const tour of tours) {
    const node = hall(tour.hallId);
    const motion = createDocentMotion(tour,node);
    let total = recordings['intro-'+tour.id].duration+1.85;
    function checkFrame(p,label) {
      const people = motion.frame.actors.map(a=>museumPointFromWorld(node,a));
      checkPosition(node,p,node.layout.playerRadius,label+' camera');
      for (const [i,a] of people.entries()) {
        checkPosition(node,a,.38,label+' person '+i);
        const toEye = distance(a,p);
        minToEye = Math.min(minToEye,toEye);
        assert(toEye>1,label+' crowds the camera at '+round(toEye));
        maxLead = Math.max(maxLead,distance(people[0],p));
        for (let j=i+1;j<people.length;j++) {
          const gap=distance(a,people[j]);
          minGap=Math.min(minGap,gap);
          assert(gap>.8,label+' people overlap at '+round(gap));
        }
      }
    }
    checkFrame(motion.view(0,16/9),tour.id+' meeting');
    for (const [i,stop] of tour.stops.entries()) {
      const leg = motion.legs[i];
      const audio = recordings[stop.id];
      assert(audio && questions[stop.id]?.answer,stop.id+' voice missing');
      assert(stop.indicate.every(([from,until])=>from>=0 && until>from && until<audio.duration));
      assert(!stop.detail || stop.detail.until<audio.duration+1.85,stop.id+' camera late');
      total += leg.duration+audio.duration+1.85;
      stops++;
      let previous;
      for (let f=0;f<=Math.ceil(leg.duration*30);f++) {
        const p = motion.walk(i+1,Math.min(leg.duration,f/30),16/9,1);
        checkFrame(p,stop.id+' walk '+f);
        if (previous) assert(distance(previous,p)*30<1.6,stop.id+' camera running');
        previous=p;
        frames++;
      }
      assert(distance(previous,point(stop.places[3]))<.001);
      for (const [aspect,reduced] of [[16/9,false],[390/844,false],[390/844,true]]) {
        let prior;
        for(let f=0;f<=Math.ceil((audio.duration+1.85)*30);f++){
          const p=motion.view(i+1,aspect,f/30,reduced);
          motion.rest(i+1,f/30,p,audio,reduced);
          if (aspect>1) checkFrame(p,stop.id+' study '+f);
          checkView(node,p,stop.id);
          if (prior) assert(distance(prior,p)*30<1.65,stop.id+' sudden camera motion');
          if (reduced && prior) assert.deepEqual(p,prior);
          prior=p;
          viewFrames++;
        }
      }
    }
    console.log(tour.id,round(total)+' seconds');
    time+=total;
  }
  assert(maxLead<6.1,'Following visitor lost the group');
  assert.equal(tours.length,5);
  assert.equal(stops,16);

  const search = createMuseumDirectoryIndex();
  let found=0;
  for (const node of nodes.filter(n=>n.publicHallId)) {
    const {layout,publicHallId:id}=node;
    const {getMuseumHallCatalog} = await server.ssrLoadModule('/src/data/museumCatalog.ts');
    const {getMuseumSupplementalExhibitsForHall} = await data('museumSupplementalExhibits');
    const gallery=getMuseumHallCatalog(id);
    assert(search(gallery.title).some(r=>r.hallId===id && !r.id),gallery.title);
    for (const item of [...gallery.exhibits,...getMuseumSupplementalExhibitsForHall(id).map(e=>e.exhibit)]) {
      assert(search(item.displayName).some(r=>r.hallId===id && r.id===item.id),item.displayName);
      const work=works.find(w=>w.id===item.id);
      const pose=work?.pose ?? museumRouteViewpoint(layout,item.id);
      assert(pose,item.id);
      for(const ratio of [16/9,390/844,320/740]){
        const view=greekCaseView(item.id,ratio) ?? museumInstrumentPose(item.id,pose,ratio);
        checkView(node,view,item.id);
      }
      found++;
    }
  }
  assert.equal(found,603);
  assert.equal(search('Sisyphus')[0].id,'camus-absurd-revolt');
  assert.equal(search('Kierkegaard')[0].title,'Kierkegaard');
  assert.equal(search('zeno of elea')[0].id,'zeno-elea');
  const entrance=nodes.find(n=>n.kind==='entrance');
  const byDoors={x:-16,z:MUSEUM_ATRIUM.listeningZ,yaw:Math.PI/2,pitch:.25};
  checkPosition(entrance,byDoors,entrance.layout.playerRadius,'listening');
  assert.equal(resolve(entrance,byDoors)?.stop,'listening');
  assert.equal(resolve(entrance,{...byDoors,pitch:0,z:MUSEUM_ATRIUM.screenZ})?.stop,'auditorium');
  assert.notEqual(resolve(entrance,{...byDoors,z:MUSEUM_ATRIUM.auditoriumZ})?.stop,'listening');
  assert.notEqual(resolve(entrance,{...byDoors,yaw:-Math.PI/2})?.stop,'listening');

  for(const entry of greekCases) {
    const node=hall(greekHall);
    const model=entry.id==='zeno-elea'?makeZeno():makeCave();
    checkView(node,entry.pose,entry.id);
    for(let i=0;i<=model.duration*30;i++) {
      const light=.246*Math.cos(i/27);
      model.sample(i/30,light);
      model.group.updateMatrixWorld();
      for(const child of model.group.children) {
        const box=child.geometry.boundingBox.clone().applyMatrix4(child.matrixWorld);
        assert(box.min.x>=-1.62 && box.max.x<=1.62 && box.min.y+entry.position[1]>.08 &&
          box.max.z<node.layout.playerRadius && box.min.z>=-.001,entry.id+' envelope: '+child.name+' '+JSON.stringify(box));
      }
      if (entry.id==='plato-cave-book-vii') {
        for(const name of ['Horse','Vessel']) {
          const obj=model.group.getObjectByName(name), shadow=model.group.getObjectByName(name+' • projection');
          const flame=model.group.getObjectByName('Fire').position;
          const expected=projectCaveShadow(obj.position.x,obj.position.y,flame.x,flame.y);
          assert(Math.abs(expected.x-shadow.position.x)<.0001 && Math.abs(expected.y-shadow.position.y)<.0001);
          assert(expected.scale>1.7 && Math.abs(expected.scale-shadow.scale.x)<.0001);
        }
      }
    }
    model.dispose();
  }
  // The auditorium is an optional detour. Only the visitor crosses the
  // threshold, and returning to the doorway alone should not resume Anna.
  globalThis.document = {hidden:false};
  const {longVisits} = await data('museumLongVisits');
  const {createDocentSession} = await component('museumDocentSession');
  const {canKeepTourSession,localTourView,tourIncludes,tourNode} = await component('museumDocentRoute');
  const {advanceMuseumPhysicalFrame} = await component('museumHallTransitions');
  const auditorium=nodes.find(n=>n.kind==='auditorium');
  for (const tour of [...tours,...longVisits]) {
    const detours=nodes.filter(n=>canKeepTourSession(tour,n) && !tourIncludes(tour,n));
    assert.deepEqual(detours.map(n=>n.id),tour.continuous ? [auditorium.id] : [],tour.id);
  }
  function checkDetour(tour,mode,start=0) {
    const reduced=mode==='bridge';
    let node=tourNode(tour,start),pose;
    const session=createDocentSession(tour,node,false,()=>{},start,({targetNode,arrival})=>{
      assert.notEqual(mode,'walk','Unexpected automatic relocation');
      node=targetNode;
      pose=arrival;
    });
    session.frame.ready=true;
    pose=localTourView(node,session.view(start,16/9,0,reduced));
    const tick=(dt=.05)=>session.tick(pose,dt,16/9,reduced,node);
    for (let i=0;i<600 && session.get().phase!=='speaking';i++) tick();
    assert.equal(session.get().phase,'speaking');
    for (let i=0;i<60;i++) tick();
    if (reduced) {
      session.next();
      for (let i=0;i<30;i++) tick();
      assert.equal(session.get().phase,'walking');
    }
    const origin=node, before={...pose}, stamp=session.frame.seconds;
    if (mode==='paused' || mode==='wall') session.togglePause();
    session.manual('move');
    function cross(target) {
      const link=getMuseumNodeConnections(node.id).find(c=>c.targetNodeId===target.id);
      const door=node.entrances.find(e=>e.id===link.localEntranceId);
      const {x,z}=door.inwardNormal;
      pose={x:door.position.x+.08*x,z:door.position.z+.08*z,yaw:Math.atan2(x,z),pitch:0};
      tick();
      const step=advanceMuseumPhysicalFrame({definition:node,pose,rawDelta:.025,readyHallEntryKeys:new Set(),
        input:{forward:1,strafe:0,walkingSpeed:speed}});
      assert.equal(step.kind,'transition');
      ({targetNode:node,arrival:pose}=step.transition);
      assert.equal(node.id,target.id);
      assert(canKeepTourSession(tour,node),tour.id+' ended at '+node.id);
      for (let i=0;i<20;i++) tick();
      assert.equal(node.id,target.id);
      assert.equal(session.get().following,false);
      assert(session.get().waiting || session.get().paused);
      assert.equal(session.frame.seconds,stamp);
    }
    if (node!==entrance) cross(entrance);
    cross(auditorium);
    if (mode==='cancel') {
      session.dispose();
      node=origin;
      pose={...before};
      assert.equal(tick(),Infinity);
      assert.equal(session.frame.seconds,stamp);
      return;
    }
    if (mode==='wall') {
      // Democritus is less than six metres from the side aisle in plan.
      // Releasing Pause here must not restart the tour through a wall.
      pose={x:-.4,z:12.4,yaw:0,pitch:0};
      checkPosition(node,pose,node.layout.playerRadius,'auditorium side aisle');
      assert(distance(pose,museumPointFromWorld(node,session.frame.actors[0]))<6.1);
      session.togglePause();
      tick();
      assert(session.get().waiting);
    }
    if (mode==='walk') {
      cross(entrance);
      pose={...before};
    } else session.rejoin();
    tick(0);
    assert.equal(node.id,origin.id);
    assert(distance(pose,before)<.001);
    assert.equal(session.get().following,mode!=='walk');
    assert.equal(session.get().paused,mode==='paused');
    assert.equal(session.get().waiting,false);
    assert.equal(session.frame.seconds,stamp);
    if (mode==='paused') session.togglePause();
    tick();
    if (reduced) {
      for (let i=0;i<1000 && session.get().phase==='walking';i++) tick();
      assert.equal(session.get().phase,'meeting');
      assert.equal(session.get().index,start+1);
    } else assert(session.frame.seconds>stamp);
    session.dispose();
  }
  for (const tour of longVisits) {
    for (const mode of ['walk','rejoin','paused','cancel']) checkDetour(tour,mode);
  }
  const first=longVisits.find(t=>t.id==='first');
  checkDetour(first,'wall',5);
  checkDetour(first,'bridge',0);
  checkDetour(first,'bridge',1);
  console.log('Both tours held at reception during auditorium visits and resumed by walking back or rejoining, including after pause.');
  console.log('Verified',stops,'stops,',frames,'walking frames,',viewFrames,'listening frames,',found,'searchable exhibits.');
  console.log({seconds:round(time),minGap:round(minGap),minToEye:round(minToEye),maxLead:round(maxLead)});
} finally {
  await server.close();
}
