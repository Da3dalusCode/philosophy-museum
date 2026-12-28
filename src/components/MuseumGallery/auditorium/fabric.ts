import {DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, MeshBasicMaterial, RedFormat} from 'three';
import {MUSEUM_TEXTURE_SPECS} from '../../../data/museum/museumTexturePolicy';
import type {HouseLighting} from './houseLighting';

// A single ink plate for the border and the cloth. Translate ink density
// to dyed silk in the shader, blending all details into the same nap.
export function wovenFinishes(pixels:Uint8Array, lights:HouseLighting,lift={value:0}) {
  const {width,height}=MUSEUM_TEXTURE_SPECS.auditoriumVelvet;
  const plate=new DataTexture(pixels,width,height,RedFormat);
  plate.magFilter=LinearFilter;
  plate.minFilter=LinearMipmapLinearFilter;
  plate.generateMipmaps=true;
  plate.needsUpdate=true;
  const fabric=(panel:boolean)=>{
    const material=new MeshBasicMaterial({map:plate,vertexColors:true,side:DoubleSide,toneMapped:false});
    material.customProgramCacheKey=()=>panel?'stage-valance-2':'stage-brocade-5';
    material.onBeforeCompile=shader=>{
      shader.uniforms.houseDim=lights.houseDim;
      const io='varying vec3 vCloth;\n';
      // Only a scalar changes during a lift. Keep the GPU cloth on the
      // same trajectory as the physical curtain in rigging.ts.
      if(!panel)shader.uniforms.curtainLift=lift;
      const rig=panel?'':`
        uniform float curtainLift;
        attribute vec4 sewn;
        attribute vec3 raised;
      `;
      const shape=panel?'':`
        float t=curtainLift;
        float arrival=t*t*(3.-2.*t);
        float swing=arrival*(1.-arrival);
        transformed=mix(sewn.xyz,raised,arrival-swing*sewn.w);
        transformed.z+=swing*.089*sin(dot(sewn.xy,vec2(2.41,1.63))-8.15*t);
      `;
      shader.vertexShader=io+rig+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        ${shape}
        vCloth=transformed;
      `);
      shader.fragmentShader=io+`
        uniform float houseDim;
        float speckle(vec2 p) {
          vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z)-.5;
        }
        float fleck(vec2 p) {
          vec2 i=floor(p), f=smoothstep(vec2(0.),vec2(1.),fract(p));
          return mix(mix(speckle(i),speckle(i+vec2(1.,0.)),f.x),
                     mix(speckle(i+vec2(0.,1.)),speckle(i+1.),f.x),f.y);
        }
      `+shader.fragmentShader.replace('#include <map_fragment>','')
        .replace('#include <color_fragment>',`
          vec2 p=vCloth.xy;
          float pitch=max(length(dFdx(p)),length(dFdy(p)));
          float closeUp=1.-smoothstep(.003,.034,pitch);
          float wear=fleck(p*2.3)+.7*fleck(p*7.)+.71*fleck(p*37.);
          float nap=speckle(floor(p*336.))*closeUp;
          float q=vColor.r;
          vec2 size=vec2(${width}.,${height}.);
          ${panel?`
          vec2 st=(vec2(896.,0.)+vec2(p.x,11.71-p.y)*94.)/size;
          // A subdued ground under the slightly raised gilt threads.
          // Sample along the raking light to bring out the stitching.
          vec2 bevel=vec2(1.62,1.87)/size;
          float ink=texture2D(map,st,-.43).r;
          float relief=texture2D(map,st-bevel,-.34).r-texture2D(map,st+bevel,-.34).r;
          float a=max(.025,ink+relief*.71);
          float faded=max(0.,a*(1.+.18*wear+.19*nap)-.102);
          vec3 wine=vec3(.052,.0072,.0089);
          vec3 thread=vec3(.327,.166,.054);
          vec3 cloth=wine+thread*(faded*.686+faded*faded*1.21);
          if(vColor.g<.0001)cloth=vec3(.219,.111,.037);
          `:`
          // Derivatives in unwrapped coordinates preserve the fine edge of
          // the repeat where the embroidered border folds over itself.
          vec2 st=vMapUv+vec2(fleck(vMapUv*1.6)*.032,wear*.011);
          vec2 uv=(vec2(800.,486.)+fract(st)*192.)/size;
          vec2 du=dFdx(st)*158./size, dv=dFdy(st)*158./size;
          vec2 bias=vec2(.9,1.3)/size;
          float a=textureGrad(map,uv,du,dv).r;
          float threadLight=textureGrad(map,uv-bias,du,dv).r-textureGrad(map,uv+bias,du,dv).r;
          float silk=clamp(vColor.g,0.,1.);
          float ink=clamp((a-.118)*1.19+.71*threadLight,0.,1.);
          float metal=smoothstep(.0,.91,silk)*(.089+.857*ink+.268*silk);
          vec3 wine=mix(vec3(.23,.022,.027),vec3(.111,.013,.013),silk);
          vec3 thread=vec3(.347,.186,.071)*(.149+vColor.b+1.21*ink);
          vec3 cloth=mix(wine,thread,clamp(metal,0.,1.));
          if(vColor.b<0.)cloth=vec3(.341,.163,.052);
          `}
          if(!gl_FrontFacing && vCloth.z < -16.18)cloth*=.9;
          // Two low amber floods rake the pile from the apron. The
          // embroidery travels through this wash as the cloth gathers.
          float height=max(0.,p.y+3.45);
          float d=(abs(p.x)-4.3+.22*height)/(1.27+.185*height);
          float amber=exp(-d*d)/(1.+.034*height*height);
          vec2 centre=p*vec2(.17,.133)-vec2(0.,.69);
          float front=exp(-dot(centre,centre));
          vec3 preset=vec3(.78,.68,.74)+vec3(1.01,.89,.76)*front+amber*vec3(1.93,1.33,.68);
          vec3 show=vec3(.26,.22,.43)+vec3(.21,.16,.11)*front+amber*vec3(.56,.25,.09);
          diffuseColor.rgb=cloth*q*(1.+wear*.191+.274*nap)*mix(preset,show,houseDim)+vec3(.0018,.0009,.00125);
        `);
    };
    return material;
  };
  const valance=fabric(true), drop=fabric(false);
  return {valance,drop,free(){
    valance.dispose();
    drop.dispose();
    plate.dispose();
  }};
}
