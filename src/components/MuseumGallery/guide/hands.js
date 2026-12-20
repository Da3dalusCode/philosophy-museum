import {Quaternion, Vector3, MathUtils} from 'three'

// The jacket cuff was partly attached to the hand and even to the thumb.
// Keep the tailoring and end the rigid cuff at the inside wrist crease.
// A flexing palm can then turn clear of the cloth.
function cuffs(model) {
  const sleeve=model.getObjectByName('look_0')
  const {position,skinIndex,skinWeight}=sleeve.geometry.attributes
  const ids=['Right','Left'].map(side=>sleeve.skeleton.bones.findIndex(b=>b.name===side+'ForeArm'))
  if(ids.includes(-1))throw Error('Guide forearm skin changed')
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),d=Math.abs(x)
    if(d<.66 || position.getY(i)<1.42)continue
    skinIndex.setXYZW(i,ids[Number(x>0)],0,0,0)
    skinWeight.setXYZW(i,1,0,0,0)
    if(d>.70)position.setX(i,x-Math.sign(x)*.021)
  }
  sleeve.geometry.computeVertexNormals()
}

// Local +Y runs along the finger. Local +Z points into the palm in both hands.
// Keep a little of the incoming finger articulation on top of the native bind
// axes. The original source uses different knuckle rolls and joint lengths.
const digits=[
  //                 hanging flexion   presenting    adduction at base
  ['Thumb',          [-5,1,8],         [4,7,6],       -19],
  ['Index',          [13,21,7],        [4,6,2],        -6],
  ['Middle',         [15,23,8],        [6,9,3],        -2],
  ['Ring',           [17,26,10],       [8,11,4],        1],
  ['Pinky',          [19,29,11],       [11,15,6],       4],
]
const axisY=new Vector3(0,1,0)
function prepareSide(model, side){
  const mirror=side==='Left'?1:-1
  const hand=model.getObjectByName(side+'Hand')
  const forearm=hand.parent
  const rest=hand.quaternion.clone()
  const fingers=[]
  for(const [digit,hanging,presenting,adduct] of digits){
    for(let j=0;j<3;j++){
      const bone=model.getObjectByName(side+'Hand'+digit+(j+1))
      const pose=(angles,spread)=>{
        const q=bone.quaternion.clone()
        if(digit==='Thumb' && j===1)q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),-mirror*.103*spread))
        if(!j)q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),adduct*mirror*spread*Math.PI/180))
        return q.multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),angles[j]*Math.PI/180))
      }
      fingers.push({bone,down:pose(hanging,1),up:pose(presenting,.73)})
    }
  }
  const rotation=new Quaternion(),aim=new Quaternion(),direction=new Vector3()
  // Rotation is transferred from the source anew on every sample.
  return ()=>{
    const wrist=hand.quaternion
    direction.set(0,1,0).transformDirection(forearm.matrixWorld)
    const lifted=MathUtils.smoothstep(direction.y,-.965,-.49)
    // When lowered, let the thumb face forward instead of holding an open palm out.
    aim.copy(rest).multiply(rotation.setFromAxisAngle(axisY,mirror*.025))
    aim.multiply(rotation.setFromAxisAngle(direction.set(1,0,0),-.091))
    wrist.slerp(aim,.81*(1-lifted))
    // Share the palm roll with the forearm. Preserve the world-space direction
    // of the gesture while avoiding a twisted wrist under the tight sleeve.
    const twist=2*Math.atan2(wrist.y*Math.sign(wrist.w),Math.abs(wrist.w))
    rotation.setFromAxisAngle(axisY,MathUtils.clamp(.5*twist,-.84,.84))
    forearm.quaternion.multiply(rotation)
    wrist.premultiply(rotation.invert())
    for(const {bone,down,up} of fingers){
      aim.copy(down).slerp(up,lifted)
      bone.quaternion.slerp(aim,.92-.06*lifted)
    }
    forearm.updateWorldMatrix(false,true)
  }
}

export function prepareHands(model){
  cuffs(model)
  const left=prepareSide(model,'Left')
  const right=prepareSide(model,'Right')
  return ()=>{left();right()}
}
