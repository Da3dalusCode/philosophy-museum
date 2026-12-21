// Check the real candidate staging (including all eight listeners), without rendering.
import {createServer} from 'vite'
import {PerspectiveCamera,Vector3} from 'three'
import assert from 'node:assert/strict'
const server=await createServer({configFile:false,appType:'custom',logLevel:'error',server:{watch:null,middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true,include:[]}})
const load=name=>server.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts')
const {longVisits}=await server.ssrLoadModule('/src/data/museum/museumLongVisits.ts')
const {createDocentMotion}=await load('museumDocentMotion')
const {tourNode}=await load('museumDocentRoute')
const {museumPointToWorld}=await load('museumWorldTransform')
const {arc}=await load('museumDocentPath')
const {visitFocus,visitZoom}=await load('museumVisitFocus')
const {spokenCue}=await server.ssrLoadModule('/src/data/museum/museumSpokenCue.ts')
// Coordinates from the source images on their installed planes, separate
// from the chosen framing. A centered shot with an imperceptibly small
// monk is still a failure.
const details={
  'giants-01':[['There’s Justice',[33.831,2.45,-75.42],1.25,.06],
    ['There’s Justice',[33.831,2.45,-75.42],1.25,.2,7.2],
    ['They can walk into any house',[33.831,.92,-75.42],.54,.13]],
  'giants-06':[['sit like that',[-83.4,1.28,-53.479],.4,.08]],
  'giants-07':[['Look at the man in the carving',[-77.009,2.83,-36.15],.39,.1]],
  'giants-08':[['where your hands',[72.991,2.05,-36.17],.25,.09]],
  'giants-12':[['Down there on the shore',[-74.55,1.405,27.129],.16,.06],
    ['Look from the monk',[-74.55,1.405,27.129],.16,.02],
    ['Look from the monk',[-74.5,2.78,27.129],.42,.05]],
  'giants-15':[['Pick one of them',[46.209,2.13,19.25],.6,.18],
    ['Down here some of the men',[46.209,1.57,20.65],.32,.12]],
  'giants-17':[['Look at Isaac’s face',[97.542,1.385,20.35],.42,.13],
    ['Abraham tells him',[97.542,1.385,20.35],.42,.13]],
  'giants-19':[['One of those builders',[38.309,1.74,36.06],.35,.13]],
  'giants-20':[['a whole workshop',[-38.891,1.72,47.1],.36,.08]],
  'giants-22':[['This is a laundry worker',[10,2.86,56.871],.39,.07]],
}
const projection=new Vector3()
const camera=new PerspectiveCamera()
// Check the actual installed pictures, including both panels at Camus.
// The aim point can be visible while half a tall print is off screen.
function pictureCorners(node,stop){
 const {exhibits,supplementalExhibits}=node.layout
 const work=[...exhibits,...supplementalExhibits].find(o=>o.id===stop.id)
 const origin=museumPointToWorld(node,work.position)
 const yaw=node.worldTransform.yaw+work.rotationY
 const c=Math.cos(yaw),s=Math.sin(yaw)
 const points=[]
 for(const mount of work.scene?.mediaMounts??[work.mediaMount]){
   const {width,height,position:[x,y,z]}=mount
   const front=z+mount.bounds.size.depth/2
   for(const u of [x-width/2,x+width/2])for(const v of [y-height/2,y+height/2]){
     points.push([origin.x+c*u+s*front,v,origin.z-s*u+c*front])
   }
 }
 return points
}
let verified=0
function frame(tour,m,index,t,a,reduced) {
 const v=m.view(index,a,t,reduced)
 camera.position.set(v.x,1.7,v.z)
 camera.rotation.set(v.pitch,v.yaw,0,'YXZ')
 camera.fov=Math.min(104,Math.max(66,2*Math.atan(.59/a)*180/Math.PI))
 camera.aspect=a
 const session={tour,get:()=>({phase:'speaking',index,following:true}),frame:{seconds:t}}
 camera.zoom=visitZoom(session,camera,reduced)
 assert.equal(visitZoom({...session,freeLook:2},camera,reduced),1)
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
 return v
}
function checkSubject(label,at,height,min) {
 const [x,y,z]=at
 const {x:u,y:v,z:depth}=projection.set(x,y,z).project(camera)
 assert.ok(Math.abs(u)<.93 && Math.abs(v)<.9 && depth<1,label+' outside view '+[u,v,depth])
 const high=projection.set(x,y+height/2,z).project(camera).y
 const low=projection.set(x,y-height/2,z).project(camera).y
 assert.ok((high-low)/2>=min,label+' too small '+(high-low)/2)
 verified++
}
const peaks={},closeups=[];let n=0
globalThis.window={location:{search:''}}
for(const tour of longVisits){
 const m=createDocentMotion(tour,tourNode(tour,0))
 for(const [i,stop] of tour.stops.entries()){
   const key=tour.id+'-'+String(i+1).padStart(2,'0'),length=tour.longVisit.recordings[key].duration
   const shared=stop.shots?.filter(shot=>shot.subject==='group')??[]
   const corners=shared.length ? pictureCorners(tourNode(tour,i+1),stop) : []
   if(tour.id==='giants'){
     assert.equal(stop.shots[0].word,0,key)
     assert.ok(stop.shots.length<=5,key+' more than four changes of subject')
     assert.ok(shared.reduce((sum,shot)=>sum+shot.hold,0)>length/2,key+' needs more time with Anna and the work')
   }
   if(stop.closeup){
     const {word,hold,width,height}=stop.closeup
     assert.ok(word>=3.15 && word+hold+3.25<length && width>0 && height>0,key+' lens window')
     for(const reduced of [true,false]){
       assert.equal(visitFocus(tour,i+1,word+1,reduced)?.weight,1)
       assert.equal(visitFocus(tour,i+1,word+hold+3.26,reduced),undefined)
     }
     closeups.push(key)
   }
   const measure=(id,v,t,a)=>{
      if(v>(peaks[id]?.v??-1))peaks[id]={key,v:+v.toFixed(3),t:+t.toFixed(3),a}
   }
   for(const a of [390/844,.9,1.35,16/9]){
     const recording=tour.longVisit.recordings[key]
     for(const reduced of [true,false]){
       for(const shot of shared){
         const t=shot.word+shot.hold/2
         const view=frame(tour,m,i+1,t,a,reduced)
         const [x,z]=stop.places[0]
         checkSubject(key+' shared view '+a,[x,1.58,z],.21,.01)
         if(stop.framedListeners){
           m.rest(i+1,t,view,recording,reduced)
           const listeners=m.frame.actors.slice(1).filter(actor=>{
             const p=projection.set(actor.x,1.56,actor.z).project(camera)
             return Math.abs(p.x)<.95 && Math.abs(p.y)<.9 && p.z<1
           })
           assert.ok(listeners.length>=1 && listeners.length<=2,key+' audience at '+a)
           if(a>=1.7)assert.equal(listeners.length,2,key+' wide view of the group')
           if(listeners.length===2){
             const [left,right]=listeners
             assert.ok(Math.hypot(left.x-right.x,left.z-right.z)<1.4,key+' isolated listener')
           }
           for(const actor of listeners){
             const [u,,w]=stop.object
             assert.ok(Math.hypot(actor.x-u,actor.z-w)>2.5,key+' listener too close to the work')
           }
         }
         for(const corner of corners){
           const p=projection.set(...corner).project(camera)
           assert.ok(Math.abs(p.x)<1 && Math.abs(p.y)<.85 && p.z<1,key+' cropped picture at '+a)
         }
       }
       for(const [word,position,height,min,delay=.72] of details[key]??[]){
         const first=tour.longVisit.directions[key][0]
         const cues=recording.cues.map((line,j)=>!j && first.at===0 ? {...line,at:first.end} : line)
         const cue=spokenCue({...recording,cues},word,tour.longVisit.directions[key])
         assert.notEqual(cue,undefined,word)
         const t=cue+delay
         frame(tour,m,i+1,t,a,reduced)
         checkSubject(key+' '+word+' '+a,position,height,min)
       }
       for(const shot of stop.shots??[]){
         if(shot.subject!=='guide')continue
         const t=shot.word+.5
         frame(tour,m,i+1,t,a,reduced)
         checkSubject(key+' speaker '+t+' '+a,[stop.places[0][0],1.58,stop.places[0][1]],.21,.06)
       }
       if(key==='giants-15'){
         const visitor=recording.speakers.findIndex(s=>s.actor===2)
         assert(visitor>=0,'No visitor line')
         const reply=recording.speakers[visitor+1].at
         for(const t of [recording.speakers[visitor].at,reply,reply+3]){
           const v=frame(tour,m,15,t,a,reduced)
           m.rest(15,t,v,recording,reduced)
           for(const who of [0,2]){
             const p=m.frame.actors[who]
             checkSubject(key+' at '+t+' face '+who+' '+a,[p.x,1.56,p.z],.2,.033)
           }
         }
       }
     }
     let old=frame(tour,m,i+1,0,a,false),zoom=camera.zoom
     let changes=0, travel=0, lastMove=-1
     for(let k=1;k<=Math.ceil(length*15);k++){
       n++
       const t=k/15, pose=frame(tour,m,i+1,t,a,false)
       const turn=15*Math.hypot(arc(pose.yaw,old.yaw),pose.pitch-old.pitch)
       const speed=15*Math.hypot(pose.x-old.x,pose.z-old.z)
       // Both tours can move through code as well as authored shots.
       // Count a continuous turn or zoom once, ignoring small adjustments
       // under about nine degrees or a 16% change in magnification.
       const step=Math.hypot(turn/15,Math.log(camera.zoom/zoom))
       if(step>.0001){
         if(t-lastMove>.5)travel=0
         if(travel<.15 && travel+step>=.15)changes++
         travel+=step
         lastMove=t
       }
       zoom=camera.zoom
       measure('turn',turn,t,a);measure('speed',speed,t,a)
       if(turn>1.25||speed>2.1)console.log(key,t.toFixed(2),a,turn.toFixed(2),speed.toFixed(2))
       assert.ok(Number.isFinite(turn+speed))
       old=pose
     }
     assert.ok(changes<=4,key+' makes '+changes+' camera moves at '+a)
     assert.ok(!visitFocus(tour,i+1,length,false)?.weight,key+' leaves the lens on')
   }
 }
}
console.log(n,peaks,closeups,{verified})
assert.deepEqual(closeups,['first-08','first-09','first-15','first-22'])
await server.close()
assert.ok(peaks.turn.v<=1.26)
assert.ok(peaks.speed.v<=2.1)
