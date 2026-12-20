import type {BufferGeometry} from 'three';

// Centres of the UV bounds of fabric panels in the 320px body atlases.
// Mirrored sleeves share one mark. A panel is a connected set of triangles,
// so cuffs, collars and hems end at a seam even when the arm bends. Do not
// infer clothing from bone weights; exposed skin moves with the same bones.
type Panel = readonly [x: number, y: number];
const pullover: Panel[] = [[160,144],[46,201]];
const panels: Record<string, Panel[]> = {
  Female_Adult_01: [[160,129],[159,276],[79,110],[79,148],[5,127],[148,271],[160,249],[136,171]],
  Female_Adult_04: [[130,131],[160,299],[32,126],[115,283],[64,125],[102,209]],
  Female_Adult_05: [[160,134],[65,125],[106,52],[159,11],[104,198]],
  Female_Adult_06: [[160,245],[160,72],[65,159]],
  Female_Adult_07: [[160,138],[68,124],[107,48],[106,42],[159,8],[103,198]],
  Female_Adult_08: [[160,123],[113,125],[160,2],[160,242]],
  Female_Adult_11: [[160,162]],
  Female_Adult_13: [[160,136],[109,47],[107,203]],
  Female_Adult_14: [[160,133],[63,124],[143,272],[152,282],[108,48],[105,237],
    [141,229],[104,51],[111,51],[160,36],[126,229],[158,10],[105,195],[105,173],
    [123,285],[130,254],[160,14],[123,254],[111,270],[121,280]],
  Female_Adult_17: [[160,87],[160,205],[160,270]],
  Male_Adult_02: pullover,
  Male_Adult_03: [[160,145],[46,202],[4,215],[116,146]],
  Male_Adult_04: [[45,199],[160,296],[133,199],[160,63],[120,160],[160,4],[103,89],[110,90],[107,29]],
  Male_Adult_05: [[160,63],[124,182],[111,75],[104,139],[121,247]],
  Male_Adult_07: [[46,203],[160,74],[125,193],[105,113],[122,38],[119,116],[97,163],[110,42]],
  Male_Adult_08: [[160,141],[158,274],[45,182],[46,226],[108,71]],
  Male_Adult_12: [[159,151],[46,202],[160,304],[5,215]],
  Male_Adult_13: [[160,143],[46,204],[159,286]],
  Male_Adult_14: [[160,167],[46,204],[98,164],[94,223]],
  Male_Adult_16: [[160,148],[46,161]],
  Male_Adult_18: pullover,
};

const masks = new Map<string, Uint8Array>();

// Each packed body has one immutable index/UV layout, shared by all its
// appearances. Compute its one-byte attribute once, with no extra texture.
export function museumGarmentMask(model: string, geometry: BufferGeometry) {
  const fabric = panels[model];
  const {index, attributes: {uv}} = geometry;
  if (!fabric || !index) return;
  const cached = masks.get(model);
  if (cached?.length === uv.count) return cached;

  const parent = Uint32Array.from({length: uv.count}, (_, i) => i);
  function find(i: number) {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  }
  for (let i = 0; i < index.count; i += 3) {
    const a = find(index.getX(i));
    parent[find(index.getX(i+1))] = a;
    parent[find(index.getX(i+2))] = a;
  }
  const islands = new Map<number, {left:number; right:number; top:number; bottom:number}>();
  for (let i = 0; i < uv.count; i++) {
    const root = find(i), u = uv.getX(i), v = uv.getY(i);
    const bounds = islands.get(root);
    if (!bounds) islands.set(root, {left:u, right:u, top:v, bottom:v});
    else {
      bounds.left = Math.min(bounds.left, u);
      bounds.right = Math.max(bounds.right, u);
      bounds.top = Math.min(bounds.top, v);
      bounds.bottom = Math.max(bounds.bottom, v);
    }
  }
  const selected = new Set<number>();
  for (const [root,b] of islands) {
    const mid = (b.left + b.right) / 2;
    const u = 320 * Math.min(mid, 1-mid), v = 160 * (b.top + b.bottom);
    if (fabric.some(([x,y]) => Math.abs(u-x) < 2 && Math.abs(v-y) < 2)) selected.add(root);
  }
  const result = new Uint8Array(uv.count);
  for (let i = 0; i < uv.count; i++) if (selected.has(find(i))) result[i] = 255;
  masks.set(model, result);
  return result;
}
