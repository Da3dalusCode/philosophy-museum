import { phones, score, names, encoded } from './timing.json'

// The welcome acting beats use the earlier rehearsal clock. The lips
// follow the actual recording, including its silence between sentences.
function acting(s) {
  const j=score.findIndex(([x])=>x>s)
  if(j<1)return s
  const [a,b]=score[j-1], [c,d]=score[j]
  return b+(d-b)*(s-a)/(c-a)
}
// Each recording carries its own speech clock, including questions and chapter jumps.
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const blob=(x,w)=>Math.exp(-((x/w)**2))
const shapes={}
// Jaw opening, lip rounding, horizontal stretch, contact with the upper incisors.
function pose(keys,...v){for(const k of keys.split(' '))shapes[k]=v}
pose('M B P',0,0,-.04,0)
pose('F V',.107,.03,.02,1)
pose('TH DH',.177,0,.105,.38)
pose('SH CH JH ZH',.15,.49,.01,0)
pose('S Z',.117,0,.65,.02)
pose('T D N L',.16,.01,.27,.04)
pose('K G NG HH H',.28,.07,.18,0)
pose('R ER',.23,.48,0,0)
pose('W UW',.17,.97,0,0)
pose('UH OW',.385,.84,0,0)
pose('AO',.62,.62,0,0)
pose('AA AE AH AX',.74,.015,.19,0)
pose('EY EH',.46,0,.72,0)
pose('IY Y',.22,0,.97,0)
pose('IH IX',.34,.02,.53,0)
pose('AY AW OY',.77,.02,.2,0)
const makeTrack=phones=>phones.map(([start,key,end])=>{
  const id=key.toUpperCase().replace(/[0-9]/g,'')
  return {start,end,id,shape:shapes[id]}
}).filter(x=>x.shape)

 const track=makeTrack(phones)
 let current,sequence
 function currentPhones(id) {
   if(current!==id){
     const data=atob(encoded[id][0]),list=[]
     for(let i=0;i<data.length;i+=5){
       const tick=data.charCodeAt(i)+256*data.charCodeAt(i+1)+65536*data.charCodeAt(i+2)
       list.push([tick/200,names[data.charCodeAt(i+4)],(tick+data.charCodeAt(i+3))/200])
     }
     sequence=makeTrack(list)
     current=id
   }
   return sequence
 }
 function articulate(t,amp,lips,sequence=track) {
  let mass=0,x=0,y=0,z=0,w=0,seal=0
  for(const s of sequence){
    const {start:a,end:b,id,shape}=s
    if(a>t+.17)break
    if(b<t-.12)continue
    const span=b-a, phase=smooth((t-a+.023)/span)
    const close=id==='M'||id==='P'||id==='B'
    const lead=close?.085:shape[1]>.45?.125:.086
    const weight=smooth((t-a+lead)/lead)*(1-smooth((t-b+.021)/.072))
    if(!weight)continue
    if(close)seal=Math.max(seal,smooth((t-a+.076)/.06)*(1-smooth((t-b+.037)/.071)))
    let [open,round,wide,contact]=shape
    if(id==='AY'||id==='AW'||id==='OY'){
      open-=phase*.48
      if(id==='AW')round+=.81*phase
      else wide+=.42*phase
      if(id==='OY')round+=.66*(1-phase)
    }
    if(id==='OW')round+=.16*phase
    const q=weight*(close?1.4:contact>.5?1.25:1)
    x+=q*open;y+=q*round;z+=q*wide;w+=q*contact;mass+=q
  }
  const total=Math.max(1,mass)
  // Preserve the actual breath and emphasis without bouncing the jaw at each audio peak.
  const open=x/total*(.80+.33*amp)+.22*amp*(1-clamp(mass))
  lips.set(open*(1-seal),y/total*(1-seal),z/total,w/total)
}
// Deliberate changes of thought, with small eye leads before the head follows.
export function bindPerformance(scene,head,group,expression) {
  const mesh=group.getObjectByName('Portrait A'),u=mesh.material.uniforms
  const lips=u.lips.value,mood=u.mood.value,look=u.look.value,attend=u.attend.value
  const rest=group.quaternion.clone(),q=rest.clone(),angles=group.rotation.clone()
  const pivot=group.position.clone(),eyeOffset=pivot.clone().applyQuaternion(rest.clone().invert())
  scene.userData.perform=(line,clock,reduced,talking,stop,at)=>{
    const active=line>=0&&!reduced
    const t=active?acting(line):clock
    const pulse=(a,b,up=.24,down=.31)=>smooth((t-a+up)/up)*(1-smooth((t-b)/down))
    const beat=(at,width=.19)=>blob(t-at,width)
    let tilt=0,turn=0,pitch=0
    if(active){
      articulate(line,expression.z/.72,lips)
      const greeting=pulse(.37,2.56), invite=pulse(3.01,4.53)
      const range=pulse(12.25,13.65),two=pulse(14.34,15.60),first=pulse(16.85,19.05,.32,.42)
      const second=pulse(21.44,23.74,.38,.61), contrast=pulse(25.09,27.9), history=pulse(28.56,31.72),exit=pulse(33.65,35.1)
      const wait=pulse(19.45,20.94,.62,.44), soft=pulse(23.61,24.72,.4,.3)
      const curiosity=pulse(17.12,18.51,.39,.78)+pulse(21.73,23.27,.43,.65)
      const light=beat(.61,.4)+beat(3.42,.29)+beat(8.9,.31)+beat(12.87,.31)+beat(14.49,.28)+beat(17.56,.42)+beat(22.53,.32)+beat(25.45,.34)+beat(30.66,.25)+beat(34.5,.35)
      const smallNod=beat(1.80)+beat(4.02)+beat(10.25)+beat(13.64)+beat(15.79)+beat(18.16,.28)+beat(23.17,.26)+beat(27.86)+beat(30.31)+beat(34.76)
      const smile=.14+.67*greeting+.26*invite+.21*range-.25*first-.17*second+.16*wait+.55*soft+.30*contrast-.18*history+.52*exit
      const inner=.47*curiosity+.55*light+.12*invite+.21*greeting-.26*history-.25*smallNod
      const asym=.25*range-.33*two+.31*first-.47*second+.17*soft-.23*contrast+.25*exit
      const cheek=.46*smile+.14*smallNod+.21*wait
      mood.set(smile,inner,asym,cheek)
      const narrow=.29*wait+.14*smallNod+.18*soft-.15*light-.13*curiosity
      const glance=pulse(10.98,11.64,.14,.23)+pulse(19.74,20.55,.19,.16)+pulse(29.1,29.74,.17,.24)
      const other=pulse(14.05,14.65,.15,.17)+pulse(23.85,24.49,.1,.18)
      let blink=0
      for(const a of [2.38,5.54,8.26,11.32,13.91,16.32,19.47,21.04,24.26,28.37,32.61,35.22]){
        blink=Math.max(blink,smooth((t-a+.079)/.079)*(1-smooth((t-a-.018)/.114)))
      }
      look.set(blink,narrow,-2.65*glance+1.70*other+.33*asym,-.49*other+.39*light-.42*wait)
      attend.set(.4*curiosity+.4*light,.26*asym+.23*soft)
      tilt=-.06*greeting+.018*invite-.075*range-.05*two+.054*first-.069*second-.071*soft+.028*contrast-.084*history+.064*exit
      turn=.058*glance-.038*other+.026*first-.026*second

      const invitation=pulse(3.75,6.4,.48,.85), aside=pulse(33.79,35.12,.34,.45)
      pitch=.022+.042*smallNod-.031*light-.016*curiosity+.025*wait+.037*invitation
      tilt=tilt*.75-.035*invitation+.025*wait
      look.z+=1.2*invitation-1.55*aside+.28*Math.sin(t*2.16)
      look.w-=.98*invitation+.51*wait
      mood.x+=.17*invitation+.14*aside-.20*first-.16*second-.12*history
      mood.y+=.11*wait+.15*second
      mood.z+=.14*first-.14*second
      mood.w+=.13*invitation-.09*first
      if(line>16&&line<22)lips.x*=1.045

    }else{

      if(!reduced && talking && encoded[stop])articulate(at,expression.z/.72,lips,currentPhones(stop))
      else lips.set(reduced?0:expression.z*.96,0,0,0)
      mood.set(.32,0,0,.07)

      look.set(expression.x,0,0,0);attend.set(0,0)
      if(!reduced && encoded[stop]){
        // A small lift as the next thought begins. On an actual question
        // hold the eyes and brows a moment as the group considers it.
        for(const [a,b,question] of encoded[stop][1]){
          if(at<a-.6 || at>b+1)continue
          const lead=blob(at-a-.19,.33)
          const end=blob(at-b+.16,.29)
          const ask=question*blob(at-b+.16,.67)
          const side=Math.sin(a*3.53+1)
          pitch+=.023*end-.017*lead-.027*ask
          tilt+=side*(.018*lead+.036*ask)
          mood.x+=.05*lead-.07*ask
          mood.y+=.28*lead+.34*ask-.08*end
          mood.z+=side*(.12*lead+.21*ask)
          mood.w+=.07*end
          look.y+=.045*end-.05*ask
          look.z+=.44*side*lead
          look.w+=.14*ask
          attend.x+=.26*ask+.11*lead
          attend.y+=.17*side*ask
        }
      }
    }

    const waiting=scene.userData.waiting
    if(waiting){
      lips.multiplyScalar(1-waiting)
      look.x+=(expression.x-look.x)*waiting
    }
    group.quaternion.copy(rest).multiply(q.setFromEuler(angles.set(pitch,turn,tilt*.8)))
    group.position.copy(eyeOffset).applyQuaternion(group.quaternion)
    mesh.userData.line=active?line:-1
    mesh.userData.recording=reduced?undefined:stop
    mesh.userData.recordingTime=at
  }
}
