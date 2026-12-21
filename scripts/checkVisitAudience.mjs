// Exercise the same listeners, marks and voices as the candidate, including non-party visitors.
import {createServer} from 'vite'
import assert from 'node:assert/strict'
const s=await createServer({configFile:false,logLevel:'error',appType:'custom',server:{watch:null,middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true,include:[]}})
const data=name=>s.ssrLoadModule('/src/data/museum/'+name+'.ts')
const mod=name=>s.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts')
globalThis.window={location:{search:''}}
const {longVisits}=await data("museumLongVisits")
const {tourNode}=await mod("museumDocentRoute")
const {createDocentMotion}=await mod("museumDocentMotion")
const {arc}=await mod('museumDocentPath')
const {visitZoom,visitFocus}=await mod('museumVisitFocus')
const {raphaelId,raphaelSubject}=await mod('museumRaphaelStudy')
const {isValidMuseumPosition:valid}=await mod('museumMovement')
const {museumPoseFromWorld:localPose}=await mod('museumWorldTransform')
const {museumPeopleVisit,museumProcessionParty}=await data('museumPeopleBudget')
const {MUSEUM_VISITOR_CAST:cast,MUSEUM_VISITOR_ROUTES:routes,museumVisitReaders:beside}=await data('museumVisitorRoutes')
const party=[...museumProcessionParty,...routes.filter(r=>r.id.startsWith('skeptics-'))]
const visited=new Set()
const models=new Set(party.map(r=>cast[r.id][0]))
const pt=({x,z})=>[x,z]
function distance([x,z],[a,b],[u=a,w=b]=[]){
 const dx=u-a,dz=w-b,t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
 return Math.hypot(x-a-t*dx,z-b-t*dz)
}
const hit={},worst={}, samples={},composition=[]
const attention={}
const record=(tag,d,key)=>{
  if(d<(worst[tag]?.d??100))worst[tag]={d:+d.toFixed(3),key}
}
let total=0
for (const tour of longVisits){
 const m=createDocentMotion(tour,tourNode(tour,0))
 const counts=attention[tour.id]={samples:0,inView:0,throughViewer:0,longest:0,leastListening:1,mostGlances:0}
 for (const [i,stop] of tour.stops.entries()){
  const index=i+1, dur=m.legs[i]?.duration ?? 0,key=tour.id+'-'+String(index).padStart(2,'0')
  const local=museumPeopleVisit('hall:'+stop.hallId).procession.filter(r=>!models.has(cast[r.id][0])).map(r=>beside.get(r)??r)
  for(const r of local){
    if(r.nodeId!=='hall:'+stop.hallId||visited.has(r.id)) continue
    visited.add(r.id)
    const node=tourNode(tour,index), a=node.layout
    const [u,v=u]=r.stops
    for(let k=0;k<=50;k++){
      const x=u.x+(v.x-u.x)*k/50,z=u.z+(v.z-u.z)*k/50
      if(!valid(localPose(node,{x,z,yaw:0,pitch:0}),.41,a.bounds,[...a.wallColliders,...a.obstacleColliders],a.spatialCells)){
        console.log('collision',r.id,x,z)
        hit[r.id+' geometry']=true
        break
      }
    }
  }
  const obstruct=({x,z},j,when,walking=false)=>{
   total++
   for(const r of local){
    if(r.nodeId.startsWith('place:')||r.nodeId.startsWith('crossing:')) continue
    const [a,b]=r.stops.map(pt)
    if(Math.hypot(x-a[0],z-a[1])<11)(samples[r.id]??=[]).push([x,z])
    const clearance=distance([x,z],a,b)
    const tag=r.id+' '+(walking?'approach':'stationary')
    if(clearance<(worst[tag]?.d??10))worst[tag]={d:+clearance.toFixed(3),key,j,when}
    if(clearance<.58)hit[tag]=true
   }
  }
  if(dur>0 && local.length)for(let t=0;t<dur;t+=.14){
    const eye=m.walk(index,t,16/9,1)
    ;[...m.frame.actors,eye].forEach((p,j)=>{
      obstruct(p,j,+t.toFixed(1),true)
    })
  }
  const pose=m.view(index,16/9,5)
  m.rest(index,5,pose)
  assert.equal(m.frame.actors.length,9)
  if(process.argv.includes('--angles') && (stop.address.length || stop.indicate[0]?.[0]<10)){
    const eye=m.view(index,16/9,Math.max(32,stop.address[0]?.[0]+4||0))
    const poses=m.frame.actors.map(p=>[Math.atan2(eye.x-p.x,eye.z-p.z),distance(pt(eye),pt(p))])
    const [yaw,d]=poses[0]
    if(Math.abs(arc(eye.yaw,yaw))<1.12)poses.forEach(([b,r],j)=>{
      if(j>0 && Math.abs(arc(yaw,b))<.18/d+.18/r)console.log('Heads',key,j,arc(yaw,b).toFixed(3),[d,r].map(x=>x.toFixed(2)))
    })
  }
  assert.ok(m.frame.actors.every(p=>Number.isFinite(p.x+p.z)))
  const speakers=tour.longVisit.recordings[key].speakers??[]
  for(const a of [.46,1,16/9,2.15]){
    const fov=Math.min(104,Math.max(66,2*Math.atan(.59/a)*180/Math.PI))
    function face(t,j,kind){
      const eye=m.view(index,a,t)
      const lens={aspect:a,fov,position:{x:eye.x,y:1.7,z:eye.z},rotation:{x:eye.pitch,y:eye.yaw}}
      const zoom=visitZoom({tour,get:()=>({phase:'speaking',index,following:true}),frame:{seconds:t}},lens,false)
      const half=Math.atan(a*Math.tan(fov*Math.PI/360)/zoom)
      const p=m.frame.actors[j]
      const yaw=Math.atan2(eye.x-p.x,eye.z-p.z)
      const margin=(half-Math.abs(arc(eye.yaw,yaw)))*distance(pt(p),pt(eye))
      const clear=Math.min(...m.frame.actors.filter(q=>q!==p).map(q=>distance(pt(q),pt(eye),pt(p))))
      composition.push({key,t,j,kind,margin,clear,a})
      // An intentional detail can exclude the guide altogether. Test the
      // edge of her silhouette as well as complete faces in shared views.
      if(kind==='exhibit' && margin<0){
        record('study separation',-margin,key+'/'+a)
        return
      }
      if(kind==='exhibit')kind='introducer'
      record(kind+' edge',margin,key+'/'+a)
      record(kind+' clear',clear,key+'/'+a)
    }
    for(const cue of speakers)if(cue.actor){
      face(cue.at+2.7,cue.actor,'listener')
      if(stop.id==='capital-alienated-labor'){
        assert.equal(key,'giants-15')
        face(cue.at+.75,cue.actor,'mid-question')
      }
    }
    if(a>=1.77 && stop.shots?.length){
      const intro=stop.shots.find(shot=>shot.subject==='guide'||shot.subject==='group')
      assert(intro,key+' no introduction by guide')
      face(intro.word+Math.min(.5,intro.hold*.5),0,'introducer')
      for(const [from,to] of stop.indicate) {
        const t=(from+to)/2
        const {study}=visitFocus(tour,index,t,false)
        face(t,0,study.subject==='exhibit'?'exhibit':'introducer')
      }
    }else if(a>=1.77 && stop.indicate[0]?.[0]<10 && (!stop.looks?.length||stop.looks[0].from>2)){
      const [first,last]=stop.indicate[0]
      face((first+last)/2,0,'introducer')
    }
    // Test the ends and secondary subjects. A ray to the primary
    // display's centre alone misses all of these occlusions.
    const checkWork=(label,t,pts)=>{
      const viewer=pt(m.view(index,a,t))
      const d=Math.min(...pts.flatMap(target=>m.frame.actors.map(p=>distance(pt(p),viewer,target))))
      record(label,d,key+'/'+a)
    }
    for(const {from,until,transition} of stop.looks??[]){
      for(let j=0;j<=40;j++){
        const eye=m.view(index,a,from+transition*j/40)
        const clear=Math.min(...m.frame.actors.map(p=>distance(pt(eye),pt(p))))
        record('look clearance',clear,key+'/'+a)
        if(clear<.55 && j%10===0 && process.argv.includes('--detail'))console.log('tight',key,a,j,clear.toFixed(2))
      }
    }
    if(key==='first-04')checkWork('runner',13,[[61.18,-60.21],[61.18,-63.07]])
    if(key==='first-07')checkWork('prisoners',35,[[33.8,-64.58],[33.8,-65.3]])
    if(key==='first-09')checkWork('stoa',10,[[32,-81.54],[32,-80.16],[32,-78.75]])
    if(key==='first-19')checkWork('tree diagram',8,[[-43.74,-76.81],[-43.74,-75.55],[-43.74,-74.29]])
    if(key==='first-24')checkWork('Himalayas',70,[[-84.78,-77.27],[-84.78,-75.55],[-84.78,-73.83]])
  }
  // A perfectly clear camera path can still leave a guest staring at
  // the viewer or halfway between two things. Exercise the motion at
  // authored times and require a real target on every listener mark.
  const clip=tour.longVisit.recordings[key]
  // Check these looks on whole seconds so reduced motion samples them too.
  const cueSecond=phrase=>{
    const cue=clip.cues.find(c=>c.text.startsWith(phrase))
    assert.ok(cue,key+' missing cue for '+phrase)
    return Math.ceil(cue.at)
  }
  const plato=key==='giants-01'?{
    questions:[cueSecond('What if giving it back'),cueSecond('Now you could say'),cueSecond('And what would you do on Fridays')],
    justice:cueSecond('There’s Justice'),
    city:cueSecond('Imagine giving someone')
  }:null
  const [anna,...listeners]=m.frame.actors.map(pt)
  const print=key==='giants-01'?[33.831,-75.425]:[stop.object[0],stop.object[2]]
  for(const p of listeners){
    const others=listeners.filter(q=>q!==p)
    const angle=([x,z])=>Math.atan2(x-p[0],z-p[1])
    const span=Math.abs(arc(angle(anna),angle(print)))
    assert.ok(span<Math.PI*.36,key+' listener turns too far between guide and exhibit')
    // The visitor is part of the group. At the Cave a guest stands with
    // the visitor across the aisle kept open for the second illustration.
    assert.ok([...others,pt(pose)].some(q=>distance(p,q)<2.2),key+' isolated listener')
    if(key==='giants-01'){
      assert.ok(span<Math.PI/4,'wide turn at Plato')
      assert.ok(others.some(q=>distance(p,q)<1.6),'isolated listener at Plato')
      for(const subject of [anna,print]){
        assert.ok(others.every(q=>distance(q,p,subject)>.38),'blocked listener at Plato')
      }
    }
  }
  for(const [a,reduced] of [[1.78,false],[.6,false],[1.78,true]]){
    const held=new Float32Array(9)
    const studying=new Set(),looks=new Uint8Array(9)
    let hearing=0,observations=0
    for(const {actor,at} of speakers)if(actor && !reduced){
      const t=at+.95,eye=m.view(index,a,t)
      m.rest(index,t,eye,clip,false)
      const [guide]=m.frame.actors,guest=m.frame.actors[actor]
      const faces=(p,q)=>p.focus[0]===q.x&&p.focus[2]===q.z
      assert(faces(guide,guest)&&faces(guest,guide),key+' speaker failed to face the guide')
      assert(m.frame.actors.slice(1).some(p=>p!==guest&&faces(p,guest)),key+' no audience for question')
    }
    for(let q=0;q<=clip.duration*4;q+=reduced?4:1){
      const t=q/4,eye=m.view(index,a,t,reduced)
      m.rest(index,t,eye,clip,reduced)
      const points=[stop.object,visitFocus(tour,index,t,reduced)?.study.centre,
        ...(stop.listenerLooks??[]).filter(c=>t>=c.from && t<=c.until+1.4).map(c=>c.target),
        visitFocus(tour,index,t-.65,reduced)?.study.centre, // previous subject while listeners react
        stop.id===raphaelId&&tour.id==='first'?raphaelSubject(tour,t,reduced):null,
        m.frame.actors[0].subject,...(stop.aims??[]).filter(Array.isArray)]
      for(let j=1;j<m.frame.actors.length;j++){
        const {x,z,yaw,focus:[tx,ty,tz]}=m.frame.actors[j]
        const person=m.frame.actors.some((p,k)=>k!==j && p.x===tx && p.z===tz)
        observations++
        if(person){studying.delete(j);hearing++}
        else if(!studying.has(j)){studying.add(j);looks[j]++}
        if(plato){
          if(plato.questions.includes(t))assert.ok(person,'listen to Anna during her questions at '+t)
          if(t===plato.justice)assert.equal(ty,2.53,'look at Justice')
          if(t===plato.city)assert.equal(ty,.955,'follow Anna down to the city')
        }
        const work=points.some(p=>p && p[0]===tx && p[1]===ty && p[2]===tz)
        assert(person||work,key+' missed target for '+j+' at '+t)
        const aim=Math.atan2(tx-x,tz-z)
        assert(Math.abs(arc(yaw,aim))<1.2,key+' over-rotation for '+j+' at '+t)
        const toward=Math.atan2(eye.x-x,eye.z-z)
        // Conservative horizontal screen test independent of lens changes.
        const inView=Math.abs(arc(toward,eye.yaw))<(a>1?.78:.5)
        const staring=inView && Math.abs(arc(toward,aim))<.14
        held[j]=staring?held[j]+(reduced?1:.25):0
        counts.samples++
        if(inView)counts.inView++
        if(staring)counts.throughViewer++
        counts.longest=Math.max(counts.longest,held[j])
        assert(held[j]<1.25,key+' prolonged gaze through visitor by '+j+' at '+t)
      }
    }
    counts.leastListening=Math.min(counts.leastListening,hearing/observations)
    counts.mostGlances=Math.max(counts.mostGlances,...looks)
    assert.ok(hearing>observations*.6,key+' group spends too long facing the exhibit')
    assert.ok(looks.every(n=>n<=4),key+' extra glances at the exhibit')
    if(key==='giants-01')assert.ok(looks.slice(1).every(n=>n>=1),'missed a cue at Plato')
  }
  ;[...m.frame.actors,pose].forEach((p,j)=>obstruct(p,j,5))
  if(process.argv.includes('--detail'))console.log(key, [stop.object[0],stop.object[2]], m.frame.actors.map(pt).map(p=>p.join(',')).join(' '),pt(pose),local.map(x=>x.id).join(' '))
 }
}
console.log(total, worst, attention)
if(process.argv.includes('--detail'))console.log(composition.filter(j=>j.margin<.12||j.clear<.28))
assert.ok(Object.hasOwn(worst,'athens stationary'))
assert.ok(worst['study separation'].d>.24)
assert.ok(worst['introducer edge'].d>.24 && worst['introducer clear'].d>.36)
assert.ok(worst['listener edge'].d>.2 && worst['listener clear'].d>.27)
assert.ok(worst['mid-question edge'].d>.2 && worst['mid-question clear'].d>.27)
assert.ok(worst['look clearance'].d>.52)
assert.ok(worst.runner.d>.33 && worst.prisoners.d>.39)
assert.ok(worst.stoa.d>.4 && worst['tree diagram'].d>.4 && worst.Himalayas.d>.4)
if(process.argv.includes('--map')) for (const [name,x0,z0] of [['trial',48,-80.5],['late-antiquity-inheritance-1',-17,-80]]){
  console.log(name,x0,z0)
  for(let j=0;j<19;j++){
    const z=z0+j*.5
    let line=''
    for(let k=0;k<20;k++){
      const x=x0+k*.5
      let d=25
      for(const [u,v] of samples[name])d=Math.min(d,(x-u)**2+(z-v)**2)
      line+=d<.49?'#':d<.81?'o':d<1.3?'+':'.'
    }
    console.log(z.toFixed(1).padStart(6),line)
  }
}
await s.close()
assert.deepEqual(Object.keys(hit),[])
