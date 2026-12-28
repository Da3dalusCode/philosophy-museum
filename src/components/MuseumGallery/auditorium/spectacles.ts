import {
  CatmullRomCurve3, Float32BufferAttribute, Mesh, ShaderMaterial, SphereGeometry,
  TubeGeometry, Vector3, type BufferGeometry, type Group, type Object3D,
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {HouseLighting} from './houseLighting';

// Dimensions in millimetres, relative to the midpoint between the pupils.
// The rims wrap back at the temples and tip forward to clear the cheekbones.
function frames(square:boolean, spacing:number) {
  const parts:BufferGeometry[]=[];
  function add(part:BufferGeometry, metal=false) {
    const finish=new Float32Array(part.attributes.position.count);
    if (metal) finish.fill(1);
    part.setAttribute('metal',new Float32BufferAttribute(finish,1));
    parts.push(part);
  }
  function sweep(points:Vector3[], radius:number, segments:number, closed=false) {
    add(new TubeGeometry(new CatmullRomCurve3(points,closed),segments,radius,7,closed));
  }
  const front=(x:number,y:number)=>39.8-.003*x*x-(square?.15:.18)*y;
  const centre=spacing/2+1.5;
  // Frankl's wider, flatter brow and Sartre's rounder dark rims. Leave the
  // openings clear so the gaze and eyelids read from across the auditorium.
  const rim=square ? [
    [-24,8],[-21,16],[-3,18],[17,18],[27,15],[27,4],[23,-14],[16,-19],
    [0,-21],[-16,-19],[-21,-12],
  ] : [
    [-24,6],[-19,15],[-9,20],[6,20],[19,15],[25,5],[23,-8],[16,-18],
    [3,-23],[-10,-21],[-20,-13],
  ];
  for (const side of [-1,1]) {
    const p=(x:number,y:number,z=front(x,y))=>new Vector3(side*x,y,z);
    sweep(rim.map(([x,y])=>p(centre+x,y)),square?1.86:2.35,42,true);
    const hinge=square?13:10;
    const outer=square?60:57;
    // A short return at the end of each temple tucks behind the ear.
    sweep([p(outer,hinge),p(65,hinge),p(68,hinge-1,22),p(69,8,-9),
      p(73,7,-37),p(79,6,-65),p(82,3,-84),p(77,-17,-104)],square?1.95:2.25,22);
    const pin=p(63,hinge);
    add(new SphereGeometry(1.35,8,5).translate(pin.x,pin.y,pin.z+1.55),true);
  }
  // Rest the bridge on each sculpted nose without moving the eye joints.
  const bridge=centre-24;
  sweep([new Vector3(-bridge,6,front(bridge,6)),new Vector3(-6,8,35.2),
    new Vector3(0,square?10:9,square?33.2:31.3),new Vector3(6,8,35.2),
    new Vector3(bridge,6,front(bridge,6))],square?1.7:2.3,14);
  const geometry=mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return geometry;
}

export function fitSpectacles(scene:Group, head:Object3D, role:string, lights?:HouseLighting):()=>void {
  if (role!=='frankl' && role!=='sartre') return ()=>{};
  const left=scene.getObjectByName('Bip01_LEye'),right=scene.getObjectByName('Bip01_REye');
  if (left?.parent!==head || right?.parent!==head) return ()=>{};
  const square=role==='frankl';
  const geometry=frames(square,left.position.distanceTo(right.position)*1000);
  const material=new ShaderMaterial({
    uniforms:{focus:lights?.focus??{value:new Vector3(.57,.57,.57)},side:{value:square?-1:1}},
    vertexShader:`
      attribute float metal;
      varying float pin;
      varying vec3 N,V;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        N=normalize(mat3(modelMatrix)*normal);
        V=cameraPosition-world.xyz;
        pin=metal;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      varying float pin;
      varying vec3 N,V;
      uniform float side;
      uniform vec3 focus;
      void main(){
        vec3 n=normalize(N), eye=normalize(V);
        vec3 key=normalize(vec3(.81,.76,side*.77));
        float gain=.66+.34*(side<0.?focus.x:focus.y);
        float glint=pow(max(0.,dot(n,normalize(eye+key))),36.);
        vec3 finish=mix(vec3(.008,.007,.009),vec3(.54,.37,.18),pin);
        vec3 color=finish*(.6+.6*max(0.,dot(n,key)))+vec3(1.,.89,.74)*glint*(.15+.5*pin);
        gl_FragColor=vec4(color*gain,1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new Mesh(geometry,material);
  mesh.name=role+' spectacles';
  mesh.position.copy(left.position).lerp(right.position,.5);
  // Head-local X is up, Y points forward and Z runs between the eyes.
  mesh.quaternion.set(-.5,-.5,-.5,.5);
  mesh.scale.setScalar(.001);
  head.add(mesh);
  return ()=>{
    mesh.removeFromParent();
    geometry.dispose();
    material.dispose();
  };
}
