import {Relief} from './museumFinalOrnament';
import {mechanism} from './museumInstrumentCabinet';
import {cabinet, Inlay, shade, tau, teal, wheel} from './museumRidgeCraft';
import {arm, kilnDoor, shutter, valley} from './museumRidgeValley';
import {makeAir} from './museumRidgeAir';
import {createRidgeMotion,type RidgeMotion} from './museumRidgeMotion';

// Three engraved faces on the small triangular drum in the lower register.
function plate(words:string,height:number) {
  const p=new Relief();
  p.quad([-.868,-.095,.055],[.868,-.095,.055],[.868,.095,.055],[-.868,.095,.055],teal);
  p.title(words,0,0,.061,height);
  return p;
}

function* assemble({group,part}:ReturnType<typeof mechanism>) {
  const p = new Inlay();
  yield* cabinet(p);
  yield* valley(p);
  yield;
  part('Nyāya · Over the ridge',p);
  yield;
  part('Cabinet shadow',shade());
  const drum=[
    part('Gilt inscription',plate('OVER THE RIDGE',.111),0,-1.026,.19),
    part('Report',plate('POTTER · WOODSMOKE',.09),0,-1.026,.19),
    part('Observation',plate('FIRE IN THE KILN',.105),0,-1.026,.19),
  ];
  yield;
  const left=part('Left windlass',wheel(),-1.245,-1.025,.236);
  const right=part('Right windlass',wheel(),1.245,-1.025,.236);
  yield;
  const falls=part('Left ridge',shutter(-1));
  yield;
  const kiln=part('Right ridge',shutter(1));
  yield;
  const witness=part('The potter',arm(),.244,-.275,.145);
  const door=part('Kiln door',kilnDoor(),.719,-.357,.139);
  const air=makeAir();
  group.add(air.mesh);
  function sample(motion:RidgeMotion,time:number) {
    for(let i=0;i<drum.length;i++) {
      const angle=(i-motion.potter-motion.door)*tau/3;
      drum[i].rotation.x=angle;
      drum[i].visible=Math.cos(angle)>-.1;
    }
    left.rotation.z=-motion.left*3.93;
    right.rotation.z=motion.right*3.93;
    falls.position.y=-.838*motion.left;
    kiln.position.y=-.838*motion.right;
    witness.rotation.z=-1.32+motion.potter*1.645;
    door.position.x=.719+motion.door*.322;
    air.sample(time,motion.door);
  }
  return {sample,dispose:()=>air.mesh.material.dispose()};
}

// Build in short pieces as the hall becomes resident. A direct arrival
// completes any unfinished pieces together, before showing the first state.
export function makeRidge(defer=false) {
  const assembly=mechanism();
  const job=assemble(assembly);
  const {group}=assembly;
  group.scale.z=.795;
  group.visible=false;
  let state:ReturnType<typeof job.next>;
  function prepare() {
    if (!state?.done) {
      state=job.next();
      if (state.done) {
        state.value.sample(createRidgeMotion(),0);
        group.visible=true;
      }
    }
    return state.done;
  }
  if (!defer) while (!prepare()) { /* direct arrival */ }
  return {
    group,prepare,
    sample(motion:RidgeMotion,time:number) {
      while (!state?.done) prepare();
      state.value.sample(motion,time);
    },
    dispose() {
      if (state?.done) state.value.dispose();
      assembly.dispose();
    },
  };
}
