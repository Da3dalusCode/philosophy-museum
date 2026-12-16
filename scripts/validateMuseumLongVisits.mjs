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
  const {tourNode,tourRecordingKey:key,findTourArrival,readTourBookmark}=await scene('museumDocentRoute');
  const {docentLeg}=await scene('museumDocentPath');
  const {resolveMuseumStep:step}=await scene('museumHallTransitions');
  const {museumHallEntryReadinessKey:entry}=await scene('museumRuntime');
  const {resolveMuseumInteractionTargetAtPose:target}=await scene('museumInteractionTarget');
  const {mountLongDisplay}=await scene('museumLongVisitDisplays');
  const ready = new Set(connections.map(c=>entry(nodes.find(n=>n.id===c.targetNodeId).publicHallId,c.targetEntranceId)));
  const shown = new Set();
  for(const k of ['first-02','first-04','first-07','first-19','first-24','first-26','giants-09']) {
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
    assert.equal(stops.length,first?28:18);
    assert.equal(stops.filter(s=>s.transfer).length,first?0:14);
    assert.deepEqual(chapters.map(c=>c.first),first?[1,9,16,21]:[1,5,9,13]);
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
      if (['first-02','first-04','first-07','first-19','first-24','first-26','giants-09'].includes(id))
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
      elapsed+=duration+entryWait;
      const cues=directions[id];
      assert(cues.every((d,j)=>d.at>=0 && d.at<d.end && d.end<=rec.duration+.08 && (!j||d.at>=cues[j-1].end-.01)),id+' bad stage interval');
      report.push({id,exhibit:stop?.id,gallery:node.publicGalleryNumber,zone:mounted?.zoneId,arrival:elapsed,
        duration:rec.duration,walk:duration,bridge:walk?.duration,transfer:stop?.transfer,entryWait,
        pickup:recordings['pickup-'+id]?.duration,answer:recordings['answer-'+id]?.duration,
        looking:cues.reduce((s,c)=>s+c.end-c.at,0),directions:cues.map(c=>c.at),end:elapsed+rec.duration+1.85});
      elapsed+=rec.duration+1.85;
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
        if(phase==='walking'&&caption)walked.add(index);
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
      assert.equal(walked.size,first?24:4);
      assert.equal(crossings,first&&!reduced?5:0);
      assert.equal(jumps,first?(reduced?4:0):14);
      if(!reduced)assert(Math.abs(frames/20-elapsed)<8,'duration drift');
      console.log(tour.id,reduced?'reduced':'walk',frames/20,'s',heard.size,'encounters including reception,',walked.size,'bridges,',jumps,'transfers,',crossings,'crossings,',samples,'mouth samples');
      session.dispose();
    }
  }
  assert.equal(expected.size,Object.keys(longVisits[0].longVisit.recordings).length);
  console.log(expected.size,'distinct recordings, 46 answers and all selected chapter pickups verified.');
  if(process.argv.includes('--timings'))console.log(JSON.stringify(report));
} finally {
  await server.close();
}
