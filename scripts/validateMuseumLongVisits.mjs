import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {checkMuseumRecording} from './checkMuseumRecording.mjs';

// Exercise both complete session timelines in virtual time against the actual
// doorways, entry barriers, reader targets and local caption clocks. No DOM
// renderer or audio device is needed. The separate path and display tests
// cover the more expensive geometry, mechanism and actor checks.
const server=await createServer({
  configFile:false, appType:'custom', logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},
  optimizeDeps:{noDiscovery:true,include:[]},
});
const data = name=>server.ssrLoadModule('/src/data/museum/'+name+'.ts');
const scene = name=>server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
const storage=new Map();
globalThis.window={location:{search:''}};
globalThis.document={hidden:false};
globalThis.localStorage={getItem:key=>storage.get(key),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};


try {
  const {longVisits}=await data('museumLongVisits');
  const {MUSEUM_RUNTIME_NODES:nodes,MUSEUM_DIRECTED_CONNECTIONS:connections}=await data('museumBuildingRuntime');
  const {createDocentSession,tourQuestion}=await scene('museumDocentSession');
  const {tourNode,tourRecordingKey:key,findTourArrival,localTourView,readTourBookmark}=await scene('museumDocentRoute');
  const {docentLeg}=await scene('museumDocentPath');
  const {visitTiming}=await scene('museumVisitTiming');
  const {resolveMuseumStep:step}=await scene('museumHallTransitions');
  const {museumHallEntryReadinessKey:entry}=await scene('museumRuntime');
  const {resolveMuseumInteractionTargetAtPose:target}=await scene('museumInteractionTarget');
  const {mountLongDisplay,giantsBilliardsKey}=await scene('museumLongVisitDisplays');
  const ready = new Set(connections.map(c=>entry(nodes.find(n=>n.id===c.targetNodeId).publicHallId,c.targetEntranceId)));
  const shown = new Set();
  for(const k of ['first-02','first-04','first-07','first-19','first-24','first-26','giants-11']) {
    mountLongDisplay(k,()=>shown.has(k));
  }
  const expected = new Set();
  const urls = new Set();
  function checkRecording(id,track){
    assert(track && track.duration>0 && track.src && !urls.has(track.src),id+' missing or shared recording');
    checkMuseumRecording('voices/long-visits/'+id,track,process.argv.includes('--decode'));
    urls.add(track.src);
    expected.add(id);
  }

  const report=[];
  for(const tour of longVisits){
    const {stops,longVisit:{recordings,directions,chapters,questions}}=tour;
    const first=tour.id==='first';
    if (!first) {
      const hume=stops.findIndex(s=>s.id==='hume-causation-billiard-table');
      assert(hume>=0);
      assert.equal(key(tour,hume+1),giantsBilliardsKey);
      assert.deepEqual(stops.filter(s=>!s.transfer).map(s=>s.id),
        ['china-guodian-laozi','nagarjuna-root-verses-middle-way','spinoza-ethics-geometrical-order',
         'enlightenment-rousseau-botany','kierkegaard-fear-trembling','nietzsche-birth-tragedy','camus']);
    }
    assert.equal(stops.length,first?28:22);
    assert.equal(stops.filter(s=>s.transfer).length,first?0:15);
    assert.deepEqual(chapters.map(c=>c.first),first?[1,9,16,21]:[1,6,11,16]);
    assert.equal(new Set(stops.map(s=>s.id)).size,stops.length);
    // A direct join gets at most one pickup, and the entire demonstration
    // starts from rest. Keep the same story clock after a question.
    for(let i=1;i<=stops.length;i++){
      const stop=stops[i-1],id=key(tour,i);
      const node=tourNode(tour,i),aspect=i%2===0 ? 16/9 : 390/844;
      const session=createDocentSession(tour,node,false,()=>{},i);
      const {arrival:pose}=findTourArrival(tour,i,session.view(i,aspect),false);
      const tick=(received=true)=>session.tick(pose,.05,aspect,false,node,()=>received);
      session.frame.ready=true;
      for(let n=0;n<65;n++)tick(false);
      assert.equal(session.get().phase,'meeting',id+' ran before an artwork was ready');
      for(let n=0;n<3;n++)tick();
      if (['first-02','first-04','first-07','first-19','first-24','first-26','giants-11'].includes(id))
        assert.equal(session.get().phase,'meeting',id+' ran before its mechanism was ready');
      shown.add(id);
      tick();
      const pickup=recordings['pickup-'+id];
      if(pickup){
        checkRecording('pickup-'+id,pickup);
        assert.equal(session.get().phase,'introducing',id);
        for(let n=0;n<600 && session.get().phase==='introducing';n++){
          tick();
          assert.equal(session.frame.seconds,0,id+' started its demonstration during pickup');
        }
      }
      assert.equal(session.get().phase,'speaking',id);
      for(let n=0;n<100;n++)tick();
      const stamp=session.frame.seconds;
      session.togglePause();
      assert.equal(tick(),Infinity);
      assert.equal(session.frame.seconds,stamp);
      session.togglePause();
      const question=tourQuestion(tour,i);
      assert.equal(question.question,questions['answer-'+id].question);
      checkRecording('answer-'+id,question.answer);
      session.toggleQuestion();
      assert(session.get().questionOpen && session.get().paused);
      session.ask();
      assert.equal(session.get().phase,'answering');
      let opens=0;
      for(let n=0;n<1300 && session.get().phase==='answering';n++){
        tick();
        assert.equal(session.frame.seconds,stamp,id+' moved during question');
        if(session.frame.actors[0].mouth>.05) opens++;
      }
      assert(opens>25,id+' guide did not answer');
      assert.equal(session.get().phase,'speaking');
      assert.equal(readTourBookmark(tour),i);
      session.replay();
      tick();
      assert.equal(session.frame.seconds,0,id+' replay');
      // Leave before the premise of the next walking commentary. Exercise
      // the real state machine, including the passage into Gallery Three.
      const expectedBridge={
        'first-01':'Take a question','first-04':'Halfway,','first-06':'A little earlier',
        'first-14':'','first-15':'Welcome to Gallery Three','first-21':'A father',
        'first-22':'In the last room','first-26':'Whose word','first-27':'Northern India',
        'giants-02':'That photograph', 'giants-06':'Look just above', 'giants-09':'In here',
        'giants-12':'Kant once', 'giants-16':'We’ll stop', 'giants-17':'When we get through',
        'giants-20':'We’re going to stop',
      };
      if(Object.hasOwn(expectedBridge,id)){
        for(let n=0;n<160&&session.get().phase!=='speaking';n++)tick();
        assert.equal(session.get().phase,'speaking',id+' cannot replay before Next');
        session.next();
        assert.equal(session.get().phase,'walking',id+' did not depart');
        let view=pose,room=node,firstLine='';
        for(let n=0;n<1000&&session.get().phase==='walking';n++){
          const prior={...view};
          session.tick(view,.05,aspect,false,room,()=>true);
          const moved=step(room,prior,view,ready);
          if(moved.kind==='transition'){
            room=moved.transition.targetNode;
            view=moved.transition.arrival;
          }else assert.equal(moved.kind,'moved',id+' blocked during early Next');
          const state=session.get();
          if(state.phase==='walking'&&state.caption&&!firstLine){
            firstLine=state.caption;
            if(id==='first-15')assert.equal(room.id,tourNode(tour,i+1).id,'premature gallery welcome');
          }
        }
        const wanted=expectedBridge[id];
        assert.ok(wanted ? firstLine.startsWith(wanted) : !firstLine,id+' after Next heard '+firstLine);
        assert.equal(session.get().index,i+1);
        assert.notEqual(session.get().phase,'walking');
      }
      session.dispose();
    }
    // The time budget counts a walking commentary exactly once.
    let elapsed=0;
    for(let i=0;i<=stops.length;i++){
      const id=key(tour,i),rec=recordings[id],walk=recordings['walk-'+id];
      const stop=stops[i-1],node=tourNode(tour,i);
      const layout=node.layout;
      const mounted=stop && [...layout.exhibits,...layout.supplementalExhibits??[]].find(e=>e.id===stop.id);
      if(i) assert(mounted && stop.studyAssets.length,id+' no work');
      const duration=i?docentLeg(tour,i-1).duration:0;
      checkRecording(id,rec);
      if(walk){
        checkRecording('walk-'+id,walk);
        assert(!stop.transfer && duration>=walk.duration+2.6,id+' shortened walk');
      }
      const entryWait=stop?.transfer?1.65:.48;
      const {offset,linger}=visitTiming(tour,i,id);
      assert(offset>=0 && linger>0 && linger<=1.85);
      if(offset>0) {
        assert(directions[id][0].at===0 && offset<=directions[id][0].end-1,id+' leading speech');
        assert(rec.mouth.slice(0,Math.ceil(offset*20)).every(v=>v===0),id+' audible lead');
      }
      elapsed+=duration+entryWait;
      const cues=directions[id];
      assert(cues.every((d,j)=>d.at>=0 && d.at<d.end && d.end<=rec.duration+.08 && (!j||d.at>=cues[j-1].end-.01)),id+' bad stage interval');
      report.push({id,exhibit:stop?.id,gallery:node.publicGalleryNumber,zone:mounted?.zoneId,arrival:elapsed,
        duration:rec.duration,walk:duration,bridge:walk?.duration,transfer:stop?.transfer,entryWait,
        pickup:recordings['pickup-'+id]?.duration,answer:recordings['answer-'+id]?.duration,
        offset,linger,looking:cues.reduce((s,c)=>s+c.end-c.at,0)-offset,directions:cues.map(c=>c.at),end:elapsed+rec.duration-offset+linger});
      elapsed+=rec.duration-offset+linger;
    }

    for(const reduced of [false,true]){
      let node=tourNode(tour,0),pose;
      const aspect=reduced?390/844:16/9;
      let jumps=0,crossings=0;
      const session=createDocentSession(tour,node,false,()=>{},0,({targetNode,arrival})=>{
        assert(reduced || stops[session.get().index-1].transfer,'unplanned transfer');
        node=targetNode;
        pose=arrival;
        jumps++;
      });
      session.frame.ready=true;
      pose=findTourArrival(tour,0,session.view(0,aspect),false).arrival;
      const heard=new Set(),voices=new Set(),walked=new Set();
      let samples=0,frames=0;
      for(;frames<3600*20;frames++){
        const prev={...pose},initial=node;
        session.tick(pose,.05,aspect,reduced,node);
        if(initial===node){
          const next=step(node,prev,pose,ready);
          if(next.kind==='transition'){
            node=next.transition.targetNode;
            pose=next.transition.arrival;
            crossings++;
          }else assert.equal(next.kind,'moved');
        }
        const {phase,index,caption,speaker}=session.get(),f=session.frame;
        if(phase==='finished')break;
        if(phase==='walking'&&caption){
          walked.add(index);
          if (!first && reduced) {
            const [x,,z]=stops[index-1].object;
            const spot=session.view(index,aspect);
            const aim=localTourView(node,{...spot,yaw:Math.atan2(spot.x-x,spot.z-z)});
            assert(Math.hypot(pose.x-aim.x,pose.z-aim.z)<.001,'wrong exhibit during a still approach '+index);
            assert(Math.cos(pose.yaw-aim.yaw)>.999,'still approach looking away from work '+index);
          }
        }
        if(phase!=='speaking')continue;
        const id=key(tour,index);
        if(caption){
          heard.add(index);
          voices.add(speaker);
        }
        if(index){
          assert.equal(node.id,tourNode(tour,index).id,id+' wrong gallery');
          assert.equal(readTourBookmark(tour),index);
          const picked=target(node,pose);
          assert.equal(picked?.exhibitId??picked?.supplementalExhibitId,stops[index-1].id,id+' book');
        }
        if(!reduced&&f.seconds>0 && f.seconds<recordings[id].duration){
          const a=recordings[id].mouth,u=f.seconds*20,k=Math.floor(u);
          const value=(1-u+k)*(a[k]??0)+(u-k)*(a[k+1]??0);
          assert(Math.abs(f.actors[speaker].mouth-value)<1e-5,id+' face / recording disagreement');
          assert(f.actors.every((who,j)=>j===speaker||!who.mouth),id+' wrong face');
          samples++;
        }
      }
      assert.equal(session.get().phase,'finished');
      assert.equal(readTourBookmark(tour),0);
      assert.equal(heard.size,stops.length+1);
      assert.equal(voices.size,2);
      assert.equal(walked.size,first?24:7);
      assert.equal(crossings,first&&!reduced?5:0);
      assert.equal(jumps,first?(reduced?4:0):15);
      if(!reduced)assert(Math.abs(frames/20-elapsed)<8,'duration drift');
      console.log(tour.id,reduced?'reduced':'walk',frames/20,'s',heard.size,'encounters including reception,',walked.size,'bridges,',jumps,'transfers,',crossings,'crossings,',samples,'mouth samples');
      session.dispose();
    }
  }
  assert.equal(expected.size,Object.keys(longVisits[0].longVisit.recordings).length);
  console.log(expected.size,'distinct recordings, 50 answers and all selected chapter pickups verified.');
  if(process.argv.includes('--timings'))console.log(JSON.stringify(report));
} finally {
  await server.close();
}
