import {Float32BufferAttribute, ShaderMaterial, SkinnedMesh, Vector3, type Group} from 'three';

// Each performance names a model here. Donor heads supply the museum's
// common facial rig and expression maps. Each role has its own mesh in bind
// space, age treatment and hair silhouette. The visitor files stay intact.
type Portrait={
  source:string;
  width:number;
  jaw:number;
  cheek:number;
  nose:number;
  chin:number;
  crown:number;
  age:number;
  silver:number;
  hair:string;
};

const portraits:Record<string,Portrait>=Object.create(null);
function model(role:string,source:string,width:number,jaw:number,cheek:number,nose:number,chin:number,crown:number,age:number,silver:number,hair:string){
  portraits[role]={source,width,jaw,cheek,nose,chin,crown,age,silver,hair};
}

// Jaw, cheek, nose, chin and crown offsets are in thousandths of bind units.
model('kierkegaard','Male_Adult_02',.94,-6,-2,9,  6,  8,.38,0,'#41322a');
model('nietzsche',  'Male_Adult_05',1.02,2, 1,6,  4,  1,.55,0,'#49332a');
model('aristotle',  'Male_Adult_07',1.06,6, 2,6, 11,  3,.84,.35,'#675f56');
model('seneca','Business_Male_04',   .95,-3,1,4,  4, -3,1,.7,'#99928c');
model('elisabeth',  'Female_Adult_11',1,0,1,1,  0,  0,.28,0,'#42261d');
model('descartes',  'Male_Adult_02',1.02,2, 3,6,  9, -9,.53,0,'#38241c');
model('hobbes',     'Male_Adult_14', .96,-6,0,7, 10,  2,.97,.88,'#bcb4a9');
model('rousseau',   'Male_Adult_07', .97,-3,3,9, -2,  5,.57,.64,'#988679');
model('aquinas','Business_Male_04', 1.05,7, 6,2, -3,  3,.38,0,'#43332b');
model('hume',       'Male_Adult_03',1.10,9, 7,-2,-6,  0,.66,.62,'#c6bdb4');
model('frankl',     'Male_Adult_14',1.00,1, 1,5,  3, -1,.9,.75,'#ada79f');
model('sartre',     'Male_Adult_02',1.03,3, 6,-2,-6,-14,.83,.55,'#89847f');
model('kant',       'Male_Adult_03', .92,-5,-3,6, 8,  1,.91,.74,'#d2cebf');
model('mill',       'Male_Adult_14', .93,-5,0,10, 4,  7,.79,.34,'#675549');

export function portraitFor(role:string){
  const profile=portraits[role];
  if(!profile)throw Error('Unknown performer '+role);
  return profile;
}

const bell=(x:number)=>Math.exp(-x*x);
export function sculptPortrait(scene:Group,role:string){
  const face=portraitFor(role);
  const sideburns=['mill','kierkegaard','aristotle','descartes','aquinas'].includes(role)?1.4:0;
  const beard=role==='aristotle'?1.25:role==='mill'?.39:0;
  scene.traverse(mesh=>{
    if(!(mesh instanceof SkinnedMesh))return;
    const geometry=mesh.geometry;
    if(geometry.hasAttribute('coatWeight')||mesh.material.name.endsWith('_body'))return;
    const source=geometry.attributes.position;
    const coords=new Float32Array(source.count*3);
    for(let i=0;i<source.count;i++){
      const x=source.getX(i),y=source.getY(i),z=source.getZ(i);
      const side=Math.abs(x),front=Math.max(0,Math.min(1,(z+.01)/.06));
      const blend=Math.max(0,Math.min(1,(y-.695)/.085));
      const jaw=bell((y-.775)/.05),cheek=bell((y-.825)/.036)*bell((side-.049)/.026);
      const bridge=bell((y-.846)/.03)*bell(x/.015)*front;
      const width=(face.width-1)*blend+.001*front*(face.jaw*jaw+face.cheek*cheek)*blend/.07;
      coords[3*i]=x*(1+width);
      coords[3*i+1]=y+.001*(face.crown*bell((y-1)/.056)-face.chin*bell((y-.746)/.044)*front*blend);
      coords[3*i+2]=z+.001*(face.nose*bridge+(face.cheek*cheek+.45*face.jaw*jaw)*front*blend);
    }
    geometry.setAttribute('position',new Float32BufferAttribute(coords,3));
    geometry.computeBoundingSphere();
    if(mesh.material instanceof ShaderMaterial){
      mesh.material.uniforms.whiskers.value.set(sideburns,beard,0);
      mesh.material.uniforms.features.value=new Vector3(face.age,face.silver,0);
    }
  });
}
