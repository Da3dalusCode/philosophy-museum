// Compare the actual guide motion with the 20 Hz speech track. No browser,
// rendering, audio playback or external voice service is involved.
import assert from 'node:assert/strict';
import {createServer} from 'vite';

const server=await createServer({
  configFile:false,appType:'custom',logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true,include:[]},
});
try {
  const {longVisits}=await server.ssrLoadModule('/src/data/museum/museumLongVisits.ts');
  const {createDocentMotion,speakerAt}=await server.ssrLoadModule('/src/components/MuseumGallery/museumDocentMotion.ts');
  const {tourNode,tourRecordingKey}=await server.ssrLoadModule('/src/components/MuseumGallery/museumDocentRoute.ts');
  const counts={};
  for (const tour of longVisits) {
    const motion=createDocentMotion(tour,tourNode(tour,0));
    const {recordings,directions}=tour.longVisit;
    counts[tour.id]=0;
    if (tour.id==='giants') {
      const key='giants-00',clip=recordings[key],shown=directions[key][3];
      const model=t=>motion.view(0,16/9,t);
      const indicate=t=>{
        motion.rest(0,t,model(t),clip);
        return motion.frame.actors[0].gesture;
      };
      for (const d of directions[key].slice(1,3)) {
        assert.equal(indicate(d.at),0,'Gesture over a private question');
        assert.equal(model(d.end).yaw,model(0).yaw,'Left the question before the answer');
      }
      assert(indicate(shown.end+.7)>.85,'Missing invitation to see the model');
      assert(model(shown.at+3.5).yaw>model(0).yaw+.8,'Reception model out of view');
      assert.equal(model(clip.duration).yaw,model(0).yaw,'Missed departure');
    }
    for (const [i,stop] of tour.stops.entries()) {
      const key=tourRecordingKey(tour,i+1),clip=recordings[key];
      const viewer=motion.view(i+1,16/9);
      function point(t,track=clip,reduced=false,answering=false) {
        motion.rest(i+1,t,viewer,track,reduced,answering);
        return motion.frame.actors[0].gesture;
      }
      const opening=directions[key][0];
      assert(stop.indicate.length>0 && stop.indicate.length<=3,key+' invitation count');
      if (opening.at===0) assert(stop.indicate[0][0]>=opening.end-.6,key+' points during the silent arrival');
      let previous=-Infinity;
      for (const [a,b] of stop.indicate) {
        counts[tour.id]++;
        const label=key+' at '+a.toFixed(2)+' s';
        assert(a>=0 && b<clip.duration && a-previous>=11,label+' repeated or out of range');
        assert(b-a>=1.5 && b-a<=3.5,label+' reach duration');
        const peak=(a+b)/2;
        assert.equal(point(peak),1,label+' no extension');
        assert.equal(point(peak,clip,true),0,label+' reduced motion');
        assert.equal(point(peak,clip,false,true),0,label+' answering');
        const pickup=recordings['pickup-'+key];
        if (pickup && peak<pickup.duration) assert.equal(point(peak,pickup),0,label+' chapter introduction');
        let extended=0,voiced=0;
        for (let n=Math.ceil(a*20);n<b*20;n++) {
          assert.equal(speakerAt(clip,n/20),0,label+' interrupts a visitor');
          if (point(n/20)<.99) continue;
          extended++;
          if (clip.mouth[n]>0) voiced++;
        }
        assert(voiced>=extended*.4,label+' held out in silence');
        previous=b;
      }
      if (key==='first-02') {
        // Title, painted hands, Diogenes. Each phrase follows a looking pause.
        for (const word of [5,35.485,60.695]) {
          assert.equal(point(word-.65),0,'early Athens gesture at '+word);
          assert(point(word)>.5 && point(word+.3)===1,'missed Athens phrase at '+word);
          assert.equal(point(word+2.8),0,'late Athens release at '+word);
        }
      }
      if (key==='giants-10') {
        const [raise,lower]=stop.indicate[0];
        assert.equal(point(raise),0,'Spinoza starts with the hand already raised');
        assert.equal(point(raise+.7),1,'Spinoza hand gesture');
        const guide=motion.frame.actors[0];
        assert(guide.subject[1]>1.7 && Math.hypot(guide.subject[0]-guide.x,guide.subject[2]-guide.z)<.55);
        assert.equal(point(lower+.1),0);
      }
      if (key==='giants-11') assert(stop.indicate[0][0]>15.95,'obscured the billiard experiment');
    }
  }
  assert.deepEqual(counts,{first:47,giants:41},'lost a spoken gesture cue');
  console.log('Verified 47 First Walk and 41 Giants gestures against the recorded speech and guide motion.');
} finally {
  await server.close();
}
