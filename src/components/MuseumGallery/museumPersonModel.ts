import {
  BoxGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute, FrontSide, Group, Mesh, MeshBasicMaterial,
  PlaneGeometry, ShaderMaterial, Uint8BufferAttribute,
  SkinnedMesh, SRGBColorSpace, Vector3, type MeshStandardMaterial, type Texture,
} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {museumPersonMapSize, type MuseumPersonDetail} from '../../data/museum/museumPeopleBudget';
import {fitDocentPortrait, portraitLight} from './museumDocentPortrait';
import {makeDocentBadge} from './museumDocentBadge';
import {takeGuide, takeMuseumOpeningPerson} from './museumOpeningPeople';
import {museumGarmentMask} from './museumGarments';

const urls = import.meta.glob<string>('../../assets/museum/people/*/*.glb', {
  query: '?url', import: 'default', eager: true,
});
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function load(path: string) {
  const url = urls['../../assets/museum/people/' + path + '.glb'];
  const bytes = takeMuseumOpeningPerson(url);
  return bytes ? bytes.then(data => loader.parseAsync(data, '')) : loader.loadAsync(url);
}

export function loadMuseumMotion(take: string) {
  return load('motion/' + take).then(gltf => gltf.animations);
}

// Keep the character light local to the figure. The warm ceiling bounce and
// skylight do not add shadow passes or change any of the gallery materials.
const vertexShader = `
  #include <common>
  #include <skinning_pars_vertex>
  attribute vec3 _blink, _smile, _jaw;
  attribute float coatWeight;
  varying float coat;
  uniform vec3 expression;
  varying vec3 N, P;
  varying vec2 st;
  void main() {
    #include <skinbase_vertex>
    vec3 objectNormal = normal;
    #include <skinnormal_vertex>
    vec3 transformed = position + _blink * expression.x + _smile * expression.y + _jaw * expression.z;
    #include <skinning_vertex>
    P = (modelMatrix * vec4(transformed, 1.)).xyz;
    N = normalize(mat3(modelMatrix) * objectNormal);
    st = uv;
    coat = coatWeight;
    gl_Position = projectionMatrix * viewMatrix * vec4(P,1.);
  }`;
const fragmentShader = `
  ${portraitLight}
  uniform sampler2D fabric;
  uniform float coverage;
  uniform float alphaCut;
  uniform vec3 dye;
  varying float coat;
  uniform bool lobby;
  uniform bool balanceHeadMap;
  varying vec3 N, P;
  varying vec2 st;
  void main() {
    vec4 base = texture2D(fabric, st);
    if (base.a < alphaCut) discard;
    if (balanceHeadMap) {
      // m023 has bright patches and side shadows baked into its 288px
      // atlas. Reduce both toward the skin midtone before room lighting.
      // Keep the hair, eyes, nostrils and lips from the original map.
      float x = abs(288.*st.x-144.), y = 288.*st.y;
      float face = smoothstep(.006,.022,base.r) * (1.-smoothstep(48.,61.,x)) * (1.-smoothstep(116.,143.,y));
      float eyes = softSpot(vec2(x-17.,y-77.),vec2(15.,9.));
      float nose = softSpot(vec2(x-6.,y-101.),vec2(8.,4.));
      float lips = softSpot(vec2(x,y-117.),vec2(16.,8.));
      float features = smoothstep(.1,.7,max(eyes,max(nose,lips)));
      base.rgb = mix(base.rgb,vec3(.10,.034,.019),.8*face*(1.-features));
    }
    float value = dot(base.rgb,vec3(.25,.65,.10));
    base.rgb = mix(base.rgb, value * dye, .70 * coat);
    if (coverage < .999 && fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))) > coverage) discard;
    vec3 n = normalize(N) * (gl_FrontFacing ? 1. : -1.);
    vec3 eye = normalize(cameraPosition - P);
    vec3 light = lobby ? normalize(vec3(109.,11.,-80.) - P) : normalize(vec3(-.36,1.,.44));
    float sky = clamp(dot(n,light)*.68+.32,0.,1.);
    vec3 diffuse = vec3(.49,.45,.41) + vec3(.81,.79,.74)*sky + .13*n.y;
    float edge = pow(1.-clamp(dot(n,eye),0.,1.),3.) * sky;
    float shine = pow(max(dot(n,normalize(eye+light)),0.),24.);
    vec3 color = base.rgb * diffuse + vec3(1.,.88,.75)*(.024*shine+.047*edge);
    if (portrait > .5) {
      // A little indirect light under the brows and along the cheeks.
      float fill = max(0., .71-sky) * max(0.,dot(n,eye));
      color = finishPortrait(color+base.rgb*fill*.23,st,edge,shine);
    }
    #ifdef IN_STALLS
      color *= vec3(.29,.214,.188);
    #elif defined(ON_STAGE)
      float rim = pow(1.-clamp(dot(n,eye),0.,1.),2.);
      color = color * vec3(1.53,1.44,1.37) + vec3(.14,.105,.062)*rim;
    #else
      color *= .64+.36*smoothstep(.01,.33,P.y);
    #endif
    gl_FragColor = vec4(color,1.);
    #include <colorspace_fragment>
  }`;

