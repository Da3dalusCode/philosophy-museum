import {Quaternion,MathUtils} from 'three'
import poses from './reach.json'
// Preserve the welcome and maquette poses from this cast. The source rig
// switches targets abruptly when the exchange ends with the point in progress.
// Overlap the bones through the transition, with the wrist following the elbow.
export function prepareReach(model){
  const channels=Object.keys(poses[0].pose).map(name=>({
    bone:model.getObjectByName(name),
    delay:name==='RightArm'?0:name==='RightForeArm'?.052:.092,
    keys:poses.map(p=>new Quaternion().fromArray(p.pose[name]).normalize())
  }))
  const mix=new Quaternion(),ease=MathUtils.smoothstep
  return (clip,t,still)=>{
    if(still||clip!=='first-00'||t<=.21||t>=4.18)return
    const welcome=t<1.85
    const blend=welcome?ease(t,.21,.51)*(1-ease(t,1.44,1.85))
      :ease(t,1.85,2.36)*(1-ease(t,3.83,4.18))
    const j=welcome?0:1
    for(const {bone,delay,keys} of channels){
      const u=welcome?ease(t-delay,.46,1.22):ease(t-delay,2.37,3.69)
      mix.slerpQuaternions(keys[j],keys[j+1],u)
      bone.quaternion.slerp(mix,blend)
    }
    channels[0].bone.updateWorldMatrix(true,true)
  }
}
