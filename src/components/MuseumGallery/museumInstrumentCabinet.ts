import {DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial} from 'three';
import {AtriumSurface, atriumFinish, BRASS, tint, type Point, type Tint} from './museumAtriumSurface';

const tau = Math.PI*2;
const gold = 0xd5a359;

// Turned brass and timber share the building's vertex-lit finish. One draw
// per rigid assembly. Profiles run along Y by default and are given in metres.
export class Cabinet extends AtriumSurface {
  turning(x: number, y: number, z: number, profile: [number, number][], color: number,
    axis: 'x'|'y'|'z' = 'y', finish = BRASS, steps = 24) {
    this.grid(steps,profile.length-1,finish,(u,v) => {
      const k = Math.round(v*(profile.length-1));
      const [h,r] = profile[k];
      const dx = r*Math.sin(u*tau), dz = r*Math.cos(u*tau);
      const light = .44 + .34*Math.cos(tau*u+.48) + .19*Math.cos(tau*u*3);
      const flash = finish === BRASS ? .82*Math.max(0,Math.cos(4*tau*u+1.4))**6 : 0;
      const shade = tint(color, .19 + light + flash);
      return [axis === 'x' ? [x+h,y+dx,z+dz] : axis === 'y' ? [x+dx,y+h,z+dz] : [x+dx,y+dz,z+h], shade];
    });
  }

  // Slice a concentric inlay from a circular or elliptic arc.
  arc(x: number, y: number, z: number, r: number, width: number, color: Tint,
    start = 0, sweep = tau, aspect = 1, finish = BRASS, steps = 48) {
    this.grid(steps,1,finish,(u,v) => {
      const a = start+sweep*u, d = r + width*(v-.5);
      return [[x+d*Math.cos(a),y+aspect*d*Math.sin(a),z],tint(color,.9+.17*Math.sin(a))];
    });
  }

  // A stylised chased rosette with alternating light and dark facets.
  rosette(x: number, y: number, z: number, r: number, color: number, rays = 8) {
    this.grid(4*rays,1,BRASS,(u,v) => {
      const a = tau*u, i = Math.round(u*4*rays);
      const d = !v ? 0 : i%4===0 ? r : i%2 ? .26*r : .52*r;
      return [[x + d*Math.cos(a), y + d*Math.sin(a), z + .003*(1-v)],tint(color,i%2 ? .52 : 1.37)];
    });
  }

  pin(x: number, y: number, z: number, r: number) {
    this.turning(x,y,z,[[0,r],[r*.3,r],[r*.58,r*.72],[r*.66,0]],gold,'z',BRASS,12);
  }
}

// Translucent contact shadows use the same unlit RGBA pass as wall reliefs.
// Vertices are stationary local coordinates, including on travelling objects.
export class Contact {
  private surface = new AtriumSurface();
  private rgba: number[] = [];
  grid(w: number, h: number, sample: (u: number,v: number) => [Point, number]) {
    this.surface.grid(w,h,0,(u,v) => {
      const [point, a] = sample(u,v);
      this.rgba.push(.003,.0015,.001,a);
      return [point,0];
    });
  }
  oval(x: number, y: number, z: number, rx: number, rz: number, opacity: number) {
    this.grid(32,7,(u,v) => [[x+rx*v*Math.cos(u*tau),y,z+rz*v*Math.sin(u*tau)],
      opacity*(1-v*v)**2]);
  }
  geometry() {
    const g = this.surface.geometry();
    g.setAttribute('color',new Float32BufferAttribute(this.rgba,4));
    return g;
  }
}

export function mechanism() {
  const group = new Group();
  const material = new MeshBasicMaterial({vertexColors:true, toneMapped:false, side:DoubleSide});
  Object.assign(material,atriumFinish);
  let shade: MeshBasicMaterial | undefined;
  function part(name: string, s: AtriumSurface | Contact, x = 0, y = 0, z = 0) {
    if (s instanceof Contact) shade ??= new MeshBasicMaterial({
      vertexColors:true, transparent:true, depthWrite:false, toneMapped:false, side:DoubleSide,
    });
    const mesh = new Mesh(s.geometry(),s instanceof Contact ? shade! : material);
    if (s instanceof Contact) mesh.raycast = () => {};
    mesh.name = name;
    mesh.position.set(x,y,z);
    group.add(mesh);
    return mesh;
  }
  function dispose() {
    for (const child of group.children) (child as Mesh).geometry.dispose();
    material.dispose();
    shade?.dispose();
  }
  return {group,part,dispose};
}
