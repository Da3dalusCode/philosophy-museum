import {
  BackSide, BoxGeometry, type Camera, type Group, InstancedMesh, Mesh, MeshDepthMaterial,
  type Scene, type WebGLRenderer, WebGLRenderTarget,
} from 'three';

// Changing shadow ownership at the seam draws instanced exhibit backings
// for the first time. Compile the same reverse-side depth pass against a
// linear target and retain its program until the real pass has used it.
export function prepareShadow(gl:WebGLRenderer, camera:Camera, scene:Scene) {
  if (!gl.shadowMap.enabled || !gl.extensions.has('KHR_parallel_shader_compile')) return;
  const depth = new MeshDepthMaterial({side:BackSide});
  const proxy = new InstancedMesh(new BoxGeometry(),depth,1);
  const target = new WebGLRenderTarget(1,1);
  const previous = gl.getRenderTarget();
  try {
    gl.setRenderTarget(target);
    const linked = gl.compileAsync(proxy,camera,scene).catch(()=>undefined);
    return {linked, dispose(){
      proxy.geometry.dispose();
      proxy.dispose();
      depth.dispose();
    }};
  } finally {
    gl.setRenderTarget(previous);
    target.dispose();
  }
}

// Linking shaders alone leaves vertex and index uploads until the first
// view of each bank. Submit bounded batches to the normal renderer with
// empty draw ranges, including sections outside the lobby camera frustum.
export function stageBuffers(group:Group) {
  const meshes = group.children.filter((child):child is Mesh => child instanceof Mesh);
  const ranges = new Map(meshes.map(({geometry:g})=>[g,{...g.drawRange}]));
  for(const g of ranges.keys()) g.setDrawRange(0,0);
  for(const mesh of meshes) mesh.visible=false;
  let begin=0, end=0;
  function restore(){
    for(const [g,range] of ranges) g.setDrawRange(range.start,range.count);
    for(const mesh of meshes){
      mesh.frustumCulled=true;
      mesh.visible=true;
    }
  }
  return {restore, advance(){
    if(end===meshes.length){
      restore();
      return true;
    }
    for(;begin<end;begin++) meshes[begin].visible=false;
    let bytes=0;
    while(end<meshes.length && bytes<4*1024*1024){
      const mesh=meshes[end++];
      mesh.frustumCulled=false;
      mesh.visible=true;
      const g=mesh.geometry;
      for(const a of Object.values(g.attributes)) bytes+=a.array.byteLength;
      bytes+=g.index?.array.byteLength ?? 0;
    }
    return false;
  }};
}
