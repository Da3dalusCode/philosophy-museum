import {BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Matrix4, Mesh, MeshBasicMaterial, Vector3} from 'three';

// Gesture target in the motion skeleton's local Spine2 coordinates.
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

  // Fit the pin to the jacket in bind pose before attaching it to the spine.
  const across = new Vector3(1,0,-.28).normalize(), up = new Vector3(0,1,-1.04);
  const normal = new Vector3().crossVectors(across,up).normalize();
  up.crossVectors(normal,across);
  const basis = new Matrix4().makeBasis(across,up,normal);
  const pin = new Vector3(91,1445,136);
  const p = new Vector3();
  for (let i=0; i<vertices.length; i+=3)
    p.fromArray(vertices,i).multiplyScalar(.61).applyMatrix4(basis).add(pin).toArray(vertices,i);

  const shape = new BufferGeometry();
  shape.setAttribute('position',new Float32BufferAttribute(vertices,3));
  shape.setAttribute('color',new Float32BufferAttribute(colors,3));
  shape.scale(.001,.001,.001);
  const badge = new Mesh(shape,new MeshBasicMaterial({vertexColors:true, toneMapped:false,side:DoubleSide}));
  badge.name = 'Tour guide · enamel badge';
  return badge;
}
