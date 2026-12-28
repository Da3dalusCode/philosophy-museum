import {ShaderMaterial, SkinnedMesh, Vector3, type Group, type MeshStandardMaterial, type Object3D} from 'three';
import type {HouseLighting} from './houseLighting';

// The packed men's jackets share the same rig. Fit the body before the
// museum makes its detail maps. Only one face and one outfit reach the GPU.
const suits:Record<string,string>={
  Male_Adult_02:'Male_Adult_07',
  Male_Adult_14:'Male_Adult_03',
  Male_Adult_05:'Male_Adult_07',
  Male_Adult_13:'Male_Adult_03',
  Business_Male_04:'Male_Adult_03',
};

function fit(scene:Group,suit:Group) {
  function body(group:Group) {
    let result:SkinnedMesh|undefined;
    group.traverse(mesh=>{
      if(mesh instanceof SkinnedMesh && mesh.material.name.endsWith('_body'))result=mesh;
    });
    return result!;
  }
  const original=body(scene),replacement=body(suit);
  // Preserve the bind matrices packed with the replacement mesh.
  replacement.skeleton.bones=replacement.skeleton.bones.map(bone=>
    original.skeleton.bones.find(b=>b.name===bone.name)!);
  original.parent!.add(replacement);
  suit.add(original);
  suit.traverse(mesh=>{
    if(!(mesh instanceof SkinnedMesh))return;
    const material=mesh.material as MeshStandardMaterial;
    const map=material.map;
    (map?.image as ImageBitmap|undefined)?.close?.();
    map?.dispose();
    material.dispose();
    mesh.geometry.dispose();
  });
}

export function wardrobeFor(name:string) {
  return suits[name]?{name:suits[name],fit}:undefined;
}

