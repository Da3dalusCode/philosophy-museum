import visibility from './shade.json'
import * as T from 'three'
import {bindPerformance} from './speech.js'

// Use the museum skeleton as the motion source. Transfer absolute rotation deltas
// in character space so A-pose and T-pose joints keep their authored bind axes.
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion()
const point=o=>o.getWorldPosition(V()), orientation=o=>o.getWorldQuaternion(Q())
function floorFit(model) {
 const shoes=model.getObjectByName('shoes_0')
 const pos=shoes.geometry.attributes.position
 const probe=new Map(),p=V()
 for(let i=0;i<pos.count;i++){
   if(pos.getY(i)>.058)continue
   const cell=Math.round(pos.getZ(i)*44)+'/'+Math.round(pos.getX(i)*30)
   const prev=probe.get(cell)
   if(prev===undefined||pos.getY(i)<pos.getY(prev))probe.set(cell,i)
 }
 // Preserve heel lift. Use the lower of the two shoes during each step.
 return ()=>{
   let floor=Infinity
   for(const i of probe.values()){
     shoes.getVertexPosition(i,p).applyMatrix4(shoes.matrixWorld)
     floor=Math.min(floor,p.y)
   }
   const offset=(.002-floor)/model.parent.matrixWorld.elements[5]
   if(Number.isFinite(offset)&&Math.abs(offset)<.28)model.position.y+=offset
   model.updateMatrixWorld(true)
 }
}
function transfer(scene,model){
 const driver=k=>scene.getObjectByName('Bip01_'+k)
 const joint=k=>model.getObjectByName(k)
 const a=driver('Pelvis'),b=joint('Hips')
 const home=point(a),start=point(b)
 const map=[]
 const aim=(x,y)=>point(y).sub(point(x)).normalize()
 function add(key,name,srcEnd,dstEnd,offset) {
   const source=driver(key),target=joint(name)
   if(!source||!target)throw Error('Rig mapping failed '+key+' '+name)
   const adjust=offset||Q()
   if(srcEnd)adjust.setFromUnitVectors(aim(target,joint(dstEnd)),aim(source,driver(srcEnd)))
   const rest=orientation(source).invert().multiply(adjust).multiply(orientation(target))
   map.push({source,target,rest})
 }
 for(const key of ['Pelvis','Spine','Spine1','Spine2','Neck','Head'])add(key,key==='Pelvis'?'Hips':key)
 for(const side of ['Left','Right']){
   const s=side[0]+'_'
   add(s+'Thigh',side+'UpLeg',s+'Calf',side+'Leg')
   add(s+'Calf',side+'Leg',s+'Foot',side+'Foot')
   add(s+'Foot',side+'Foot')
   add(s+'Toe0',side+'ToeBase')
   add(s+'Clavicle',side+'Shoulder')
   add(s+'UpperArm',side+'Arm',s+'Forearm',side+'ForeArm')
   add(s+'Forearm',side+'ForeArm',s+'Hand',side+'Hand')
   const palm=(hand,index,pinky)=>{
     const along=point(index).lerp(point(pinky),.5).sub(point(hand)).normalize()
     const normal=V().crossVectors(along,aim(pinky,index)).normalize()
     const across=V().crossVectors(normal,along).normalize()
     return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(along,across,normal))
   }
   const hand=palm(driver(s+'Hand'),driver(s+'Finger1'),driver(s+'Finger4')).multiply(palm(joint(side+'Hand'),joint(side+'HandIndex1'),joint(side+'HandPinky1')).invert())
   add(s+'Hand',side+'Hand',null,null,hand)
   for (const [i,digit] of ['Thumb','Index','Middle','Ring','Pinky'].entries()){
    for(let j=0;j<3;j++){
     const from=s+'Finger'+i+(j||''),to=side+'Hand'+digit+(j+1)
     add(from,to,null,null,hand)
    }
   }
 }
 const local=new T.Matrix4(),delta=V(),q=Q(),parent=Q()
 return ()=>{
    scene.updateWorldMatrix(true,true)
    delta.setFromMatrixPosition(a.matrixWorld);scene.worldToLocal(delta)
    b.position.copy(start).addScaledVector(delta.sub(home),1/model.scale.x)
    for(const {source,target,rest} of map){
      q.setFromRotationMatrix(local.extractRotation(source.matrixWorld))
      parent.setFromRotationMatrix(local.extractRotation(target.parent.matrixWorld))
      target.quaternion.copy(parent.invert()).multiply(q).multiply(rest).normalize()
      target.updateWorldMatrix(false,false)
    }
    model.updateMatrixWorld(true)
 }
}
// The shoulder hair also carries weights from both upper arms.
// Use a continuous transition from the temples down over the jacket.
function relax(mesh){
 const {position:p,skinIndex:index,skinWeight:weight}=mesh.geometry.attributes
 const keys=['Head','Neck','Spine2'].map(name=>mesh.skeleton.bones.findIndex(o=>o.name===name))
 if(keys.some(k=>k<0))throw Error('Missing hair attachment')
 const ease=T.MathUtils.smoothstep
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const head=ease(y,1.525,1.702)
   const n=.49*Math.exp(-(((y-1.595)/.063)**2))*(1-head)
   index.setXYZW(i,...keys,0);weight.setXYZW(i,head,n,1-head-n,0)
   const lock=ease(Math.abs(x),.081,.168)*(1-ease(y,1.50,1.679))
   const over=ease(z,-.071,-.004)
   p.setXYZ(i,x*(1-.185*lock),y-.035*lock,z+lock*.030*over)
 }
 mesh.geometry.computeVertexNormals()
}

