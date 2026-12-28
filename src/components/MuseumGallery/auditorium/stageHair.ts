import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Mesh,ShaderMaterial,type Object3D} from 'three';
import {portraitFor} from './portraits';

// One small head-bound mesh per role. Dimensions are millimetres in
// the shared head joint, whose axes are height, depth and lateral offset.
export function stageHair(head:Object3D,role:string){
  const {hair,width}=portraitFor(role);
  const base=new Color(hair);
  const points:number[]=[],tints:number[]=[],indices:number[]=[];
  function lock(h:number,d:number,s:number,up:number,out:number,across:number,lean=0,sweep=0,light=1){
    const start=points.length/3;
    for(let i=0;i<=8;i++){
      const theta=i*Math.PI/8;
      const y=Math.cos(theta),r=Math.sin(theta);
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5;
        const x=r*Math.cos(a),z=r*Math.sin(a);
        const taper=1+.15*y+.055*Math.sin(4*a+theta*2+start);
        points.push(.001*(h+y*up+lean*z),.001*(d+x*out*taper+sweep*z),.001*(s*width+z*across*taper));
        const glow=light*(.5+.19*y+.18*x+.085*Math.cos(17*j+start));
        tints.push(base.r*glow,base.g*glow,base.b*glow);
        if(i===8)continue;
        const p=start+i*10+j,q=start+i*10+(j+1)%10;
        indices.push(p,p+10,q,q,p+10,q+10);
      }
    }
  }

  for(const sign of [-1,1]){
    const side=(h:number,d:number,s:number,up:number,out:number,across:number,lean=0,sweep=0,light=1)=>
      lock(h,d,s*sign,up,out,across,lean*sign,sweep*sign,light);
    // The centre of the mouth stays visible for articulation.
    switch(role){
      case 'nietzsche':
        side(52,118,20,12,14,23,-6,-6);
        side(43,111,35,14,14,18,-12,-6,.84);
        side(35,103,44,14,10,9,-7,-5);
        break;
      case 'kierkegaard':
        side(98,46,70,49,17,10,-6,-8);
        side(189,27,52,31,51,25,-17,-14);
        break;
      case 'aristotle':
        for(let i=0;i<6;i++){
          const angle=i*.255;
          side(1+angle*16,110*Math.cos(angle)+6,67*Math.sin(angle),29-4*angle,19,23,-3,-3,.94+.12*Math.cos(i*4));
          side(182+6*Math.cos(i*3),64*Math.cos(angle)-6,72*Math.sin(angle),34,25,24,-3,-2);
        }
        side(53,115,18,9,9,22,-5,-9);
        side(50,54,67,49,22,13,-5,-6);
        side(38,78,57,28,18,15,-6,-9);
        break;
      case 'descartes':
        side(54,117,18,6,8,21,3,-9);
        side(55,105,33,3,6,12,4,-8);
        side(75,-35,82,107,60,23,-10,0,.9);
        side(44,-11,85,52,25,14,-4,-3);
        break;
      case 'elisabeth':
        side(149,14,60,38,53,20,-11,-10);
        side(119,-19,70,44,40,19,2,-6,.85);
        break;
      case 'seneca':
        side(122,-51,62,50,49,14);
        break;
      case 'aquinas':
        side(141,-25,74,45,82,17,2,-9);
        side(164,18,65,25,49,18,-6,-8);
        break;
      case 'hobbes':
        side(54,114,16,6,8,20,-6,-5);
        side(88,-48,70,90,63,17,-3,-5);
        side(77,-13,78,69,33,14,5,-3,.86);
        side(54,-23,80,43,40,14,-3,-8,.68);
        break;
      case 'rousseau':
        for(let i=0;i<3;i++)side(108+i*25,-12-i*3,78,30,64,16,-5,-5,1.1-.1*i);
        side(176,22,53,26,45,24,-16,-14);
        break;
      case 'kant':
        side(130,-16,80,47,64,13);
        side(112,0,81,20,53,13,-4,-2);
        break;
      case 'hume':
        for(let i=0;i<3;i++)side(103+i*28,-12,81-i*2,30,64,20,-5,-11,.84+.1*i);
        side(179,32,49,32,45,30,-12,-12);
        break;
      case 'mill':
        side(74,47,66,57,20,14,4,-14);
        side(27,71,53,29,21,17,7,-12);
        break;
      case 'frankl':
        side(167,15,54,35,59,21,-11,-18);
        break;
      case 'sartre':
        side(144,-14,71,39,55,15,-5,-13);
        break;
    }
  }
  if(role==='hobbes')lock(6,111,0,23,12,17);
  if(role==='hume')lock(193,27,0,31,54,69,-4,-4);
  if(role==='sartre')lock(182,23,3,27,55,70,-3,-5);
  if(role==='descartes')lock(3,115,0,20,10,13);
  if(role==='frankl')lock(190,23,0,29,55,62,6,-7);
  if(role==='kierkegaard')lock(204,50,7,32,36,59,15,-7);
  if(role==='aquinas')lock(145,-81,0,38,31,71);
  if(role==='hobbes')lock(87,-87,0,97,24,73);
  if(!points.length)return ()=>{};
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new Float32BufferAttribute(tints,3));
  geometry.setIndex(indices);
  // Short filaments run with the locks. Fade the grain with distance
  // so a one-pixel strand cannot sparkle from the back of the house.
  const material=new ShaderMaterial({
    side:DoubleSide,vertexColors:true,
    vertexShader:`
      varying vec3 vTint, local;
      void main(){
        vTint=color;
        local=position*1000.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 vTint, local;
      void main(){
        vec3 q=local.yzx+vec3(.31,.18,.07)*local.x;
        float t=q.x+.21*q.z+1.4*sin(q.y*.28+q.z*.06);
        float fibers=sin(2.04*t)+sin(1.03*t+q.x*.22)+sin(.51*q.y+.9*t);
        float root=sin(t*.27+q.y*.08)*sin(q.z*.12+q.x*.11);
        float fine=1.-smoothstep(2.,10.,fwidth(t));
        gl_FragColor=vec4(vTint*(.96+.36*root+.19*fibers*fine),1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new Mesh(geometry,material);
  mesh.name=role+' grooming';
  head.add(mesh);
  return ()=>{
    mesh.removeFromParent();
    geometry.dispose();
    material.dispose();
  };
}
