// The last is authored in bind coordinates in last.py. Keep the foot inside
// the almond toe, leaving the ankle exposed above the leather topline.
export function fitFeet(model) {
  const body=model.getObjectByName('Body_Mesh')
  const p=body.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),z=p.getZ(i),x=p.getX(i)
    if(y>=.097)continue
    const center=x>0?.0912:-.0908
    const cover=Math.max(0,Math.min(1,(.094-y)/.057))
    const heel=Math.max(0,Math.min(1,(.124-z)/.113))
    const inset=z>.14?(z-.14)*.126:0
    const height=Math.max(y, .021+.024*heel)
    p.setXYZ(i,center+(x-center)*(1-.26*cover)-Math.sign(x)*inset,height,z*(1-.078*cover))
  }
}

export function polish(model){
  const mesh=model.getObjectByName('shoes_0'),mat=mesh.material
  if(mat.name!=='Black leather')throw Error('Expected the fitted shoes')
  const light=mat.onBeforeCompile
  mat.customProgramCacheKey=()=>'loafer'
  mat.onBeforeCompile=shader=>{
    light(shader)
    shader.vertexShader='varying vec2 leather; varying vec3 last;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      leather=uv; last=position;
    `)
    shader.fragmentShader='varying vec2 leather; varying vec3 last;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float brushed=pow(max(dot(N,normalize(eye+windowL)),0.),10.);
      float sheen=pow(max(dot(N,normalize(eye+windowL)),0.),68.);
      float bounce=pow(max(dot(N,normalize(eye+normalize(mat3(viewMatrix)*vec3(1.,.72,-.4)))),0.),32.);
      float contact=mix(.43,1.,smoothstep(.0,.027,last.y));
      float collar=1.-.36*smoothstep(.062,.09,last.y)*(1.-smoothstep(.03,.08,last.z));
      vec3 hide=vec3(.023,.022,.023)*leather.x*(.64+.54*warm+.16*sky);
      vec3 reflection=vec3(1.,.94,.88)*(.023*brushed+.049*sheen+.023*bounce+.029*edge)*leather.y;
      outgoingLight=(hide+reflection)*contact*collar;
      if(leather.x>2.){
        outgoingLight=vec3(.64,.37,.115)*(.18+.44*warm+.19*sky+.26*edge)+vec3(.65,.53,.32)*(brushed+bounce+2.*shine);
      }
      #include <opaque_fragment>
    `)
  }
}
