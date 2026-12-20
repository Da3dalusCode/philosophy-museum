// Exercise audio scheduling independently of rendering or the voice service.
// For naturalness and pronunciation listen to the actual takes in the room.
import assert from 'node:assert/strict';
import {setImmediate} from 'node:timers/promises';
import {createServer} from 'vite';

const server=await createServer({
  configFile:false,appType:'custom',logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true,include:[]},
});
const scene=name=>server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
const data=name=>server.ssrLoadModule('/src/data/museum/'+name+'.ts');
globalThis.window={location:{search:''}};
globalThis.document={hidden:false};
Object.defineProperty(globalThis,'localStorage',{value:{getItem:()=>null,setItem(){},removeItem(){}}});

try {
  const {longVisits}=await data('museumLongVisits');
  const {museumDocentTours}=await data('museumDocentTours');
  const {museumWitnessTour}=await data('museumWitnessTour');
  const {museumDocentScript}=await data('museumDocentScript');
  const {spokenCue}=await data('museumSpokenCue');
  const {createDocentSession}=await scene('museumDocentSession');
  const {speakerAt}=await scene('museumDocentMotion');
  const {tourNode,tourRecordingKey,findTourArrival}=await scene('museumDocentRoute');
  const {walkingSpeechPlan}=await scene('museumWalkingSpeech');
  const {walkingBridge,bridgePickup}=await scene('museumVisitTiming');
  const {createInstrumentPlayback,guidedInstrumentTiming}=await scene('museumInstrumentExperience');
  const {museumPoseToWorld}=await scene('museumWorldTransform');
  const {docentLeg,arc}=await scene('museumDocentPath');
  const {resolveMuseumStep}=await scene('museumHallTransitions');
  const {MUSEUM_RUNTIME_NODES:nodes,MUSEUM_DIRECTED_CONNECTIONS:connections}=await data('museumBuildingRuntime');
  const {museumHallEntryReadinessKey:entry}=await scene('museumRuntime');
  const ready=new Set(connections.map(c=>entry(nodes.find(n=>n.id===c.targetNodeId).publicHallId,c.targetEntranceId)));

  // A stalled frame, a question, and a replay must all land on the exact
  // same part of the mechanism without accumulating wall-clock drift.
  const {makeBilliards,makeMusicBox}=await scene('museumInstrumentMechanisms');
  for (const [model,key,contact] of [
    [makeBilliards(),'hume-causation-billiard-table',11.43],
    [makeMusicBox(),'husserl-time-consciousness',12.75],
  ]) {
    const clock=createInstrumentPlayback(model),cue=guidedInstrumentTiming[key];
    clock.restart(cue.delay,cue.wait);
    for (const t of [0,1.2,contact-2,contact-2,contact-.01,contact+.01,0,contact-.01,contact+.01]) {
      clock.follow(t,cue);
      const hit=!!model.sample(clock.time,clock.consumePrevious());
      if (Math.abs(t-contact)<.02) assert.equal(hit,t>contact,key+' missed the protected sound');
    }
    model.dispose();
  }

  assert.equal(spokenCue({cues:[{at:0,text:'A word'},{at:3,text:'across captions'}]},'word across'),2/12);
  // Sartre's first question shares a caption with the previous sentence.
  // The answer pause must not count as part of the spoken sentence.
  assert.equal(spokenCue({duration:5,cues:[{at:0,text:'Pay attention. Did we miss it?'}]},
    'Did we miss it?',[{at:2,end:5}]),1);
  // Check where each cue landed. A new cue must not hide a missing one
  // elsewhere in the count, including the second looks and the farewell.
  const countsByStop=counts=>counts.flatMap((n,i)=>Array(n).fill(i+1));
  const expected={
    first:{
      address:[1,3,6,8,10,15,17,18,19,21,21,22,23,26],
      looks:[6,7,9,11,13,14,15,16,17,18,19,19,23,24,25,27,28,28],
      closeup:[8,9,15,22],
    },
    giants:{
      address:countsByStop([8,4,2,3,3,2,2,3,3,3,1,3,2,2,2,2,2,3,2,2,2,5]),
      looks:[1],
      shots:countsByStop([20,8,6,9,7,8,7,7,6,7,5,10,5,5,9,5,7,7,6,5,6,12]),
    },
  };
  assert.deepEqual(longVisits.map(t=>t.id),Object.keys(expected));
  const recaps=['first-07','first-16','first-22','first-23'];
  const trims=['first-02','first-05','first-27','first-28'];
  const heard=[],trimmed=[];
  for(const {id,stops,longVisit:{recordings}} of longVisits){
    for(let i=0;i<stops.length;i++){
      const key=n=>id+'-'+String(n).padStart(2,'0');
      const k=key(i+1),prior=recordings[key(i)],regular=recordings['walk-'+k];
      const full=walkingBridge(k,prior,prior.duration,recordings);
      assert.equal(full,regular,k+' full walk changed');
      const early=walkingBridge(k,prior,1,recordings);
      if (recaps.includes(k)){
        assert.ok(early && early===recordings['pickup-'+k],k+' missing context');
        heard.push(k);
      }else if(k==='first-15')assert.equal(early,undefined);
      else assert.equal(early,regular);
      if(!early)continue;
      const offset=bridgePickup(k,early);
      if(offset){
        const frame=Math.round(offset*20);
        assert.ok(early.mouth.slice(frame-2,frame+2).every(v=>v===0));
        assert.ok(early.cues.some(c=>c.at>offset&&c.at-offset<=.28));
        trimmed.push(k);
      }
    }
  }
  assert.deepEqual(heard,recaps);
  assert.deepEqual(trimmed,trims);
  for(const tour of longVisits){
    for(const kind of Object.keys(expected[tour.id])){
      const indices=tour.stops.flatMap((s,i)=>kind==='closeup'
        ? s.closeup ? [i+1] : [] : s[kind].map(()=>i+1));
      assert.deepEqual(indices,expected[tour.id][kind],tour.id+' '+kind);
    }
  }
  const giants=longVisits[1];
  for (const [i,stop] of giants.stops.entries()) {
    const key=tourRecordingKey(giants,i+1);
    const track=giants.longVisit.recordings[key];
    assert.equal(stop.shots[0].word,0,key+' opening shot');
    assert.equal(stop.shots.at(-1).height,0,key+' must leave at normal magnification');
    for (const [n,shot] of stop.shots.entries()) {
      assert(shot.word<track.duration+.001 && shot.hold>=0,key+' outside the talk');
      assert.equal(shot.centre.length,3);
      assert(shot.centre.every(Number.isFinite));
      if(n) {
        const previous=stop.shots[n-1];
        assert(shot.word>=previous.word+shot.transition && shot.transition>=2.2,key+' rushed turn');
      }
    }
  }
  const old=[...museumDocentTours,museumWitnessTour];
  for (const tour of old) {
    for (const [i,stop] of tour.stops.entries()) {
      const id=tourRecordingKey(tour,i+1), clip=museumDocentScript[id];
      for (const [a,b] of stop.indicate) {
        assert.equal(speakerAt(clip,(a+b)/2),0,id+' guide points during guest line');
        assert(b-a>=1.25 && b<=clip.duration,id+' missed gesture');
      }
    }
  }
  assert.equal(old.flatMap(t=>t.stops.flatMap(s=>s.indicate)).length,68,'lost an invitation to look');

  const tour=longVisits[0], clips=tour.longVisit.recordings, map=clips['walk-first-01'];
  for (const n of [3,7,10]) {
    const key='giants-'+String(n).padStart(2,'0');
    const bridge=giants.longVisit.recordings['walk-'+key];
    const duration=docentLeg(giants,n-1).duration;
    const {start}=walkingSpeechPlan(key,bridge,duration);
    const tail=duration-start-bridge.duration;
    assert(tail>=0 && tail<.5,key+' cue before the partition or after the arrival');
  }
  const approach=docentLeg(tour,0).duration;
  const {split}=walkingSpeechPlan('first-01',map,approach);
  assert(split,'No clean pause before the map invitation');
  const unsafe={...map,mouth:map.mouth.map(()=>.4)};
  assert(!walkingSpeechPlan('first-01',unsafe,approach).split,'cut across speech');
  // Use an independent clock. A late animation tick must never let a word
  // escape the first buffer before the visitor is facing the map.
  let now=0;
  const starts=[];
  globalThis.fetch=async src=>({ok:true,arrayBuffer:()=>Object.values(clips).find(c=>c.src===src)});
  globalThis.AudioContext=class {
    get currentTime(){return now;}
    state='running';
    async resume(){}
    async close(){}
    async decodeAudioData(clip){return clip;}
    createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){}}};}
    createBufferSource(){
      return {
        start(when,offset,duration){starts.push({clip:this.buffer,offset,duration,now});},
        connect(){return this;},stop(){},disconnect(){},
      };
    }
  };
  for (const reduced of [false,true]) {
    const aspect=390/844;
    now=0;
    starts.length=0;
    let node=tourNode(tour,0),pose,depart,mapSeen,arrival;
    const session=createDocentSession(tour,node,true,()=>{},0,destination=>{
      node=destination.targetNode;
      pose=destination.arrival;
    });
    pose=findTourArrival(tour,0,session.view(0,aspect),false).arrival;
    // A slow guest must not cause the welcome to play under the entry still.
    for (let i=0;i<160;i++) {
      now+=.05;
      await setImmediate();
      session.tick(pose,.05,aspect,reduced,node);
    }
    assert.equal(session.get().phase,'meeting','revealed an incomplete reception');
    assert.equal(starts.length,0,'spoke before the group arrived');
    session.frame.ready=true;
    for (let frame=0;frame<2400;frame++) {
      const before=node,oldPose={...pose};
      now+=.05;
      await setImmediate();
      session.tick(pose,.05,aspect,reduced,node);
      if (before===node) {
        const step=resolveMuseumStep(node,oldPose,pose,ready);
        if (step.kind==='transition') {
          node=step.transition.targetNode;
          pose=step.transition.arrival;
        } else assert.equal(step.kind,'moved');
      }
      const {phase,index,caption,unavailable}=session.get();
      assert(!unavailable,'unexpected fallback to captions');
      if (phase==='walking') {
        depart??=now;
        if (caption.includes('little blue map')) {
          mapSeen??=now;
          assert.equal(node.id,tourNode(tour,1).id);
          const {x,z,yaw}=museumPoseToWorld(node,pose);
          const [mx,,mz]=tour.stops[0].object;
          assert(Math.abs(arc(yaw,Math.atan2(x-mx,z-mz)))<.15,'map outside central view');
        }
      }
      if (phase==='speaking' && index===1 && caption) {
        arrival=now;
        break;
      }
    }
    const buffers=starts.filter(s=>s.clip===map);
    assert.equal(buffers.length,2);
    assert.equal(buffers[0].offset,0);
    assert.equal(buffers[0].duration,split.at);
    assert.equal(buffers[1].offset,split.at);
    assert(arrival>mapSeen && arrival-mapSeen<7,'map cue disconnected from the next line');
    if (reduced) assert(buffers[1].now-buffers[0].now<split.at+.2,'added a walk to reduced motion');
    else assert(mapSeen-depart>approach-5,'spoke before the turn');
    console.log(reduced?'Reduced':'Walking','map caption at', (mapSeen-depart).toFixed(2),
      's after departure. Next caption', (arrival-mapSeen).toFixed(2),'s later.');
    session.dispose();
  }
} finally {
  await server.close();
}
