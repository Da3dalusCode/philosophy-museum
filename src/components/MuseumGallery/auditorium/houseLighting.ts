import {MathUtils, Vector3, type Group} from 'three';
import {house} from '../../../data/museum/museumAuditorium';
import {floorMark} from './curtain';
import type {DebatePlayback} from './debatePlayback';

const {smoothstep}=MathUtils;
const mark=()=>({value:new Vector3()});
const allCast=new Vector3(1,1,1);
// Pick up each guest as they clear the wing. Hand the key back during
// their last step to the lectern, ready for the chair's next announcement.
const welcome=(age:number)=>.86*smoothstep(age,.36,2.04)*(1-smoothstep(age,4.76,6.31));

// Shared by the dimmer circuits and cast in one mounted auditorium. Each
// mark holds the actual position on the deck (u, v) and the visible gain.
// Updating the uniform values leaves every material and program in place.
export class HouseLighting {
  readonly houseDim={value:0};
  readonly focus=mark();
  readonly left=mark();
  readonly right=mark();
  readonly chair=mark();
  // Audience sightlines follow the actors even under fixed lighting.
  readonly cast=[new Vector3(),new Vector3(),new Vector3()] as const;
  private level=0;
  private playing=false;
  private steady=false;

  track(left:Group,right:Group,chair:Group){
    this.follow(this.cast[0],left);
    this.follow(this.cast[1],right);
    this.follow(this.cast[2],chair);
    this.focusSpots();
  }

  private focusSpots(){
    if(this.steady){
      // Keep the acting areas lit even as a guest enters or leaves.
      this.left.value.set(-house.lectern,house.lecternV-.4,1);
      this.right.value.set(house.lectern,house.lecternV-.4,1);
      if(this.cast[2].y===floorMark.v)this.chair.value.set(floorMark.u,floorMark.v,1);
      else this.chair.value.set(.4,-19.1,1);
    }else{
      this.left.value.copy(this.cast[0]);
      this.right.value.copy(this.cast[1]);
      this.chair.value.copy(this.cast[2]);
    }
  }

  private follow(target:Vector3,actor:Group){
    const {x,z}=actor.position;
    // Pick up the entrant at the inner edge of the velvet leg.
    target.set(x,z,actor.visible?1-smoothstep(Math.abs(x),5.7,7.65):0);
  }

  // Only a house fade can require an additional frame. The player and the
  // curtain already drive their own frames, including paused seeks.
  cue(dt:number,raised:boolean,changing:boolean,steady:boolean,player?:DebatePlayback){
    const state=player?.get();
    const call=state?.phase==='ended';
    if(this.steady!==steady){
      this.steady=steady;
      this.focusSpots();
    }
    // Once the first curtain rises, hold the house through a change of
    // cast, including the interval with a new player but no actors yet.
    if(!player && !changing)this.playing=false;
    else if(raised)this.playing=true;
    const target=steady?.45:Number((this.playing||changing)&&!call);
    const step=Math.min(.1,dt)/(target>this.level?2.45:3.8);
    if(steady)this.level=target;
    else this.level=MathUtils.clamp(target,this.level-step,this.level+step);
    this.houseDim.value=smoothstep(this.level,0,1);

    // A handover crossfades the two face lights. Deriving the mix from
    // the recorded turn makes a seek land on the very same lighting cue.
    const keys=this.focus.value;
    if(steady)keys.setScalar(.57);
    else if(player && state && !changing){
      const {lines,entrance}=player.show.score;
      const line=lines[state.turn], prior=lines[state.turn-1];
      const t=player.time;
      if(!prior){
        const a=welcome(t-entrance.guests[0]),b=welcome(t-entrance.guests[1]);
        keys.set(a,b,1-Math.max(a,b));
      }else if(prior.side!==line.side){
        const mix=smoothstep(t-line.at,0,Math.min(1.04,line.duration));
        keys.setScalar(0).setComponent(prior.side,1-mix).setComponent(line.side,mix);
      }else keys.setScalar(0).setComponent(line.side,1);
      // Bring the entire cast into the light before the house comes up.
      if(call)keys.lerp(allCast,smoothstep(1-this.level,0,.42));
    }
    return this.level!==target;
  }
}
