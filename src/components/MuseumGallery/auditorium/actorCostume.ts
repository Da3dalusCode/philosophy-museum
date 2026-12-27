import {ShaderMaterial, SkinnedMesh, Vector2, type Object3D} from 'three';

// Reuse the packed costume islands, the existing garment mask and all
// three detail levels. Coordinates are texels on the original full map.
const footlights = `
  uniform sampler2D fabric;
  uniform float coverage, alphaCut;
  uniform vec3 dye;
  uniform vec2 part;
  varying float coat;
  varying vec3 N, P;
  varying vec2 st;

  float spot(vec2 d) {return exp(-dot(d,d));}

  vec3 wardrobe(vec3 rgb) {
    vec2 p = 320. * st;
    float x = abs(p.x - 160.);
    float y = p.y;
    float l = dot(rgb,vec3(.32,.58,.10));
    if (part.x < 0.) {
      // Dark checked wool, ivory shirt and a narrow oxblood silk tie.
      if (coat > .5) return dye * (.035 + l * 1.32);
      bool shirt = y > 135. && y < 235. && x < 80.;
      bool cuff = y > 258. && y < 269. && x > 96.;
      if (shirt || cuff) {
        float exposure = clamp(.16 + 13.*l, .16, .85);
        float silk = 1. - smoothstep(1.52,2.53, x - .043 * abs(y - 166.) - 1.55 * spot(vec2(0.,(y-159.)*.28)));
        return exposure * mix(vec3(.95,.83,.63), vec3(.19,.023,.033), silk);
      }
    } else {
      // Velvet waistcoat with a dark collar and matching charcoal sleeves.
      if (coat > .5) {
        float edge = smoothstep(9.,13.,x) * (1.-smoothstep(13.,18.,x));
        return dye * (.053 + .138 * l + .026 * edge);
      }
      if (x < 62. && y > 261. && y < 297.) return dye * (.018 + .13 * l);
      bool sleeve = x > 69. && y > 138. && y < 268.;
      bool shirt = x < 42. && y > 160. && y < 271.;
      if (sleeve || shirt) return vec3(.52,.49,.56) * (.021 + .96 * l);
    }
    return rgb;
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
    rgb *= 1. - .39*brow;
    rgb *= 1. + cheek * vec3(.04,-.065,-.04) - mouth * vec3(.07,.27,.14);
    return rgb;
  }

  void main() {
    vec4 texel = texture2D(fabric,st);
    if (texel.a < alphaCut || coverage < .01) discard;
    vec3 base = part.y < .5 ? wardrobe(texel.rgb) : part.y < 1.5 ? face(texel.rgb) : texel.rgb;
    vec3 n = normalize(N)*(gl_FrontFacing ? 1. : -1.);
    vec3 view = normalize(cameraPosition-P);
    // The house faces -X. Cross the two warm keys and give each coat a
    // cooler edge from the opposite wing. No shadow map or extra pass.
    vec3 key = normalize(vec3(.86,.72,part.x*.74));
    vec3 rim = normalize(vec3(-.74,.64,-part.x*.84));
    float front = max(0.,.8*dot(key,n)+.2);
    float back = max(0.,dot(n,rim));
    float edge = pow(1.-clamp(dot(view,n),0.,1.),2.);
    vec3 soft = vec3(.54,.50,.49) + .073*n.y + front * vec3(1.08,1.,.87);
    float shine = pow(max(0.,dot(n,normalize(view+key))),32.);
    vec3 color = base * (soft + back * vec3(.29,.32,.40));
    color += vec3(.042,.035,.027)*shine + vec3(.09,.1,.13)*back*(.18+.82*edge);
    gl_FragColor = vec4(color,1.);
    #include <colorspace_fragment>
  }`;

export function dressActor(scene:Object3D, sign:number) {
  scene.traverse(mesh=>{
    if (!(mesh instanceof SkinnedMesh) || !(mesh.material instanceof ShaderMaterial)) return;
    const layer=mesh.geometry.hasAttribute('coatWeight')?0:mesh.geometry.hasAttribute('_jaw')?1:2;
    mesh.material.uniforms.part={value:new Vector2(sign,layer)};
    mesh.material.fragmentShader=footlights;
  });
}
