import {DoubleSide,MathUtils,ShaderMaterial,Vector2,Vector3,type Texture} from 'three';
import {house,stageY} from '../../../data/museum/museumAuditorium';
import {floorMark} from './curtain';
import {guestWalk} from './entrances';
import type {DebatePlayback} from './debatePlayback';

// Interpolate the recorded handover separately for each listener.
// Shared uniforms keep the motion independent of the crowd size.
const vertexShader=`
  attribute vec4 ink;
  attribute vec3 masks, blink, clap, release;
  attribute vec4 seat, attention, coat, shape, variation;
  uniform vec3 fromMark, toMark;
  uniform float seconds, elapsed;
  uniform vec2 applause;
  varying vec2 st;
  varying vec3 N, V, base, cloth, weave;
  varying vec4 finish;
  varying float falloff;

  mat2 rotation(float a){
    float c=cos(a),s=sin(a);
    return mat2(c,s,-s,c);
  }
  void main(){
    float phase=attention.w;
    float clock=seconds*(.77+.41*variation.y)+phase;
    float handover=smoothstep(attention.z,attention.z+.28+.44*variation.w,elapsed);
    vec3 target=mix(fromMark,toMark,handover);
    float moving=step(0.,seconds);
    float flutter=mod(clock+.23*sin(clock),3.44+.73*variation.z);
    float shut=moving*smoothstep(.0,.069,flutter)*(1.-smoothstep(.083,.191,flutter));
    // The body has no UV map. Its unused blink attribute carries
    // the raised arm normal, preserving both the map and vertex budget.
    vec3 p=position+blink*(uv.x>0.?shut:0.);
    vec3 n=normal;
    // A few people sit this one out. Raise the hands slightly ahead of
    // the first audible contact and let the last pairs trail away.
    if(applause.y>0.&&variation.y>.24){
      float t=applause.x;
      float start=attention.z*.42+.045;
      float end=applause.y*(.73+.18*variation.z);
      float lift=smoothstep(start-.43,start-.06,t)*(1.-smoothstep(end-.12,end+.25,t));
      float beat=(t-start)/(.324+.104*variation.w);
      float apart=.5-.5*cos(6.283185*beat);
      // Raise the hands apart, contact with a quick tap, then let them
      // fall open. The wrists travel forward in an arc around the elbow.
      float swing=smoothstep(start-.15,start-.02,t)*(1.-smoothstep(end-.18,end+.07,t));
      vec3 delta=mix(clap,release,mix(1.,apart,swing))*.0001;
      p+=delta*lift;
      p.z-=lift*(1.-lift)*.294*smoothstep(.08,.34,delta.y);
      if(uv.x==0.)n+=blink*(400.*lift);
    }

    // All changes of head orientation pivot about the neck. Keep the
    // shoulders within the seat and the lower body planted in the rake.
    float upper=smoothstep(.58,1.11,p.y);
    float weight=masks.x;
    p.x*=mix(shape.x,.916+.158*variation.z,weight);
    p.y+=max(0.,p.y-.57)*(shape.y-1.);
    p.y+=(p.x*coat.w+.003)*(1.-smoothstep(.14,.46,p.y));
    float drift=moving*.022*sin(clock*1.23)+.021*sin(phase);
    float nod=moving*.016*sin(clock*1.58+.74);
    float lean=shape.z+moving*.008*sin(clock*1.55);
    float headY=1.13+.56*(shape.y-1.);
    vec3 axis=vec3(0.,headY,.005);
    // Off-centre visitors turn part way in the seat. A listener in a
    // box looks down as well as across to the stage.
    vec2 d=seat.xz-vec2(0.,${house.lecternV});
    float range=max(4.,length(d));
    float yaw=attention.x+drift+(.63+.34*variation.z)*(d.x*target.z-d.y*target.x)/(range*range);
    float pitch=attention.y+nod+target.y/range;
    float aim=.22*upper+.78*weight;
    mat2 horizontal=rotation(-yaw*aim),vertical=rotation(pitch*weight);
    p-=axis;
    p.yz=vertical*p.yz;
    p.xz=horizontal*p.xz;
    p+=axis;
    n.yz=vertical*n.yz;
    n.xz=horizontal*n.xz;
    p.x+=shape.w*upper;
    p.z-=lean*max(0.,p.y-.64);
    mat2 toRoom=rotation(-seat.w);
    p.xz=toRoom*p.xz;
    n.xz=toRoom*n.xz;
    vec3 room=p+seat.xyz;
    N=n;
    V=transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz)-room;
    st=uv;
    base=ink.rgb*ink.rgb;
    cloth=coat.rgb;
    finish=vec4(ink.a,masks.y,masks.z,variation.x);
    weave=vec3(position.x+.42*position.z,position.y+.07*position.x,variation.z);
    float contact=smoothstep(.01,.16,p.y)*(.34+.66*smoothstep(.31,1.14,p.y));
    falloff=(.08+.92*contact)*(.87+.24*variation.w);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(room,1.);
  }
`;

