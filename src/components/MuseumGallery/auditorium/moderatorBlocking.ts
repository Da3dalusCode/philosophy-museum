import {MathUtils} from 'three';
import {moderatorSide,type Performance} from '../../../data/museum/museumRehearsal';

const {clamp,smoothstep}=MathUtils;
const turnDuration=1.38, crossing=6.76;
const step=(t:number)=>smoothstep(t,0,1);
const quarterTurn=Math.PI/2;

// The point in the upper wing lies behind both legs of the velvet drape.
// Fifteen half-steps, with a short take-up and brake, end in a planted pose.
const walkTime=15*1.2/2;
const crossingLength=1.011556*walkTime;
export const lane=-20.21;
type Cue={at:number;side:number};
type Visit={enter:number;leave:number};

export function moderatorBlocking(show:Performance) {
  const {lines,duration}=show.score;
  const cues:Cue[]=[],visits:Visit[]=[],speeches:Visit[]=[];
  for(const [i,line] of lines.entries()){
    if(line.side!==moderatorSide)continue;
    const end=line.at+line.duration;
    const last=i===lines.length-1;
    // A short handover comes from the wing. A substantive intervention
    // earns a return, with no repeated crossing for adjoining questions.
    if(!i||last||line.duration>=15){
      const enter=i?line.at-crossing+.45:-5.8;
      const previous=visits.at(-1);
      const leave=last?Infinity:end+.32;
      if(previous && enter<previous.leave+crossing+turnDuration+3)previous.leave=leave;
      else visits.push({enter,leave});
    }
    const previous=speeches.at(-1);
    const leave=last?Infinity:end+.18;
    if(previous && line.at<previous.leave+2*turnDuration+2)previous.leave=leave;
    else speeches.push({enter:line.at-.32,leave});
    // Locate a guest's name in the actual recorded captions. A short
    // pause between mentions lets a welcome read as one complete gesture.
    if(i===0){
      for(const [side,mark] of show.score.entrance.guests.entries())cues.push({at:mark+.58,side:side?1:-1});
      cues.sort((a,b)=>a.at-b.at);
      cues.push({at:show.score.entrance.handoff+.7,side:lines[1].side?1:-1});
      continue;
    }
    for(const [j,caption] of line.cues.entries()){
      const text=caption.text.toLowerCase();
      const length=(line.cues[j+1]?.at??line.duration)-caption.at;
      for(const [k,guest] of show.cast.entries()){
        const word=guest.surname.toLowerCase();
        const index=text.indexOf(word);
        if(index<0)continue;
        const at=line.at+caption.at+length*(index+.42*word.length)/text.length;
        if(at-(cues.at(-1)?.at??-10)>4)cues.push({at,side:k?1:-1});
      }
    }
    const next=lines[i+1];
    if(!last && next.side!==moderatorSide && end-(cues.at(-1)?.at??-10)>3.6){
      cues.push({at:end-Math.min(.82,line.duration*.52),side:next.side?1:-1});
    }
    if(last && line.duration>4)cues.push({at:end-1.78,side:0});
  }

  // All marks are sampled from absolute recording time. Seeking during a
  // step, replaying and switching staging never start a second timer.
  return (time:number,fromFloor:boolean,reduce:boolean)=>{
    const visit=visits.find(v=>time>=v.enter && time<=v.leave+turnDuration+crossing);
    const speech=speeches.find(v=>time>=v.enter-turnDuration && time<=v.leave+turnDuration);
    let yaw=fromFloor?.22:0, walk=0, gait=0, pivot=0, u=.49, raise=0;
    if(speech){
      const {enter,leave}=speech;
      raise=step((time-enter+.28)/.68)*step((leave+.74-time)/.78);
    }
    if(!reduce && fromFloor){
      if(!speech)yaw+=quarterTurn;
      else if(time<speech.enter){
        pivot=1-(speech.enter-time)/turnDuration;
        yaw+=quarterTurn*(1-step(pivot));
      }else if(time>speech.leave){
        pivot=-(time-speech.leave)/turnDuration;
        yaw+=quarterTurn*step(-pivot);
      }
    }else if(!reduce && visit){
      const inward=time<visit.enter+crossing+turnDuration;
      const t=inward?time-visit.enter:time-visit.leave-turnDuration;
      if((inward && t>=crossing)||(!inward && t<0 && t>=-turnDuration)){
        pivot=inward?(t-crossing)/turnDuration:1+t/turnDuration;
        yaw=quarterTurn*((inward?1:0)-step(pivot));
      }else if(inward||t>=0){
        const ramp=.43;
        const metres=t<ramp?.5*t*t/ramp:t>crossing-ramp
          ?crossing-ramp-.5*(crossing-t)**2/ramp:t-ramp*.5;
        const progress=clamp(metres/(crossing-ramp),0,1);
        walk=step(t/ramp)*step((crossing-t)/ramp);
        gait=progress*walkTime;
        u-=crossingLength*(inward?1-progress:progress);
        yaw=inward?quarterTurn:-quarterTurn;
      }
    }
    let gesture=0,side=0;
    if(!reduce && time<duration)for(const cue of cues){
      const d=time-cue.at;
      if(d<-.94 || d>1.43)continue;
      gesture=step((d+.94)/.89)*step((1.43-d)/1.01);
      side=cue.side;
    }
    return {u,yaw,walk,gait,pivot,raise:reduce?1:raise,gesture,side,onStage:reduce||!!visit};
  };
}
export type Blocking=ReturnType<ReturnType<typeof moderatorBlocking>>;
