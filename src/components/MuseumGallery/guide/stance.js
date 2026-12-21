import {Vector3,Quaternion,MathUtils} from 'three'

const v=(...p)=>new Vector3(...p)
const q=()=>new Quaternion()
const ease=MathUtils.smoothstep
const vertical=v(0,1,0)

// Use the retargeted bones as the input every frame. Work in actor space,
// independent of heading, and stop applying the pose while striding.
export function prepareStance(model){
  const bone=name=>model.getObjectByName(name)
  const pelvis=bone('Hips'),spine=bone('Spine'),head=bone('Head')
  const inv=model.matrixWorld.clone(),world=q()
  const local=b=>v().setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv)
  const orientation=b=>b.getWorldQuaternion(q()).premultiply(world.clone().invert())
  function orient(b,r){
    b.quaternion.copy(orientation(b.parent)).invert().multiply(r)
    b.updateWorldMatrix(false,true)
  }
  function aim(b,end,direction){
    const old=local(end).sub(local(b)).normalize()
    orient(b,q().setFromUnitVectors(old,direction.normalize()).multiply(orientation(b)))
  }
  function leg(side,sign){
    const hip=bone(side+'UpLeg'),knee=bone(side+'Leg'),foot=bone(side+'Foot')
    const A=knee.position.length(), B=foot.position.length()
    const ankle=v()
    return {
      save(){ankle.copy(local(foot))},
      fit(rest){
        const saved=orientation(foot)
        const target=ankle.clone().addScaledVector(sign>0?v(.016,0,-.004):v(.010,0,.061),rest)
        const ray=target.sub(local(hip))
        const d=Math.min(ray.length(),A+B-.00001)
        ray.normalize()
        const along=(A*A+d*d-B*B)/(2*d)
        const pole=v(sign*.18,0,1)
        pole.addScaledVector(ray,-ray.dot(pole)).normalize()
        const bend=ray.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,A*A-along*along)))
        const source=local(knee).sub(local(hip))
        const mix=ease(rest,0,.62)
        aim(hip,knee,source.lerp(bend,mix))
        const lower=ray.multiplyScalar(d).sub(bend)
        aim(knee,foot,local(foot).sub(local(knee)).lerp(lower,mix))
        orient(foot,saved.premultiply(q().setFromAxisAngle(vertical,(sign>0?.082:-.214)*rest)))
      }
    }
  }
  function arm(side,sign){
    const upper=bone(side+'Arm'),elbow=bone(side+'ForeArm'),hand=bone(side+'Hand')
    return (time,rest,actor)=>{
      const reach=local(hand).sub(local(upper))
      const hanging=ease(-reach.y,.378,.506)*(1-ease(Math.abs(reach.x),.093,.242))
      const lead=sign<0 && actor?.spokenStop==='first-00' ? 1-ease(actor.spokenTime,.64,1.09) : 0
      const soften=rest*Math.max(hanging,lead)
      if(soften<.001)return
      // A little space between elbow and waist keeps the thumb off the seam.
      // Retain the actor's gesture as the hand rises to present the model.
      const sideArm=local(elbow).sub(local(upper))
      const lower=local(hand).sub(local(elbow))
      const back=sign>0?-.063:-.047
      const outer=sign>0?.039:.046
      const a=v(sign*outer,-.26,back+.012*Math.sin(time*1.31)+.087*lead).setLength(sideArm.length())
      const b=v(sign*(.019-.114*lead),-.25+.206*lead,.128+.013*Math.sin(time*1.37+sign)+.107*lead).setLength(lower.length())
      aim(upper,elbow,sideArm.lerp(a,soften*(.77+.14*lead)))
      aim(elbow,hand,lower.lerp(b,soften*(.79+.13*lead)))
    }
  }
  const legs=[leg('Left',1),leg('Right',-1)]
  const arms=[arm('Left',1),arm('Right',-1)]
  return (time,rest,actor)=>{
    if(!(rest>.001))return
    inv.copy(model.matrixWorld).invert()
    model.getWorldQuaternion(world)
    for(const l of legs)l.save()
    // Soft right knee forward, body weight over the left foot. Preserve the
    // guide's gaze while her upper body inclines slightly toward the visitor.
    const headPose=orientation(head)
    pelvis.position.addScaledVector(v(.017,-.001,.006),rest)
    pelvis.updateWorldMatrix(false,true)
    const lean=.038+.007*Math.sin(time*1.23)
    const r=q().setFromAxisAngle(v(1,0,0),lean*rest).multiply(q().setFromAxisAngle(v(0,0,1),.017*rest))
    orient(spine,r.multiply(orientation(spine)))
    orient(head,headPose)
    for(const l of legs)l.fit(rest)
    for(const a of arms)a(time,rest,actor)
  }
}