const fragmentShader=`
  uniform sampler2D portraits;
  uniform float houseDim;
  varying vec2 st;
  varying vec3 N, V, base, cloth, weave;
  varying vec4 finish;
  varying float falloff;
  void main(){
    vec3 albedo=base;
    if(st.x>0.){
      vec4 texel=texture2D(portraits,st);
      if(texel.a<.48)discard;
      albedo=texel.rgb;
    }
    float grey=dot(albedo,vec3(.29,.6,.11));
    float level=finish.w;
    vec3 dye=cloth*(.27+1.18*sqrt(grey));
    // Narrow stripes, faint checks or plain cloth. Fade the thread
    // contrast before the pattern falls below the pixel footprint.
    vec2 span=weave.xy*(13.+weave.z*12.);
    float detail=1.-smoothstep(.14,.57,length(fwidth(span)));
    if(finish.x>.1&&detail>0.){
      vec2 check=smoothstep(vec2(.345),vec2(.492),abs(fract(span)-.5));
      float stripe=weave.z<.23?check.x+check.y:weave.z<.47?check.y:0.;
      dye*=1.+detail*(.21*stripe+.042*cos(18.7*span.x+14.1*span.y));
    }
    albedo=mix(albedo,dye,finish.x*.94);
    albedo*=mix(vec3(1.),vec3(level,level*level,level*level*.94),finish.z);
    // Hair colour varies independently of complexion and clothes.
    float shade=weave.z;
    vec3 hair=albedo*(.19+1.13*shade);
    hair+=vec3(.067,.022,.009)*smoothstep(.31,.72,shade);
    hair=mix(hair,vec3(.116,.111,.104)+.62*albedo,smoothstep(.816,.99,shade));
    albedo=mix(albedo,hair,finish.y*.91);
    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    vec3 eye=normalize(V);
    float high=max(0.,dot(n,vec3(.28,.92,.27)));
    float stage=max(0.,dot(n,vec3(-.17,.57,-.8)));
    float edge=pow(max(0.,1.-abs(dot(eye,n))),3.);
    vec3 room=mix(vec3(.56,.435,.356),vec3(.075,.065,.095),houseDim);
    vec3 fill=room*(.66+.72*high)+vec3(.27,.183,.113)*stage;
    vec3 rim=vec3(1.,.72,.44)*stage*edge+vec3(.68,.76,1.)*high*edge*.46;
    float gleam=pow(max(0.,dot(n,normalize(eye+vec3(.38,.81,-.45)))),27.);
    vec3 color=albedo*fill+rim*(.049-.021*houseDim)+vec3(.024,.022,.018)*gleam*(.53+.47*finish.y);
    gl_FragColor=vec4(color*falloff,1.);
    #include <colorspace_fragment>
  }
`;

export function crowdLighting(map:Texture,dimmer:{value:number}){
  const seconds={value:-1},elapsed={value:0};
  const fromMark={value:new Vector3()},toMark={value:new Vector3()};
  const applause={value:new Vector2()};
  const entrance=new Vector3();
  const material=new ShaderMaterial({
    uniforms:{portraits:{value:map},houseDim:dimmer,seconds,elapsed,fromMark,toMark,applause},
    vertexShader,fragmentShader,side:DoubleSide,toneMapped:false,
  });
  function cue(player:DebatePlayback|undefined,floor:boolean,reduce:boolean,cast?:readonly Vector3[]){
    const state=player?.get();
    applause.value.set(0,0);
    if(!player||!state||state.phase==='ready'||reduce){
      seconds.value=-1;
      fromMark.value.setScalar(0);
      toMark.value.setScalar(0);
      return;
    }
    function direct(mark:Vector3,side:number){
      const actor=cast?.[side];
      if(actor?.z)mark.set(actor.x,side===2&&floor?house.bowl-stageY:0,actor.y-house.lecternV);
      else if(side===0||side===1)mark.set(side===0?-house.lectern:house.lectern,0,0);
      else if(floor)mark.set(floorMark.u,house.bowl-stageY,floorMark.v-house.lecternV);
      else mark.setScalar(0);
    }
    seconds.value=player.time;
    elapsed.value=seconds.value-player.line.at;
    for(const {at,duration} of player.show.score.entrance.breaks){
      const t=seconds.value-at;
      if(t>=-.36&&t<=duration+.18)applause.value.set(t,duration);
    }
    direct(fromMark.value,player.show.score.lines[state.turn-1]?.side);
    direct(toMark.value,player.line.side);
    // Catch each new arrival as they clear the wing. Return attention
    // to the chair after the last step, even in steady lighting.
    if(cast&&state.turn===0)for(let i=0;i<2;i++){
      const age=seconds.value-player.show.score.entrance.guests[i];
      if(age<0||age>guestWalk+1.62)continue;
      const {x,y,z}=cast[i];
      const turn=MathUtils.smoothstep(age,.54,1.88)*(1-MathUtils.smoothstep(age,guestWalk,guestWalk+1.62));
      toMark.value.lerp(entrance.set(x,0,y-house.lecternV),.78*turn*z);
    }
  }
  return {material,cue};
}
