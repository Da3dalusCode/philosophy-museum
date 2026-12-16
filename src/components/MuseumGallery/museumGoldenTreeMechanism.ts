import {mechanism} from './museumInstrumentCabinet';
import {axle, barred, branch, branchLabels, jointY, treeFrame, ways} from './museumTreeEnamel';
import {cameo, eyes, Goldwork, type Beast} from './museumTreePortraits';

const timings=[1.66,1.78,2.61,3.17,3.48,2.22,2.22];
export function createTreeMotion() {
  let elapsed=timings[0],step=0;
  return {
    get step(){return step;},
    get progress(){return elapsed/timings[step];},
    get moving(){return elapsed<timings[step];},
    advance(instinct=false){
      if (this.moving) {
        elapsed=timings[step];
        return;
      }
      step=step>=5 ? 0 : step===4 && instinct ? 6 : step+1;
      elapsed=0;
    },
    reset(){step=0; elapsed=timings[0];},
    tick(dt:number,reduced:boolean){
      elapsed=reduced ? timings[step] : Math.min(timings[step],elapsed+dt);
    },
  };
}

type Motion=ReturnType<typeof createTreeMotion>;
const smooth=(t:number,a=0,b=1)=>{
  const s=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return s*s*(3-2*s);
};
const between=(a:number,b:number,f:number)=>a+(b-a)*f;

type Assembly=ReturnType<typeof mechanism>;
function puppet({part}:Assembly,species:Beast,lane:number) {
  const arm=part(species+' bough',branch(lane===1 ? .022 : .047),0,jointY,.069+.017*lane);
  const head=part(species+' cameo',cameo(species));
  const pupils=new Goldwork();
  if (species!=='DONKEY') eyes(pupils,species,false);
  const gaze=species!=='DONKEY' ? part(species+' eyes',pupils) : null;
  return (x:number,y:number,awake:number,tilt=0)=>{
    // Extend each branch on its own depth plane, then counter-rotate the
    // portrait to keep the engraving upright. A sleeper tips to one side.
    arm.rotation.z=-Math.atan2(x,y-jointY);
    arm.scale.y=Math.hypot(x,y-jointY);
    head.position.set(x,y,.14);
    head.rotation.z=(1-awake)*(species==='LION' ? -.135 : .154)+tilt;
    if (gaze) {
      gaze.visible=awake>.015;
      gaze.position.copy(head.position);
      gaze.rotation.z=head.rotation.z;
      gaze.scale.y=Math.max(.01,awake);
    }
  };
}

function* construct(assembly:Assembly) {
  const {part}=assembly;
  part('Porphyry · The golden tree',treeFrame());
  yield;
  const pin=part('Gilt pivot',axle(),0,jointY,.158);
  const lion=puppet(assembly,'LION',0);
  yield;
  const donkey=puppet(assembly,'DONKEY',1);
  yield;
  const dog=puppet(assembly,'DOG',2);
  yield;
  const sleep=part('Asleep and awake',branchLabels(false),0,-.605,.127);
  const answers=part('Reason and instinct',branchLabels(true),0,.414,.12);
  yield;
  const trails=part('Three paths',ways(),0,-.105,.064);
  const left=part('First path excluded',barred(),-.87,.84,.106);
  const right=part('Second path excluded',barred(),.87,.84,.106);

  function sample(motion:Motion) {
    const t=motion.progress;
    const step=motion.step;
    // The lion moves across only after the donkey rises. The dog comes
    // down into the vacated space. This keeps all three faces in view.
    const sorted=step===1?smooth(t):step===2?1:step===3?1-smooth(t,.69,.99):0;
    const cross=step===2?smooth(t,.255,.749):step===3?1-smooth(t,.207,.656):0;
    const dogDown=step===2?smooth(t,.67,1):step===3?1-smooth(t,.025,.295):0;
    const donkeyUp=step===2?smooth(t,0,.33):step===3?1-smooth(t,.606,.931):0;
    const trial=step===3?smooth(t,.673,1):step>=4?1:step===0?1-smooth(t):0;
    // Test two paths in turn. Only the third one receives an unbroken
    // run. Both exclusions remain in place while the visitor considers it.
    const testLeft=step===4 ? smooth(t,.02,.157)-smooth(t,.193,.298) : 0;
    const testRight=step===4 ? smooth(t,.301,.438)-smooth(t,.474,.579) : 0;
    const sniff=testRight-testLeft;
    const sprint=step===4?smooth(t,.628,.958):step>=5||step===0?1:0;
    const lionAwake=step===2?smooth(t,.03,.168):step===0?1-smooth(t,.658,.934):step>2?1:0;
    const dogAwake=step===3?smooth(t,.01,.135):step===0?1-smooth(t,.58,.85):step>3?1:0;
    const bob=step===4?.032*Math.sin(5*Math.PI*sprint):0;
    const swing=step>=5 ? (step===5 ? -1:1)*.31*Math.sin(Math.PI*smooth(t,.041,.821)) : 0;
    lion(between(-.953,-.98+1.96*cross,sorted)-.044*trial,
      between(.167,.027,sorted)-.352*trial-.028*Math.sin(Math.PI*cross),lionAwake);
    donkey(between(.953,.851,sorted)-.377*donkeyUp+.044*trial,
      between(.167,.312,sorted)+.574*donkeyUp-.352*trial,1);
    dog(-.464*sorted-.399*dogDown+swing+.249*sniff,
      .945-.059*sorted-.574*dogDown-1.05*trial*(1-sprint)+bob+.349*Math.abs(sniff),
      dogAwake,-.268*sniff-.31*swing);

    const span=step===1?smooth(t,.128,.758):step===2?1:step===3?1-smooth(t,0,.19):0;
    sleep.visible=span>.002;
    sleep.scale.y=Math.max(.001,span);
    const paths=step===3?smooth(t,.537,1):step===4?1:step>=5?1-smooth(t,0,.312):0;
    trails.visible=paths>.002;
    trails.scale.y=Math.max(.001,paths);
    const rejectL=step===4?smooth(t,.144,.198):step>=5?1-smooth(t,0,.15):0;
    const rejectR=step===4?smooth(t,.425,.479):step>=5?1-smooth(t,0,.15):0;
    left.visible=rejectL>.002;
    right.visible=rejectR>.002;
    left.scale.setScalar(Math.max(.001,rejectL));
    right.scale.setScalar(Math.max(.001,rejectR));
    const reply=step>=5?smooth(t,.183,.618):step===0?1-smooth(t,0,.277):0;
    answers.visible=reply>.002;
    answers.scale.y=Math.max(.001,reply);
    pin.rotation.z=(sorted+cross+trial+sprint*trial+reply)*2*Math.PI/7;
  }
  return sample;
}

export function makeGoldenTree(defer=false) {
  const assembly=mechanism();
  const job=construct(assembly);
  const {group}=assembly;
  group.visible=false;
  let state:ReturnType<typeof job.next>;
  function prepare(){
    if (!state?.done) {
      state=job.next();
      if (state.done) {
        state.value(createTreeMotion());
        group.visible=true;
      }
    }
    return state.done;
  }
  if (!defer) while (!prepare()) { /* the direct visit needs every part */ }
  return {
    group,prepare,
    sample(motion:Motion){
      while (!state?.done) prepare();
      state.value(motion);
    },
    dispose:assembly.dispose,
  };
}
