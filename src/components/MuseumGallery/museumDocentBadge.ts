import {BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Matrix4, Mesh, MeshBasicMaterial, Vector3} from 'three';

// Measured on the left lapel of Business_Female_02, relative to Spine2.
// Its X axis points up the jacket, Y out, Z towards her left shoulder.
export const badgeCentre = [.068, .088, .068] as const;

/** A single small draw, with no text texture. Dimensions below in mm. */
export function makeDocentBadge() {
  const vertices: number[] = [], colors: number[] = [];
  const rim = new Color('#c28c42'), gold = new Color('#f9d791'), ink = new Color('#0d393e');
  function strip(x: number, y: number, u: number, v: number, width: number, depth: number, color: Color) {
    const r = width / (2 * Math.hypot(u-x, v-y));
    const dx = (v-y)*r, dy = (x-u)*r;
    const a = [x+dx,y+dy,depth], b = [u+dx,v+dy,depth], c = [u-dx,v-dy,depth], d = [x-dx,y-dy,depth];
    vertices.push(...a,...b,...c,...a,...c,...d);
    for (let i=0; i<6; i++) colors.push(color.r,color.g,color.b);
  }
  strip(-42,-.7,42,-.7,34,0,rim);
  strip(-41,0,41,0,32,.45,gold);
  strip(-39,0,39,0,28,.8,ink);
  function stroke(x: number, y: number, u: number, v: number, width = 2) {
    strip(x,y,u,v,width,1.5,gold);
  }
  // The Museum's pediment, then GUIDE in five engraved capitals.
  stroke(-37,4,-28,10);
  stroke(-28,10,-19,4);
  for (const y of [-9,3]) stroke(-37,y,-19,y);
  for (const x of [-34,-28,-22]) stroke(x,-9,x,3,2.5);
  const letters = [
    [[-6,7],[-13,7],[-15,5],[-15,-5],[-13,-7],[-7,-7],[-7,0],[-11,0]],
    [[-3,8],[-3,-5],[-1,-7],[3,-7],[5,-5],[5,8]],
    [[10,8],[10,-8]],
    [[15,-8],[15,7],[20,7],[23,4],[23,-4],[20,-7],[15,-7]],
    [[36,7],[28,7],[28,-7],[36,-7]],
    [[28,0],[35,0]],
  ];
  for (const path of letters) {
    for (let i=1; i<path.length; i++) stroke(path[i-1][0],path[i-1][1],path[i][0],path[i][1],2.2);
  }

  const across = new Vector3(0,-.275,1).normalize(), up = new Vector3(1,-.53,0).normalize();
  const normal = new Vector3().crossVectors(across,up).normalize();
  const basis = new Matrix4().makeBasis(across,up,normal);
  const pin = new Vector3(...badgeCentre).multiplyScalar(1000);
  const p = new Vector3();
  for (let i=0; i<vertices.length; i+=3) p.fromArray(vertices,i).applyMatrix4(basis).add(pin).toArray(vertices,i);

  // A folded silk square dyed with the same ink and ochre as the
  // enamel. Its collar, knot and two tapered ends follow the upper
  // spine. Baked folds keep both pieces in a single untextured draw.
  const silk = new Color('#b64334'), ivory = new Color('#ffe7ba');
  const {sin, cos, PI} = Math;
  type Fold = (u: number, v: number) => [number,number,number,number];
  function cloth(rows: number, columns: number, sample: Fold, knot = false) {
    for (let i=0; i<rows; i++) for (let j=0; j<columns; j++) {
      const band = Math.min(j,columns-1-j);
      const thread = knot ? (j === 2 ? gold : j === 3 ? ivory : silk) :
        band === 1 ? ink : band === 0 ? ivory : band === 2 ? gold :
        band === 4 && i%4 === 1 ? gold : band === 5 && i%4 === 3 ? ivory : silk;
      for (const [a,b] of [[0,0],[0,1],[1,0],[0,1],[1,1],[1,0]]) {
        const [x,y,z,shade] = sample((i+a)/rows,(j+b)/columns);
        vertices.push(x,y,z);
        colors.push(thread.r*shade,thread.g*shade,thread.b*shade);
      }
    }
  }
  cloth(32,14,(u,v) => {
    const angle = 2*PI*u;
    const twist = cos(angle+.57);
    const fold = sin(13*v+2*twist);
    const radius = 65 + 4*fold;
    return [150 + 46*v - 32*twist**4 - 13*twist, radius*cos(angle)-4, (radius+3)*sin(angle),
      .67+.28*cos(13*v+2*twist)+.16*twist];
  });
  for (const edge of [-1,1]) {
    cloth(12,16,(u,v) => {
      const angle = v*11+u*2+edge*.62;
      const length = (edge===1 ? 119 : 154) + edge*43*(v-.5) + 5*sin(PI*v);
      const y = 128-length*u;
      return [y, Math.min(131,71+(128-y)*.46)+3*edge+4*sin(angle),
        -36+(edge===1 ? 39 : -26)*u+(v-.5)*(31+27*u)+edge*6*sin(PI*u),
        .68+.39*cos(angle)-.24*(1-u)**3];
    });
  }
  // Twist the silk once around the knot. The narrow border follows the
  // diagonal of the fold, with a small pocket of shade below the wrap.
  cloth(20,14,(u,v) => {
    const h = 2*v-1, a = u*2*PI+.38*h;
    const r = (22+2*cos(4*a+2*h))*sin(PI*v)**.31;
    return [121+21*h + .31*r*sin(a), 79+.82*r*cos(a), -36+r*sin(a)-5*h,
      Math.max(.08,.47+.27*cos(a)+.13*h+.19*sin(4*a+2*h))];
  },true);
  const shape = new BufferGeometry();
  shape.setAttribute('position',new Float32BufferAttribute(vertices,3));
  shape.setAttribute('color',new Float32BufferAttribute(colors,3));
  shape.scale(.001,.001,.001);
  const badge = new Mesh(shape,new MeshBasicMaterial({vertexColors:true, toneMapped:false,side:DoubleSide}));
  badge.name = 'Tour guide · enamel badge and silk scarf';
  return badge;
}
