import assert from 'node:assert/strict'
import {createServer} from "vite";
const s=await createServer({configFile:false,logLevel:'error',appType:'custom',server:{watch:null,middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
const data=name=>s.ssrLoadModule('/src/data/museum/'+name+'.ts');
const mod=name=>s.ssrLoadModule('/src/components/MuseumGallery/'+name+'.ts');
globalThis.window={location:{search:''}};
const {longVisits:[,tour]}=await data("museumLongVisits");
const {tourNode}=await mod("museumDocentRoute");
const {createDocentMotion}=await mod("museumDocentMotion");
const {isValidMuseumPosition:valid}=await mod("museumMovement");
const {museumPoseFromWorld:local}=await mod("museumWorldTransform");
const m=createDocentMotion(tour,tourNode(tour,0));
const clear=(node,p,r=.45)=>{const a=node.layout;return valid(local(node,{...p,yaw:0,pitch:0}),r,a.bounds,[...a.wallColliders,...a.obstacleColliders],a.spatialCells)};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const pt=({x,z})=>[x,z];
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const mix=(a,b,k)=>[a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])];
const round=x=>+x.toFixed(3);
const target=stop=>[stop.object[0],stop.object[2]];
function nearest(p,a,b){
 const x=b[0]-a[0],z=b[1]-a[1];
 return mix(a,b,clamp(((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z+.00001)));
}
const sight=(p,a,b)=>dist(p,nearest(p,a,b));

const aspects=[.53,.72,.85,.94,1,1.08,1.18,1.333,1.78,2.22]
const errors=[]
let frames=0,moving=0,holds=0,mMin=10,sMin=10,eMin=10,sMax=0;
const brief=(i,...arg)=>{errors.push(i+' '+arg.join(' '))}
assert.equal(tour.stops.length,22)
const walks=[3,7,10,13,17,18,21]
assert.deepEqual(m.legs.flatMap(({duration},i)=>duration?[i+1]:[]),walks)
for(let i=0;i<=tour.stops.length;i++){
 const stop=tour.stops[i-1],node=tourNode(tour,i);
 let cast=10,cam=10,guide=10,speed=0,blocked=0,duration=m.legs[i-1]?.duration,art=10,one='',two='',three='',four='',five='',last;
 const end=duration?Math.ceil(duration*40):0;
 let walkMin=10,blob=0;
 function test(vs,walk,t){
   const pos=m.frame.actors.map(pt)
   assert.equal(pos.length,9)
   const [g,...visitors]=pos
   for(const [k,p] of pos.entries()){
     const [x,z]=p;
     if(!Number.isFinite(x+z+m.frame.actors[k].yaw))throw Error('Nonfinite pose '+i+' '+k)
     if(!clear(node,{x,z},.33)){blocked++; if(!one)one=[round(t),k,p.map(round)]}
     const w=m.frame.actors[k].speed;
     if(w>speed){speed=w;two=[round(t),k]}
     for(const q of pos.slice(0,k)){
       const dist1=dist(p,q);
       if(dist1<cast){cast=dist1;three=[round(t),k,pos.indexOf(q)]}
     }
     for(const v of vs){
       const range=dist(p,v)
       if(range<cam){cam=range;four=[round(t),k]}
       if(k){
         const sightGuide=sight(p,v,g)
         if(!walk){
           guide=Math.min(guide,sightGuide);
           if(i)art=Math.min(art,sight(p,v,target(stop)));
         }else if(sightGuide<walkMin){walkMin=sightGuide;five=[round(t),k]}
       }
     }
   }
   if(walk && visitors.some(p=>vs.some(v=>sight(p,v,g)<.39)))blob++
   frames+=pos.length
   if(walk)moving+=pos.length; else holds+=pos.length
   return pos
 }
 if(duration){
  for(let k=0;k<=end;k++){
    const t=Math.min(duration,k/40)
    const views=[.53,.90,1,1.78].map(aspect=>pt(m.walk(i,t,aspect,1)));
    const pos=test(views,true,t)
    if(last){
     const step=Math.max(...pos.map((p,j)=>dist(last[j],p)))
     if(step>.1)brief(i,'jump',round(t),round(step))
    }
    last=pos
  }
 }
 const times=i?[0,...(stop.looks??[]).flatMap(l=>Array.from({length:41},(_,n)=>l.from+n*l.transition/40))]:[0,6,19,25,30]
 for(const t of times){
   const views=aspects.map(aspect=>pt(m.view(i,aspect,t)));
   const view=m.view(i,16/9,t)
   m.rest(i,t,view,tour.longVisit.recordings['giants-'+String(i).padStart(2,'0')])
   const pos=test(views,false,t)
   if(last){
     const jump=Math.max(...pos.map((p,k)=>dist(p,last[k])))
     assert(jump<.003,'Jump '+i+' '+jump)
   }
 }
 console.log(i,[cast,cam,guide,art,speed,walkMin].map(round).join(' '),'blocked',blocked,'obscured',blob,'details',JSON.stringify([one,two,three,four,five]))
 if(blocked || cast<.79 || cam<1.03 || guide<.46 || art<.62 || speed>2.08 || blob)brief(i,'clearances',blocked,cast,cam,guide,art,speed,blob)
 mMin=Math.min(mMin,cast);sMin=Math.min(sMin,guide,art);eMin=Math.min(eMin,cam);sMax=Math.max(sMax,speed)
}
console.log({frames,moving,holds,mMin,sMin,eMin,sMax,errors:errors.slice(0,10)})
const {createDocentSession}=await mod("museumDocentSession")
globalThis.document={hidden:false}
const saved=new Map()
Object.defineProperty(globalThis,'localStorage',{value:{setItem:(id,value)=>saved.set(id,value),removeItem:id=>saved.delete(id),getItem:id=>saved.get(id)}})
for(const [start,reduced,skip,aspect] of [[0,false,false,1.78],[0,false,true,.53],[0,true,false,.53],[1,false,false,1.78]]){
 let node=tourNode(tour,start), pose={x:0,z:0,yaw:0,pitch:0}
 const session=createDocentSession(tour,node,false,()=>{},start,arrival=>{
   node=arrival.targetNode
   pose=arrival.arrival
 })
 session.frame.ready=true
 const walk=[],arrivals=[],trace=[]
 let paused=false,frames=0,duration=0,last='',calls=0
 while(frames++<9000){
   const {phase,index}=session.get()
   const current=phase+'-'+index
   if(current!==last){
     trace.push(current)
     if(phase==='walking')walk.push(index)
     if(phase==='speaking')arrivals.push(index)
     last=current
   }
   if(phase==='finished')break
   if(phase==='speaking'||phase==='introducing')session.next()
   if(phase==='walking'&&index===walks[0]){
     duration+=.05
     if(!paused){
       session.togglePause()
       session.tick(pose,.05,aspect,reduced,node)
       session.togglePause()
       paused=true
     }
     if(skip)session.next()
   }
   session.tick(pose,.05,aspect,reduced,node,()=>++calls>5)
   assert.equal(session.frame.actors.length,9)
   assert(node===tourNode(tour,session.get().index),'Wrong gallery '+trace)
 }
 assert.equal(session.get().phase,'finished')
 assert.deepEqual(walk,walks.filter(i=>i>start))
 assert.deepEqual(arrivals,Array.from({length:1+tour.stops.length-start},(_,i)=>i+start))
 assert.equal(saved.size,0)
 console.log({start,reduced,skip,aspect,walk,stops:arrivals.length,duration:round(duration)})
 session.dispose()
}
await s.close()
if(errors.length)process.exitCode=1