// A soft standing shadow with two smaller contacts that follow each sole.
// Drawing all three in one pass avoids coplanar layers and shadow map updates.
function floorContact() {
  const left = new Vector3(), right = new Vector3();
  const mesh = new Mesh(new PlaneGeometry(2.4, 2.4), new ShaderMaterial({
    uniforms: {left: {value: left}, right: {value: right}, fade: {value: 1}},
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec2 p;
      void main() {
        p = position.xy * vec2(1.,-1.);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 p;
      uniform vec3 left, right;
      uniform float fade;
      float sole(vec3 foot) {
        vec2 d = (p - foot.xz) * vec2(8.4,5.);
        return .58 * exp(-dot(d,d)) * (1.-smoothstep(.085,.23,foot.y));
      }
      void main() {
        vec2 q = p - (left.xz+right.xz)*.5;
        // The galleries have very dark stone. Convert from linear RGB
        // only once so the contact remains darker than its surroundings.
        float shadow = .25 * exp(-5.1 * dot(q,q)) + sole(left) + sole(right);
        gl_FragColor = vec4(.0012,.0011,.001,fade*min(.7,shadow));
        #include <colorspace_fragment>
      }`,
  }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = .009;
  return mesh;
}

// The fitted desk take keeps both palms on the inside edge of the stone.
// Limit their penumbra to the counter and leave the desk material untouched.
function deskContact() {
  const mesh = new Mesh(new PlaneGeometry(.86, .38), new ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec2 p;
      void main() {
        p = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 p;
      void main() {
        vec2 d = (vec2(abs(p.x),p.y) - vec2(.155,.078)) * vec2(15.,10.);
        float contact = exp(-dot(d,d));
        gl_FragColor = vec4(.045,.029,.011,.42*contact+.16*exp(-dot(d,d)*.21));
        #include <colorspace_fragment>
      }`,
  }));
  mesh.rotation.x = -Math.PI/2;
  mesh.position.set(0,1.1606,.605);
  return mesh;
}

// A clothbound volume fitted to the thumbs and fingers in sit_table_idle.
// Bake the covers, gilt rules and printed pages into a single draw, no map.
function openBook() {
  const pieces: BoxGeometry[] = [];
  function block(x: number, y: number, z: number, width: number, height: number, depth: number, color: string) {
    const box = new BoxGeometry(width, height, depth).translate(x,y,z);
    const rgb = new Color(color);
    const colors: number[] = [];
    for (let i = 0; i < box.attributes.position.count; i++) colors.push(rgb.r, rgb.g, rgb.b);
    box.setAttribute('color', new Float32BufferAttribute(colors, 3));
    pieces.push(box);
  }
  block(0,-.009,0,.328,.004,.228,'#2e574e');
  block(0,-.011,0,.021,.005,.228,'#143e3d');
  for (const sign of [-1,1]) {
    const x = .082 * sign;
    block(x,0,0,.157,.014,.221,'#f0deb6');
    for (const z of [-.094,.094]) block(x,-.0113,z,.131,.001,.003,'#ddbd77');
    block(x,.0074,.079,.068,.001,.007,'#97623a');
    for (let row = 0; row < 16; row++) {
      const width = row % 5 === 4 ? .075 : .107;
      block(x - (.107 - width) * .5,.0074,.061 - .0092 * row,width,.001,.0023,'#816f5b');
    }
  }
  const book = new Mesh(mergeGeometries(pieces), new MeshBasicMaterial({vertexColors: true}));
  book.position.set(0,.824,.382);
  book.rotation.x = -.64;
  return book;
}

function smallMap(texture: Texture, size: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(texture.image as CanvasImageSource, 0, 0, size, size);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.flipY = false;
  return map;
}

// Three traverses hidden skeletons on every scene update. An actor outside
// the view samples only its route until the next visible pose is applied.
class PersonRoot extends Group {
  override updateMatrixWorld(force?: boolean) {
    if (this.visible) super.updateMatrixWorld(force);
  }
}

function markCoat(mesh: SkinnedMesh, model: string, docent: boolean) {
  if (!docent) {
    const panel = museumGarmentMask(model, mesh.geometry);
    if (panel) mesh.geometry.setAttribute('coatWeight', new Uint8BufferAttribute(panel, 1, true));
    return;
  }
  const covered = mesh.skeleton.bones.map(bone => /Spine|Clavicle|UpperArm|Forearm/.test(bone.name));
  const {skinIndex, skinWeight, uv} = mesh.geometry.attributes;
  const mask = new Uint8Array(skinIndex.count);
  for (let i = 0; i < mask.length; i++) {
    // Keep the guide's double-breasted coat one color below the waist.
    // This part of her garment shares pelvis weights with the trousers
    // but has a separate island in the packed body material.
    const u = uv.getX(i), v = uv.getY(i);
    // The blouse has two separate islands, the V between the lapels
    // and the rolled collar. Keep both the original ivory.
    if ((v > .475 && v < .625 && Math.abs(u-.5) < .043-.21*(v-.48)) ||
        (v > .797 && v < .844 && Math.abs(u-.5) < .108)) continue;
    if ((u > .297 && u < .699 && v < .82) || (v > .265 && v < .512)) {
      mask[i] = 255;
      continue;
    }
    let weight = 0;
    for (let k = 0; k < 4; k++) {
      if (covered[skinIndex.getComponent(i,k)]) weight += skinWeight.getComponent(i,k);
    }
    mask[i] = Math.min(255, Math.round(weight * 255));
  }
  mesh.geometry.setAttribute('coatWeight', new Uint8BufferAttribute(mask, 1, true));
}

// The hair card above the guide's right eye samples the transparent seam
// at the parting. Bring the three points of that fold just inside the
// printed edge, in pixels of the existing 160 × 160 opacity atlas.
function fitFringe(mesh: SkinnedMesh) {
  const {uv} = mesh.geometry.attributes;
  for (let i=0;i<uv.count;i++) {
    const x = uv.getX(i)*160, y = uv.getY(i)*160;
    if (x>11 && x<24 && y>96 && y<102) uv.setY(i,(y-Math.min(2.9,.5+1.1*(y-96)))/160);
  }
}

type Wardrobe = {name:string; fit:(scene:Group,suit:Group)=>void};

export async function loadMuseumPerson(model: string, lobby: boolean, role: string, coat?: string, wardrobe?: Wardrobe) {
  const [{scene}, avatar, suit] = await Promise.all([
    load('models/' + model),
    role === 'docent' ? Promise.all([
      takeGuide().then(bytes => loader.parseAsync(bytes, '')),
      import('./guide/guide.js'),
    ]) : undefined,
    wardrobe ? load('models/' + wardrobe.name) : undefined,
  ]);
  if (wardrobe && suit) wardrobe.fit(scene, suit.scene);
  const root = new PersonRoot(), contact = floorContact();
  const expression = new Vector3(), coverage = {value: 1};
  const light = {value: lobby};
  const docent = role === 'docent';
  const dye = {value: new Color(coat ?? '#ffffff').multiplyScalar(docent ? 7.3 : 5)};
  const surfaces: {mesh: SkinnedMesh; material: ShaderMaterial; name: string; full: Texture; small: Texture;
    pair?: Texture; group?: Texture; speaker?: Texture; listener?: Texture}[] = [];
  scene.traverse(mesh => {
    if (!(mesh instanceof SkinnedMesh)) return;
    const source = mesh.material as MeshStandardMaterial;
    // Retain the recorded motion skeleton. Only the fitted model is drawn.
    if (avatar) {
      mesh.visible = false;
      return;
    }
    const full = source.map!;
    const small = smallMap(full, museumPersonMapSize('far',docent,source.name));
    if (coat && source.name.endsWith('_body')) markCoat(mesh,wardrobe?.name ?? model,docent);
    if (docent && source.name.endsWith('_opacity')) fitFringe(mesh);
    // Give the speaker a clear eye line. Keep the original frames in
    // the packed model, with no draw or texture upload for that layer.
    const portrait = {value: !docent ? 0 : source.name === 'f015_head' ? 1 : source.name === 'f015_opacity' ? 2 : 0};
    if (docent) {
      fitDocentPortrait(mesh, source.name);
      if (source.name === 'f015_glasses') mesh.visible = false;
    }
    const alphaCut = {value: .32};
    const balanceHeadMap = {value: model === 'Male_Adult_18' && source.name === 'm023_head'};
    const material = new ShaderMaterial({
      defines: role === 'performer' ? {ON_STAGE:1} : role === 'spectator' ? {IN_STALLS:1} : {},
      uniforms: {fabric: {value: small}, coverage, alphaCut, portrait, lobby: light, expression: {value: expression}, dye, balanceHeadMap},
      vertexShader, fragmentShader, side: source.transparent ? DoubleSide : FrontSide,
    });
    // Only face and lash geometry has expression attributes.
    Object.assign(material.defaultAttributeValues, {_blink: [0,0,0], _smile: [0,0,0], _jaw: [0,0,0], coatWeight: [0]});
    mesh.frustumCulled = false;
    // We cull the whole person. Three only needs the center for draw sorting,
    // so avoid CPU skinning every vertex for bounds on first appearance.
    if (mesh.geometry.boundingSphere) mesh.boundingSphere = mesh.geometry.boundingSphere.clone();
    mesh.material = material;
    source.dispose();
    surfaces.push({mesh, material, name: source.name, full, small});
  });
  root.add(scene, contact);
  const palms = role === 'reception' || role === 'clerk' ? deskContact() : undefined;
  if (palms) root.add(palms);
  const book = role === 'reader' ? openBook() : undefined;
  if (book) {
    root.add(book);
    contact.position.y = .013; // above the lounge rug
  }
  const bone = (name: string) => scene.getObjectByName('Bip01_' + name)!;
  const head = bone('Head');
  const badge = avatar ? makeDocentBadge() : undefined;
  if (avatar && badge) {
    const jacket = avatar[0].scene;
    jacket.add(badge);
    jacket.getObjectByName('Spine2')!.attach(badge);
  }
  const guide = avatar?.[1].fitGuide(scene, avatar[0].scene, expression, coverage);
  const feet = ['L', 'R'].map((side, i) => ({
    heel: bone(side + '_Foot'), toe: bone(side + '_Toe0'),
    anchor: contact.material.uniforms[i ? 'right' : 'left'].value as Vector3,
  }));
  const tmp = new Vector3();
  return {
    root, scene, head, expression, light, guide,
    detail(level: MuseumPersonDetail) {
      for (const surface of surfaces) {
        const {material, small, full, name} = surface;
        const texture = material.uniforms.fabric;
        const next = level === 'near' ? full : level === 'far' ? small
          : surface[level] ??= smallMap(full, museumPersonMapSize(level,docent,name));
        if (texture.value === next) continue;
        if (texture.value !== small) texture.value.dispose();
        texture.value = next;
      }
    },
    ground(fade: number) {
      contact.material.uniforms.fade.value = coverage.value = fade;
      if (badge) badge.visible = fade > .4;
      for (const {heel, toe, anchor} of feet) {
        heel.getWorldPosition(anchor);
        anchor.lerp(toe.getWorldPosition(tmp), .6);
        root.worldToLocal(anchor);
      }
    },
    rest() {
      for (const {mesh, small} of surfaces) {
        mesh.skeleton.dispose();
        small.dispose();
        small.needsUpdate = true;
      }
    },
    dispose() {
      guide?.dispose();
      root.removeFromParent();
      for (const {mesh, material, small, full, pair, group, speaker, listener} of surfaces) {
        mesh.geometry.dispose();
        mesh.skeleton.dispose();
        material.dispose();
        small.dispose();
        pair?.dispose();
        group?.dispose();
        speaker?.dispose();
        listener?.dispose();
        full.dispose();
        (full.image as ImageBitmap).close?.();
      }
      contact.geometry.dispose();
      contact.material.dispose();
      palms?.geometry.dispose();
      palms?.material.dispose();
      book?.geometry.dispose();
      book?.material.dispose();
      badge?.geometry.dispose();
      badge?.material.dispose();
    },
  };
}

export type MuseumPersonModel = Awaited<ReturnType<typeof loadMuseumPerson>>;