// Reuse the packed costume islands, the existing garment mask and all
// three detail levels. Coordinates are texels on the original full map.
const footlights = `
  uniform sampler2D fabric;
  uniform float coverage, alphaCut;
  uniform vec3 dye;
  uniform vec3 features;
  uniform vec3 whiskers;
  uniform vec3 part;
  uniform vec3 stageFocus;
  varying float coat;
  varying vec3 N, P;
  varying vec2 st;

  float spot(vec2 d) {return exp(-dot(d,d));}

  vec3 wardrobe(vec3 rgb) {
    vec2 p = 320. * st;
    float x = abs(p.x - 160.);
    float y = p.y;
    vec3 result = rgb;
    float l = dot(rgb,vec3(.32,.58,.10));
    // The two original cuts have dedicated UV masks. On every other
    // costume keep the packed tailoring, recolouring only cloth islands.
    if (part.z == 2.) {
      if (y <= 266. || x <= 78.) {
        if (coat > .5) result = dye * (.068 + 1.49*l);
        else if (x < 54. && y > 133. && y < 289.) result = vec3(.96,.84,.68)*clamp(.032+2.14*l,.028,.83);
      }
    } else if (part.z == 0.) {
      result = mix(rgb, dye * (.038 + .78*l), .88 * coat);
    } else if (part.z < 0.) {
      // Dark checked wool, ivory shirt and a narrow oxblood silk tie.
      bool shirt = y > 135. && y < 235. && x < 80.;
      bool cuff = y > 258. && y < 269. && x > 96.;
      if (coat > .5) result = dye * (.035 + l * 1.32);
      else if (shirt || cuff) {
        float exposure = clamp(.16 + 13.*l, .16, .85);
        float silk = 1. - smoothstep(1.52,2.53, x - .043 * abs(y - 166.) - 1.55 * spot(vec2(0.,(y-159.)*.28)));
        result = exposure * mix(vec3(.95,.83,.63), vec3(.19,.023,.033), silk);
      }
    }
    return result;
  }

  vec3 temples(vec3 rgb,float amount){
    float l=dot(rgb,vec3(.32,.58,.10));
    return mix(rgb,vec3(.94,.93,.89)*(.105+1.04*sqrt(l)),amount*features.y);
  }

  vec3 face(vec3 rgb) {
    vec2 p = 288. * st;
    float x = abs(p.x-144.);
    if (p.y > 245.) {
      // Catch a little of the overhead spot in each eye.
      return rgb + vec3(.45,.41,.34) * spot((p-vec2(74.4,267.)) / vec2(.98,1.17));
    }
    float brow = spot(vec2(x-20.,p.y-72.+.014*(x-20.)*(x-20.))/vec2(13.,2.8));
    float mouth = spot(vec2(x,p.y-117.) / vec2(13.7,4.4));
    float cheek = spot(vec2(x-32.,p.y-99.) / vec2(19.,12.));
    float socket = spot(vec2(x-19.,p.y-86.+.022*(x-19.)*(x-19.))/vec2(12.,2.1));
    float folds = spot(vec2(x-17.-.52*(p.y-108.),p.y-110.)/vec2(2.3,12.));
    float forehead = spot(vec2(x,p.y-58.+.006*x*x)/vec2(26.,1.2));
    float sides = smoothstep(26.,53.,x)*smoothstep(26.,53.,p.y)*(1.-smoothstep(86.,103.,p.y));
    rgb = temples(rgb, sides*(1.-smoothstep(.062,.17,rgb.r)));
    float crease=spot(vec2(x-33.,p.y-83.-.25*(x-33.))/vec2(8.,1.1));
    float groove=spot(vec2(x-2.3,p.y-69.)/vec2(1.3,5.));
    rgb *= 1. - .48*brow - features.x*(.54*socket+.45*folds+.32*forehead+.37*crease+.28*groove);
    float sideburn=smoothstep(32.,55.,x)*(1.-smoothstep(57.,70.,x))*
      smoothstep(49.,72.,p.y)*(1.-smoothstep(112.,134.,p.y));
    float beard=smoothstep(119.,135.,p.y+.85*x)*(1.-smoothstep(128.,161.,p.y))*
      (1.-smoothstep(43.,62.,x))*(1.-mouth);
    float bristle=clamp(whiskers.x*sideburn+whiskers.y*beard,0.,.91);
    rgb*=1.-bristle*(.84+.12*sin(4.*x+p.y*.9));
    rgb *= 1. + cheek * vec3(.04,-.065,-.04) - mouth * vec3(.07,.27,.14);
    return rgb;
  }

  void main() {
    vec4 texel = texture2D(fabric,st);
    if (texel.a < alphaCut || coverage < .01) discard;
    vec3 base = part.y < .5 ? wardrobe(texel.rgb) : part.y < 1.5 ? face(texel.rgb) : temples(texel.rgb,1.);
    vec3 n = normalize(N)*(gl_FrontFacing ? 1. : -1.);
    vec3 view = normalize(cameraPosition-P);
    // The house faces -X. The warm key comes across the apron, with
    // a cooler fill across the opposite cheek. Keep the backlight on
    // the listener's hair and shoulders through a change of speaker.
    float gain = abs(part.x)<.9 ? stageFocus.z : (part.x<0. ? stageFocus.x : stageFocus.y);
    vec3 key = normalize(vec3(.81,.76,part.x*.77));
    vec3 fill = normalize(vec3(.68,.39,-part.x*.91));
    vec3 rim = normalize(vec3(-.81,.83,-part.x*.66));
    float front = max(0.,.86*dot(key,n)+.14);
    float back = max(0.,dot(n,rim));
    float edge = pow(1.-clamp(dot(view,n),0.,1.),2.);
    vec3 soft = vec3(.32,.32,.37) + .064*n.y + max(0.,dot(fill,n))*vec3(.26,.32,.45);
    vec3 warm = vec3(1.12,.99,.81)*(.87+.45*gain);
    float shine = pow(max(0.,dot(n,normalize(view+key))),32.);
    vec3 color = base * (soft + front * warm + back * vec3(.32,.42,.59));
    color += .048*warm*shine + vec3(.12,.161,.245)*back*(.10+.90*edge);
    // Roll off the linen and skin highlights before display conversion.
    vec3 excess=max(color-.74,vec3(0.));
    color+=excess/(1.+3.85*excess)-excess;
    gl_FragColor = vec4(color,1.);
    #include <colorspace_fragment>
  }`;

export function dressActor(scene:Object3D, sign:number, name:string, lights?:HouseLighting) {
  const outfit=suits[name]??name;
  const cut=outfit==='Male_Adult_03'?-1:outfit==='Male_Adult_07'?2:0;
  scene.traverse(mesh=>{
    if (!(mesh instanceof SkinnedMesh) || !(mesh.material instanceof ShaderMaterial)) return;
    const layer=mesh.geometry.hasAttribute('coatWeight')?0:mesh.geometry.hasAttribute('_jaw')?1:2;
    mesh.material.uniforms.part={value:new Vector3(sign,layer,cut)};
    mesh.material.uniforms.features={value:new Vector3()};
    mesh.material.uniforms.whiskers={value:new Vector3()};
    mesh.material.uniforms.stageFocus=lights?.focus??{value:new Vector3(.57,.57,.57)};
    mesh.material.fragmentShader=footlights;
  });
}
