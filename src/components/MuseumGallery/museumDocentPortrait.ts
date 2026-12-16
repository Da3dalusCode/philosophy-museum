import type {SkinnedMesh} from 'three';

// The normalized bind coordinates and the face atlas here belong only to
// the packed Business_Female_02. Apply these small changes before skinning.
// Every duplicate at a seam gets the same displacement. Keep the eye sockets,
// teeth, lids, jaw motion and shoulder joints on the original rig.
export function fitDocentPortrait(mesh: SkinnedMesh, name: string) {
  const head = name === 'f015_head', fringe = name === 'f015_opacity', jacket = name === 'f015_body';
  if (!head && !fringe && !jacket) return;
  const p = mesh.geometry.attributes.position;
  const soft = (t: number) => Math.exp(-t*t);
  for (let i=0; i<p.count; i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    if (jacket) {
      // Draw in the side seams of the blazer, away from the lapel pin.
      const taper = soft((y-.31)/.155) * Math.max(0, Math.min(1,(.25-Math.abs(x))/.07));
      p.setX(i,x*(1-.087*taper));
      continue;
    }
    const dx=x-.009, side=Math.abs(dx);
    if (head && z>.034 && y<.862) {
      const jaw=soft((y-.784)/.044)*soft((side-.054)/.035);
      const bridge=soft((y-.828)/.021)*soft(dx/.021)*Math.max(0,Math.min(1,(z-.115)/.017));
      const chin=soft((y-.748)/.021)*soft(dx/.046);
      const corner=soft((y-.794)/.012)*soft((side-.025)/.012)*soft((z-.114)/.025);
      p.setXYZ(i,x-dx*(.076*jaw+.10*bridge),
        y+.0042*chin+.0027*corner, z-.006*bridge+.0022*jaw);
    } else if (z<.054 || y>.91) {
      // Give the bob a fuller crown and turn the ends in at the nape.
      const crown=soft((y-.949)/.055);
      const ends=soft((y-.721)/.058)*Math.max(0,Math.min(1,(side-.076)/.025));
      p.setXYZ(i,x+dx*(.055*crown-.075*ends), y-.009*ends,z+.009*ends);
    }
  }
}

// Reuse the existing four atlas islands, at every detail level. Coordinates
// are in texels of the full head map, independent of screen resolution.
// No second map or new material program is needed when someone approaches.
export const portraitLight = `
  uniform float portrait;
  float softSpot(vec2 uv, vec2 radius) {
    vec2 v = uv / radius;
    return exp(-dot(v,v));
  }
  vec3 finishPortrait(vec3 c, vec2 uv, float edge, float shine) {
    vec2 p = uv * 336.;
    float x = abs(p.x-168.), y = p.y;
    float hair = 1.;
    if (portrait < 1.5) {
      if ((y > 202. && p.x < 44.) || (y > 286. && p.x < 111.)) {
        // Eye and mouth islands. Pick up the window in the iris.
        float catchlight = softSpot(p-vec2(87.4,311.9),vec2(.94,1.18));
        hair = 0.;
        c += vec3(.44,.40,.34)*catchlight;
        shine = 0.;
      } else {
        float hairline = 48. + .0075*x*x;
        float temple = smoothstep(51.,67.,x) * (1.-smoothstep(91.,109.,y));
        float side = smoothstep(79.,93.,x)*(1.-smoothstep(163.,176.,y));
        hair = max(max(temple,side),1.-smoothstep(hairline-6.,hairline+2.,y));
        hair = max(hair,smoothstep(210.,232.,y));
        float cheek = softSpot(vec2(x-37.,y-116.),vec2(18.,10.5));
        float lips = softSpot(vec2(x,y-136.),vec2(15.,5.7));
        float brow = softSpot(vec2(x-25.,y-81.5-.031*(x-24.)*(x-24.)),vec2(13.3,2.5));
        float lash = softSpot(vec2(x-26.,y-92.),vec2(10.3,3.4));
        c *= vec3(1.01,1.012,1.045) + cheek*vec3(.068,-.128,-.072) + lips*vec3(.012,-.17,.065);
        c *= 1.-.38*brow-.18*lash;
      }
    }
    // Warm chestnut with a different response at grazing angles.
    vec3 chestnut = c*vec3(.526,.355,.305) + vec3(.068,.035,.023)*edge;
    return mix(c+vec3(.013,.006,.004)*shine,chestnut,hair);
  }
`;
