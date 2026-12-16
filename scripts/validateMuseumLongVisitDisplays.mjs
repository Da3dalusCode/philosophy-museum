// Sample the same models in narration time, in both directions, without
// requiring a browser, an audio device or a copy of a recording.
import assert from 'node:assert/strict';
import {createServer} from 'vite';

const server=await createServer({
  configFile:false, appType:'custom', logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false}, optimizeDeps:{noDiscovery:true,include:[]},
});
const component=name=>server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
const data=name=>server.ssrLoadModule('/src/data/museum/'+name+'.ts');
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b);
try {
  const {longVisitDirections:d}=await data('museumLongVisitDirections');
  const {guidedReels,guidedRunner,guidedLamp,guidedSequence,guidedBronze,guidedBilliards,
    mountLongDisplay,longDisplayReady}=await component('museumLongVisitDisplays');
  const {createTreeMotion,makeGoldenTree}=await component('museumGoldenTreeMechanism');
  const {createRidgeMotion}=await component('museumRidgeMotion');
  const {makeCave}=await component('museumCaveMechanism');
  const {makeBilliards}=await component('museumInstrumentBilliards');
  const {guidedInstrumentTiming}=await component('museumInstrumentExperience');
  const {MUSEUM_HUME_VISIT}=await data('museumInstrumentGeometry');
  const wait=guidedInstrumentTiming[MUSEUM_HUME_VISIT.id].wait;
  const cave=makeCave(),table=makeBilliards();
  near(d['giants-09'][1].end,6.26);
  assert(d['giants-09'][2].end>=15.93,'speech covers the hidden collision or the return');
  const branches=makeGoldenTree(),still=createTreeMotion();
  const dog=t=>{
    guidedSequence('first-19',still,t,true);
    branches.sample(still);
    return branches.group.getObjectByName('DOG cameo').position.x;
  };
  const test=d['first-19'][5].at;
  assert(dog(test+.5)<0 && dog(test+1.6)>0);
  near(dog(test+3),0);
  assert(dog(d['first-19'][6].at+1)>0);
  branches.dispose();

  assert(longDisplayReady('first-03'));
  for (const key of ['first-02','first-04','first-07','first-19','first-24','first-26','giants-09']) {
    assert(!longDisplayReady(key));
    let prepared=false;
    const first=mountLongDisplay(key,()=>prepared);
    assert(!longDisplayReady(key));
    prepared=true;
    assert(longDisplayReady(key));
    const second=mountLongDisplay(key);
    first();
    assert(longDisplayReady(key));
    second();
    assert(!longDisplayReady(key));
  }

  for (const reduced of [false,true]) {
    const reel=t=>guidedReels(t,reduced);
    for (const [i,to] of [1,2,3,0].entries()) {
      const {at,end}=d['first-02'][i+2];
      assert.equal(reel(at-.01)[1],i);
      assert.deepEqual(reel(end),[i,to,1]);
    }
    assert.deepEqual(reel(0),[0,0,1]);
    const release=d['first-04'][1],runner=t=>guidedRunner(t,reduced);
    assert.equal(runner(release.at-.01),0);
    assert(runner(release.at+4)>0 && runner(release.at+4)<11.6);
    assert(runner(release.end-.1)>=11.6);
    assert.equal(runner(0),0);

    const light=t=>{
      cave.sample(6.5,guidedLamp(t,reduced));
      return ['Horse','Vessel','Horse • projection'].map(name=>cave.group.getObjectByName(name).position.x);
    };
    const start=light(0),finish=light(d['first-07'][1].end);
    assert.deepEqual(start.slice(0,2),finish.slice(0,2));
    assert(Math.abs(start[2]-finish[2])>.3);
    assert.deepEqual(light(95),finish);
    assert.deepEqual(light(0),start);

    const tree=createTreeMotion(),ridge=createRidgeMotion();
    for (const [i,step] of [[6,6],[2,1],[4,3],[3,2],[5,4],[5,4],[0,0]]) {
      guidedSequence('first-19',tree,d['first-19'][i].end,reduced);
      assert.equal(tree.step,step);
      assert(!tree.moving);
    }
    for (const [i,step] of [[1,1],[2,3],[3,4],[5,5],[4,4],[0,0]]) {
      guidedSequence('first-24',ridge,d['first-24'][i].end-.01,reduced);
      assert.equal(ridge.step,step);
      assert.deepEqual([ridge.left,ridge.right,ridge.potter,ridge.door],
        [1,3,4,5].map(n=>Number(step>=n)));
    }
    for (const [i,lamps] of [[1,[0,1,0]],[2,[1,1,0]],[3,[1,1,0]],[4,[1,1,1]],[0,[1,0,0]]]) {
      const result=guidedBronze(d['first-26'][i].end,reduced);
      result.forEach((value,j)=>near(value,lamps[j]));
    }

    const time=t=>guidedBilliards(t,reduced,table,wait);
    near(time(7.23),table.hold);
    near(time(11.14),table.hold);
    near(time(15.94),table.duration);
    const shot=t=>{
      table.sample(time(t));
      return ['Ivory','Red','Brass shutter'].map(name=>table.group.getObjectByName(name).position.toArray());
    };
    const closed=shot(8);
    assert.deepEqual(shot(11.14),closed);
    assert(shot(12.4)[1][0]>.6);
    assert.deepEqual(shot(8),closed);
    assert(shot(0)[2][1]<closed[2][1]-.2);
    if (!reduced) {
      for (const t of [1.5,4.5,11.43,14.43]) assert.equal(table.sample(time(t+.01),time(t-.01)),1);
      near(time(15.93),12);
    }
  }
  cave.dispose();
  table.dispose();
  console.log('Seven guided displays passed: readiness, cue order, holds, rewind and reduced motion.');
} finally {
  await server.close();
}
