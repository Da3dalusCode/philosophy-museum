import {
  BoxGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute, FrontSide, Group, Mesh, MeshBasicMaterial,
  PlaneGeometry, ShaderMaterial, Uint8BufferAttribute,
  SkinnedMesh, SRGBColorSpace, Vector3, type MeshStandardMaterial, type Texture,
} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {distantPersonSize} from '../../data/museum/museumPeopleBudget';
import {takeMuseumOpeningPerson} from './museumOpeningPeople';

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
  uniform sampler2D fabric;
  uniform float coverage;
  uniform vec3 dye;
  varying float coat;
  uniform bool lobby;
  varying vec3 N, P;
  varying vec2 st;
  void main() {
    vec4 base = texture2D(fabric, st);
    if (base.a < .32) discard;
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
    color *= .64+.36*smoothstep(.01,.33,P.y);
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
        vec2 d = (p - foot.xz) * vec2(8.,5.5);
        return .53 * exp(-dot(d,d)) * (1.-smoothstep(.1,.22,foot.y));
      }
      void main() {
        vec2 q = p - (left.xz+right.xz)*.5;
        float shadow = .29 * exp(-4.7 * dot(q,q)) + sole(left) + sole(right);
        gl_FragColor = vec4(.026,.018,.012,fade*shadow);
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

function smallMap(texture: Texture, name: string) {
  const canvas = document.createElement('canvas');
  const size = name.endsWith('_head') ? distantPersonSize.face : name.endsWith('_body') ? distantPersonSize.body : distantPersonSize.hair;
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

// Give repeat appearances different outerwear without duplicating a texture.
// Use the existing skin weights, so the dye follows even a rolling shoulder
// and never changes the face, hair or fingers.
function markCoat(mesh: SkinnedMesh) {
  const covered = mesh.skeleton.bones.map(bone => /Spine|Clavicle|UpperArm|Forearm/.test(bone.name));
  const {skinIndex, skinWeight} = mesh.geometry.attributes;
  const mask = new Uint8Array(skinIndex.count);
  for (let i = 0; i < mask.length; i++) {
    let weight = 0;
    for (let k = 0; k < 4; k++) {
      if (covered[skinIndex.getComponent(i,k)]) weight += skinWeight.getComponent(i,k);
    }
    mask[i] = Math.min(255, Math.round(weight * 255));
  }
  mesh.geometry.setAttribute('coatWeight', new Uint8BufferAttribute(mask, 1, true));
}

export async function loadMuseumPerson(model: string, lobby: boolean, role: string, coat?: string) {
  const {scene} = await load('models/' + model);
  const root = new PersonRoot(), contact = floorContact();
  const expression = new Vector3(), coverage = {value: 1};
  const dye = {value: new Color(coat ?? '#ffffff').multiplyScalar(5)};
  const surfaces: {mesh: SkinnedMesh; material: ShaderMaterial; full: Texture; small: Texture}[] = [];
  scene.traverse(mesh => {
    if (!(mesh instanceof SkinnedMesh)) return;
    const source = mesh.material as MeshStandardMaterial;
    const full = source.map!;
    const small = smallMap(full, source.name);
    if (coat && source.name.endsWith('_body')) markCoat(mesh);
    const material = new ShaderMaterial({
      uniforms: {fabric: {value: small}, coverage, lobby: {value: lobby}, expression: {value: expression}, dye},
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
    surfaces.push({mesh, material, full, small});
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
  const feet = ['L', 'R'].map((side, i) => ({
    heel: bone(side + '_Foot'), toe: bone(side + '_Toe0'),
    anchor: contact.material.uniforms[i ? 'right' : 'left'].value as Vector3,
  }));
  const tmp = new Vector3();
  return {
    root, scene, head, expression,
    detail(enabled: boolean) {
      for (const {material, small, full} of surfaces) {
        const texture = material.uniforms.fabric;
        if (texture.value === (enabled ? full : small)) continue;
        if (!enabled) full.dispose();
        texture.value = enabled ? full : small;
      }
    },
    ground(fade: number) {
      contact.material.uniforms.fade.value = coverage.value = fade;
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
      root.removeFromParent();
      for (const {mesh, material, small, full} of surfaces) {
        mesh.geometry.dispose();
        mesh.skeleton.dispose();
        material.dispose();
        small.dispose();
        full.dispose();
        (full.image as ImageBitmap).close?.();
      }
      contact.geometry.dispose();
      contact.material.dispose();
      palms?.geometry.dispose();
      palms?.material.dispose();
      book?.geometry.dispose();
      book?.material.dispose();
    },
  };
}

export type MuseumPersonModel = Awaited<ReturnType<typeof loadMuseumPerson>>;
