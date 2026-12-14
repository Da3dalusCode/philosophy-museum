import {useEffect, useMemo} from 'react';
import {DoubleSide, type MeshBasicMaterial} from 'three';
import {MUSEUM_GRAND_ENTRANCE_FRONT_DESK as desk} from '../../data/museum/museumGrandEntranceFurnishings';
import {makeReceptionDesk} from './museumAtriumJoinery';
import {atriumFinish} from './museumAtriumSurface';
import {bell, lamp, makeReceptionObjects, pad, rack} from './museumReceptionObjects';
import {makeReceptionPrint} from './museumReceptionPrint';

type Program = Parameters<MeshBasicMaterial['onBeforeCompile']>[0];
const center = ({x,z}: {x:number; z:number}) => `vec2(${x},${z})`;

// A fixed, tilted shade throws light onto the stone and paper. Restrict
// the calculation to these two meshes without adding a scene-wide light.
const lampLight = `
  const vec2 base = ${center(lamp)};
  const vec2 blotter = ${center(pad)};
  const vec2 shade = base + vec2(0.,${lamp.reach});
  const vec3 warm = vec3(1.,.54,.16);

  float lightPool(vec2 p) {
    vec2 delta = (p - shade - vec2(.035,.105)) * vec2(2.6,3.1);
    return exp(-dot(delta,delta));
  }

  float contact(float d, float spread) {
    return .88 - .22*(1.-smoothstep(-.01,spread,d))
               - .42*(1.-smoothstep(-.002,.018,d)) + .12*smoothstep(.0,2.*spread,d);
  }

  float edgeDistance(vec2 delta, vec2 halfSize) {
    return length(max(abs(delta)-halfSize,vec2(0.)));
  }
`;

function counterFinish(shader: Program) {
  atriumFinish.onBeforeCompile(shader);
  shader.fragmentShader = lampLight + shader.fragmentShader.replace('#include <opaque_fragment>',`
    if (vFinish > .5 && vFinish < 1.5) {
      // The counter can fill a visitor's view at arm's length. Use softer
      // flecks and longer mineral veins here than on the distant elevations.
      vec2 limestone = vec2(vLocal.x+.3*vLocal.z, vLocal.z+.85*vLocal.y);
      float seam = mineral(limestone * vec2(2.,6.));
      float vein = mineral(limestone * vec2(8.,67.) + seam * 3.);
      float lip = ${desk.height} - vLocal.y;
      outgoingLight = mix(diffuseColor.rgb, outgoingLight, .16);
      outgoingLight *= 1. + .08*seam + .065*vein*(1.-smoothstep(.006,.018,pixel));
      outgoingLight *= 1.-.29*smoothstep(.084,.106,lip);
      if (lip > .0001) outgoingLight *= .89+.26*(1.-smoothstep(0.,.009,lip));
    }
    if (vLocal.y >= ${desk.height} - .0001) {
      vec2 top = vLocal.xz;
      float shadeLight = lightPool(top);
      // Leave some headroom for the lamp on the honed limestone.
      outgoingLight *= .81 + vec3(.92,.35,-.12)*shadeLight;
      outgoingLight += warm * .06 * shadeLight;
      vec2 reflection = (top - vEye.xz * .41/max(.06,vEye.y) - shade) * vec2(3.6,5.);
      outgoingLight = mix(outgoingLight, vec3(.07,.38,.13), .14*exp(-dot(reflection,reflection)));
      outgoingLight *= contact(length(top-base)-.115,.096);
      outgoingLight *= contact(length(top-${center(bell)})-.083,.082);
      outgoingLight *= contact(edgeDistance(top-blotter,vec2(${pad.width/2},${pad.depth/2})),.025);
      outgoingLight *= contact(edgeDistance(top-${center(rack)},vec2(.285,.1225)),.088);
    }
    #include <opaque_fragment>
  `);
}

