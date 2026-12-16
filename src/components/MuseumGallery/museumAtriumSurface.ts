import {BufferGeometry, Color, Float32BufferAttribute, type MeshBasicMaterial} from 'three';

export type Point = [number, number, number];
export type Tint = number | Color;
export const STONE = 1, TIMBER = 2, BRASS = 3, WATER = 4;
export const tint = (color: Tint, light = 1) =>
  (typeof color === 'number' ? new Color(color) : color.clone()).multiplyScalar(light);

/** Small parametric surfaces sharing one draw per elevation. Diffuse light is
 * interpolated over the profile. UV.x identifies the finish, in local metres. */
export class AtriumSurface {
  private points: number[] = [];
  private colors: number[] = [];
  private indices: number[] = [];
  private uv: number[] = [];

  get vertexCount() { return this.points.length / 3; }

  grid(cols: number, rows: number, material: number,
    sample: (u: number, v: number) => [Point, Tint]) {
    const base = this.points.length / 3;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const [p, c] = sample(i / cols, j / rows);
      const color = typeof c === 'number' ? new Color(c) : c;
      this.points.push(...p);
      this.colors.push(color.r, color.g, color.b);
      this.uv.push(material, 0);
      if (i && j) {
        const k = base + j * (cols + 1) + i;
        this.indices.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
      }
    }
  }

  quad(a: Point, b: Point, c: Point, d: Point, start: Tint, end: Tint = start, finish = 0) {
    this.grid(1, 1, finish, (u, v) => [v ? (u ? c : d) : (u ? b : a), v ? end : start]);
  }

  // In the local elevation +z is always into the room.
  box(x: number, y: number, z: number, width: number, height: number, depth: number, color: Tint, finish = 0) {
    const l = x - width / 2, r = x + width / 2, b = y - height / 2, t = y + height / 2;
    const f = z + depth / 2, h = z - depth / 2;
    this.quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],color,color,finish);
    this.quad([r,b,h],[l,b,h],[l,t,h],[r,t,h],tint(color,.82),color,finish);
    for (const i of [l,r]) this.quad([i,b,h],[i,t,h],[i,t,f],[i,b,f],tint(color,.34),tint(color,.76),finish);
    this.quad([l,b,h],[r,b,h],[r,b,f],[l,b,f],tint(color,.34),tint(color,.58),finish);
    this.quad([l,t,h],[r,t,h],[r,t,f],[l,t,f],tint(color,.92),tint(color,1.24),finish);
  }

  geometry() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.points, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(this.uv, 2));
    geometry.setIndex(this.indices);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  }
}

// A camera-independent grain for the limestone, and ribbon grain sliced
// lengthwise on the veneer. Filter out high frequencies at a distance.
export const atriumFinish = {
  customProgramCacheKey: () => 'museum-atrium-surface-v2',
  onBeforeCompile: (shader: Parameters<MeshBasicMaterial['onBeforeCompile']>[0]) => {
    const varyings = 'varying vec3 vLocal; varying vec3 vEye; varying float vFinish;\n';
    shader.vertexShader = varyings + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vLocal = position;
      vEye = transpose(mat3(modelMatrix)) * (cameraPosition - modelMatrix[3].xyz) - position;
      vFinish = uv.x;
    `);
    shader.fragmentShader = varyings + `
      float fleck(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z) - .5;
      }
      float mineral(vec2 p) {
        vec2 i = floor(p);
        vec2 f = smoothstep(vec2(0.), vec2(1.), fract(p));
        return mix(mix(fleck(i), fleck(i+vec2(1.,0.)), f.x),
                   mix(fleck(i+vec2(0.,1.)), fleck(i+1.), f.x), f.y);
      }
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 p = vLocal.xy + vLocal.z * vec2(.73, .67);
      float pixel = max(length(dFdx(vLocal)), length(dFdy(vLocal)));
      if (vFinish > .5) {
        float grain = fleck(floor(p * 194.)) * (1. - smoothstep(.003, .017, pixel));
        if (vFinish < 1.5) {
          float cloud = mineral(p * vec2(1.6, 6.));
          float pores = mineral(p * vec2(9., 51.) + cloud) * (1. - smoothstep(.01,.09,pixel));
          outgoingLight *= 1. + .082 * cloud + .107 * pores + .17 * grain;
        } else if (vFinish < 2.5) {
          float grainX = p.x + .012 * mineral(p * vec2(4.,.92));
          float bands = mineral(vec2(grainX * 32., p.y * .7));
          float fine = mineral(vec2(grainX * 180., p.y * 2.));
          outgoingLight *= 1. + .32 * bands + .43 * fine * (1. - smoothstep(.003,.04,pixel)) + .17 * grain;
        } else if (vFinish > 3.5) {
          // Horizontal strokes in lacquer. Tighter as the shore recedes.
          // Integrate the finest glints away before they can shimmer.
          vec2 lake = vLocal.xy;
          float depth = clamp((lake.y - 1.) / 1.295, 0., 1.);
          float row = lake.y * (23. + 31. * depth);
          float swell = mineral(vec2(lake.x * 3., row * .43));
          float chop = mineral(vec2(lake.x * 9., row * 1.25 + swell));
          float brush = mineral(vec2(lake.x * 24., row * 3.8 + 2. * chop));
          float near = 1. - smoothstep(.001, .008, pixel);
          float sheen = smoothstep(.11, .42, swell * .6 + chop + .28 * brush * near);
          float reflection = exp(-abs(lake.x + .14 * swell) * (2.8 + 5. * depth));
          outgoingLight *= 1. + swell * .72 + .58 * chop + .34 * near * brush;
          outgoingLight += mix(vec3(.022,.06,.065),vec3(1.,.68,.22),reflection) * sheen;
          outgoingLight += vec3(.95,.61,.25) * reflection * near * smoothstep(.27,.47,brush + .46 * chop);
        } else {
          vec3 ray = normalize(vEye);
          float gloss = pow(max(0., dot(ray, normalize(vec3(.32,.25,1.)))), 18.);
          outgoingLight *= .67 + .78 * gloss + .16 * grain;
        }
      }
      #include <opaque_fragment>
    `);
  },
};