function lightFigure(mesh,coverage){
 const mat=mesh.material
 const hair=/hair/.test(mat.name)
 const skin=['Body','Head'].includes(mat.name)
 const eye=mat.name==='Eyes'
 const portrait=mat.name==='Head'
 if(portrait)mesh.geometry.setAttribute('canopy',new T.Float32BufferAttribute(visibility,2))
 const style=portrait?'FACE':hair?'FIBRE':skin?'SKIN':eye?'IRIS':'CLOTH'
 if(hair&&mat.alphaTest)mat.alphaTest=.39
 for(const tex of [mat.map,mat.normalMap])if(tex)tex.anisotropy=6
 if(mat.normalScale)mat.normalScale.multiplyScalar(skin?.43:.75)
 mat.customProgramCacheKey=()=>style
 mat.onBeforeCompile=shader=>{
  shader.uniforms.roomFade=coverage
  if(portrait){
    shader.vertexShader='attribute vec2 canopy; varying vec2 directShade; varying vec3 rest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n directShade=canopy; rest=position;')
    // This optional proportion study moves only the sides of the lower face.
    // Keep jaw depth, lip closure, eyes and expression targets as imported.
    shader.vertexShader=shader.vertexShader.replace('#include <morphtarget_vertex>',`
      #include <morphtarget_vertex>
      float ax=abs(position.x);
      float lower=smoothstep(1.596,1.651,position.y)*(1.-smoothstep(1.667,1.730,position.y));
      float taper=lower*smoothstep(.021,.058,ax)*smoothstep(-.067,.011,position.z);
      transformed.x-=sign(position.x)*.0051*taper;
    `)
    shader.fragmentShader='varying vec2 directShade;varying vec3 rest;\n'+shader.fragmentShader
  }
  shader.fragmentShader='#define '+style+'\nuniform float roomFade;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(roomFade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>roomFade)discard;
   vec3 N=normalize(normal);
   vec3 eye=normalize(vViewPosition);
   vec3 windowL=normalize(mat3(viewMatrix)*vec3(-.48,1.,.58)+.54*eye);
   float warm=.50+.50*dot(N,windowL);
   float sky=dot(N,mat3(viewMatrix)*vec3(0.,1.,0.));
   float edge=pow(1.-clamp(dot(N,eye),0.,1.),3.);
   float shine=pow(max(dot(N,normalize(eye+windowL)),0.),28.);
   vec3 ambient=vec3(.366,.348,.332)+vec3(.817,.785,.746)*warm+.08*sky;
   vec3 pigment=diffuseColor.rgb;
   outgoingLight=pigment*ambient+vec3(1.,.86,.72)*(.014*shine+.023*edge*warm);
   #if defined(SKIN) || defined(FACE)
    outgoingLight=pow(pigment,vec3(.879))*(ambient*.652+vec3(.217,.195,.186))+vec3(1.,.91,.82)*(.011*shine+.013*edge*warm);
   #endif
   #ifdef FACE
    // Indirect light falls off under the hairline and along the jaw.
    float side=smoothstep(.032,.086,abs(rest.x));
    float bottom=1.-smoothstep(1.606,1.644,rest.y);
    float key=clamp(dot(N,windowL),-1.,1.);
    float occlusion=clamp(1.-.925*directShade.y-.345*directShade.x,.47,1.);
    float falloff=1.-.135*side-.18*bottom;
    outgoingLight*=vec3(1.044,1.038,1.03)*occlusion*falloff*(.965+.109*key);
   #endif
   #ifdef IRIS
    outgoingLight=pigment*vec3(.785,.76,.72)+.43*pow(max(dot(N,normalize(eye+normalize(vec3(-.34,.54,.83)))),0.),243.);
   #endif
   #ifdef FIBRE
    // Preserve the authored variation, remove the red cast from the highlights.
    float level=dot(pigment,vec3(.25,.63,.12));
    vec3 brown=vec3(.978,.624,.418)*pow(max(.0002,level),.972);
    vec3 tone=mix(brown,pigment*vec3(.414,.856,.600),.125);
    outgoingLight=tone*(.55+.59*warm+.071*sky)+vec3(.014,.012,.009)*(shine+.19*edge);
   #endif
   #include <opaque_fragment>
  `)
 }
 mesh.frustumCulled=false
}
function facePose(u){
  const {x:open,y:round,z:stretch,w:contact}=u.lips.value
  const {x:smile,y:brow,z:asym,w:cheek}=u.mood.value
  const {x:blink,y:squint}=u.look.value
  const pose={viseme_aa:.53*open*(1-.83*round),viseme_E:.27*stretch*open,viseme_I:.13*stretch,viseme_O:.72*open*round,viseme_U:.42*round,viseme_FF:contact*.64,jawOpen:.19*open,browInnerUp:.105+.29*brow}
  for(const s of [-1,1]){
   const k=s>0?'Left':'Right'
   pose['mouthSmile'+k]=(.39+.33*smile+.028*s+.085*asym*s)*(1-.72*round)
   pose['mouthDimple'+k]=.076+.051*smile
   pose['browOuterUp'+k]=.15+.25*brow+.18*asym*s
   pose['cheekSquint'+k]=.078+.28*cheek
   pose['eyeBlink'+k]=blink
   pose['eyeSquint'+k]=(.116+.16*smile+.21*squint)*(1-blink)
  }
  return pose
}

// The shader loops over every imported expression, even ones that always
// have zero weight. Keep only channels the performance drives, in file order.
function faceControls(mesh,initial){
 const channels=Object.entries(mesh.morphTargetDictionary).filter(([name])=>Object.hasOwn(initial,name))
 const attributes=mesh.geometry.morphAttributes
 for(const key of Object.keys(attributes)){
  if(channels.length)attributes[key]=channels.map(([,i])=>attributes[key][i])
  else delete attributes[key]
 }
 const names=channels.map(([name])=>name)
 mesh.morphTargetDictionary=Object.fromEntries(names.map((name,i)=>[name,i]))
 mesh.morphTargetInfluences=names.map(()=>0)
 return pose=>{
  for(let i=0;i<names.length;i++)mesh.morphTargetInfluences[i]=pose[names[i]]
 }
}

export function bindRig(scene,expression,coverage,model,pose) {
 scene.updateMatrixWorld(true)
 model.scale.setScalar(.924)
 scene.add(model);scene.updateMatrixWorld(true)
 const follow=transfer(scene,model),plant=floorFit(model)
 const anchor=new T.Group()
 anchor.name='Portrait A'
 const head=model.getObjectByName('Head')
 const eyes=point(model.getObjectByName('LeftEye')).lerp(point(model.getObjectByName('RightEye')),.5)
 scene.add(anchor);anchor.position.copy(eyes);head.attach(anchor)
 const u={lips:{value:new T.Vector4()},look:{value:new T.Vector4()},mood:{value:new T.Vector4()},attend:{value:new T.Vector2()},gaze:{value:new T.Vector2()},expression:{value:expression}}
 anchor.material={uniforms:u}
 const tracks=[],initial=facePose(u)
 model.traverse(m=>{
  if(!m.isSkinnedMesh)return
  if(m.name.startsWith("hair_"))relax(m)
  lightFigure(m,coverage)
  if(m.morphTargetDictionary)tracks.push(faceControls(m,initial))
 })
 const home=anchor.quaternion.clone(),point0=anchor.position.clone()
 bindPerformance(scene,head,anchor,expression)
 const performance=scene.userData.perform
 function update(...args){
  performance(...args)
  anchor.quaternion.copy(home);anchor.position.copy(point0)
  follow();pose(...args);plant()
  const face=facePose(u)
  for(const play of tracks)play(face)
 }
 follow()
 function dispose(){
  const maps=new Set(),skeletons=new Set()
  scene.traverse(m=>{
   if(!m.isSkinnedMesh)return
   for(const tex of Object.values(m.material))if(tex?.isTexture)maps.add(tex)
   skeletons.add(m.skeleton);m.geometry.dispose();m.material.dispose()
  })
  maps.forEach(t=>{t.dispose();t.image?.close?.()});skeletons.forEach(s=>s.dispose())
  model.removeFromParent()
  delete scene.userData.perform
 }
 return {update, dispose, lips:u.lips}
}