function objectFinish(shader: Program) {
  const varyings = `
    varying vec3 vPoint;
    varying vec3 vDeskNormal;
    varying vec3 vView;
    varying float vKind;
  `;
  shader.vertexShader = 'attribute float deskFinish;\n' + varyings
    + shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vKind = deskFinish;
      vPoint = position;
      vDeskNormal = normal;
      vView = transpose(mat3(modelMatrix)) * (cameraPosition - modelMatrix[3].xyz) - position;
    `);
  shader.fragmentShader = varyings + lampLight
    + shader.fragmentShader.replace('#include <map_fragment>','').replace('#include <opaque_fragment>',`
      vec3 eye = normalize(vView);
      vec3 n = normalize(vDeskNormal);
      if (dot(n,eye) < 0.) n = -n;
      vec3 reflected = reflect(-eye,n);
      float pool = lightPool(vPoint.xz);
      vec3 bulb = normalize(vec3(shade.x,.35,shade.y)-vPoint);
      vec3 key = warm * pool * max(dot(n,bulb),0.);
      float grazing = pow(1.-clamp(dot(n,eye),0.,1.),3.);
      float windowLight = smoothstep(.12,.75,reflected.y);
      float stripe = 1.-smoothstep(.022,.13,abs(reflected.y-.29));
      vec3 dome = normalize(vec3(-.39,.66,.74));
      float spec = max(dot(reflected,dome),0.);
      float flash = pow(spec,72.);
      float sky = smoothstep(.866,.929,spec);
      vec2 paper = vPoint.xy + vPoint.z*vec2(.76,.85);
      float grain = fract(52.982 * fract(dot(floor(paper*750.),vec2(.06711,.00584))))-.5;
      grain *= 1.-smoothstep(.001,.004,length(fwidth(paper)));
      float grainX = 32.*sin(paper.y*53.)+.1*sin(paper.x*53.)+paper.y*870.;
      float diffuseLight = .55 + .46*max(0.,dot(n,normalize(vec3(-.24,.85,.5))));
      if (vKind < .5) {
        outgoingLight *= diffuseLight + 1.64*key;
        outgoingLight += .03*grazing + .012*stripe + .1*flash;
        if (vPoint.x > .74) {
          float textureLight = sin(grainX) * (1.-smoothstep(1.,3.,fwidth(grainX)));
          outgoingLight *= 1.+.125*textureLight;
          outgoingLight *= .72+.28*smoothstep(.036,.08,vPoint.y);
        }
        if (vPoint.y <= .0121) {
          outgoingLight *= .88 + .1*pool + .18*grain;
          outgoingLight *= contact(edgeDistance(vPoint.xz-vec2(0.,blotter.y),vec2(.29,.201)),.043);
          outgoingLight *= contact(edgeDistance(vPoint.xz-vec2(.368,blotter.y),vec2(.037,.117)),.016);
        }
      } else if (vKind < 1.5) {
        // Reflections from the dark wainscot, bright glazing and shade.
        float glint = pow(max(dot(bulb,reflected),0.),39.);
        float pier = sin(4.*atan(reflected.x,reflected.z)) *
          (1.-smoothstep(.15,.75,length(fwidth(reflected))));
        float wall = 1.-smoothstep(.1,.81,abs(reflected.y));
        float stone = smoothstep(.13,.85,-reflected.y);
        outgoingLight *= .063 + .28*windowLight + .35*stone + .21*key
          + wall*(.13+.10*pier) + .68*stripe + .94*sky;
        outgoingLight += vec3(1.,.88,.58) * (.64*flash + .16*grazing + .51*pool*glint);
      } else if (vKind < 2.5) {
        vec2 local = vPoint.xz - shade;
        float y = vPoint.y - local.y*.22;
        float lit = exp(-61.*local.x*local.x) * exp(-305.*(y-.403)*(y-.403));
        float rim = smoothstep(.352,.359,y) * (1.-smoothstep(.36,.37,y));
        // Opal under green glass. Broad transmitted light and a separate
        // reflected skylight keep highlights fixed to the curved surface.
        vec3 axis = normalize(cross(dome,vec3(0.,1.,0.)));
        vec2 uvDome = vec2(dot(reflected,axis),dot(reflected,cross(axis,dome)));
        float rib = abs(sin(8.*atan(uvDome.y,uvDome.x)));
        float bars = smoothstep(.08,.68,rib) * smoothstep(.05,.16,length(uvDome));
        outgoingLight = vec3(.001,.012,.011) + vec3(.003,.34,.057)*lit;
        outgoingLight += vec3(.009,.07,.025)*rim;
        outgoingLight += vec3(.82,.96,1.) * (.018*windowLight + .033*stripe + .19*flash
          + .16*grazing + sky*(.094+.046*bars));
      } else if (vKind < 3.5) {
        outgoingLight = vec3(1.,.91,.62);
      } else if (vKind < 5.5) {
        float printed = texture2D(map,vMapUv).r;
        if (vKind < 4.5) {
          outgoingLight *= mix(vec3(1.),vec3(.035,.05,.075),printed);
          outgoingLight *= (.37+.56*diffuseLight + .61*key) * (.36+.64*smoothstep(0.,.034,abs(vPoint.x)));
        } else {
          float railShadow = .3*(1.-smoothstep(.0,.023,abs(vPoint.y-.093)));
          float fade = .62+.38*smoothstep(.052,.18,vPoint.y)-railShadow;
          outgoingLight = mix(outgoingLight,vec3(.98,.80,.46),printed) * diffuseLight * fade;
        }
      } else {
        // Signatures follow the curve of the paper block even when they
        // are only a couple of pixels apart. Filter before they alias.
        float t = vMapUv.y;
        float folds = 34.*t + .7*sin(14.*t + vMapUv.x);
        float lines = sin(folds) * (1.-smoothstep(1.7,3.9,fwidth(folds)));
        float edge = .6 + .16*lines + .21*smoothstep(0.,.3,t);
        outgoingLight *= edge * (diffuseLight + .58*key) * (.5+.5*smoothstep(0.,.05,abs(vPoint.x)));
      }
      outgoingLight *= 1.+.064*grain;
      #include <opaque_fragment>
    `);
}

function WritingSet() {
  const geometry = useMemo(makeReceptionObjects, []);
  const print = useMemo(makeReceptionPrint, []);
  useEffect(() => () => {geometry.dispose(); print.dispose();}, [geometry,print]);
  return <mesh geometry={geometry} position={[0,desk.height,0]} userData={{museumEntranceFeature:'reception-details'}}>
    <meshBasicMaterial vertexColors side={DoubleSide} toneMapped={false} map={print}
      customProgramCacheKey={() => 'museum-reception-objects-1'} onBeforeCompile={objectFinish}/>
  </mesh>;
}

export function MuseumReceptionDetails({detailed}: {detailed: boolean}) {
  const counter = useMemo(makeReceptionDesk, []);
  useEffect(() => () => counter.dispose(), [counter]);
  return <>
    <mesh geometry={counter} userData={{museumEntranceFeature:'front-desk'}}>
      <meshBasicMaterial vertexColors side={DoubleSide} toneMapped={false}
        customProgramCacheKey={() => 'museum-reception-counter-1'} onBeforeCompile={counterFinish}/>
    </mesh>
    {detailed && <WritingSet/>}
  </>;
}
