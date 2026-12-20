import {useFrame} from '@react-three/fiber'
import {useEffect, useMemo} from 'react'
import {FramebufferTexture, Mesh, Scene, Vector3, Vector4, PlaneGeometry, ShaderMaterial, LinearFilter} from 'three'

// The reception view devotes about six screen pixels to each eye. Evaluate
// the actual scene at a finer pitch in that region, including any intervening
// people. All passes draw the same animation frame and eye point.
const side = 112
const density = 4
const pixels = side * density
function createPass() {
  const source = new FramebufferTexture(pixels,pixels)
  source.minFilter = source.magFilter = LinearFilter
  const center = new Vector3(), area = new Vector4(), viewport = new Vector4(), scissor = new Vector4()
  const layer = new Scene()
  const mat = new ShaderMaterial({
    uniforms:{source:{value:source},area:{value:area},strength:{value:1}},
    transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:`
      uniform vec4 area;
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=vec4((area.xy+area.zw*uv)*2.-1.,0.,1.);
      }`,
    fragmentShader:`
      uniform sampler2D source;
      uniform float strength;
      varying vec2 coord;
      void main(){
        // Four bilinear reads average a 4x4 grid in display space.
        vec2 d=1./vec2(textureSize(source,0));
        vec3 c=texture2D(source,coord+d).rgb+texture2D(source,coord-d).rgb
              +texture2D(source,coord+vec2(d.x,-d.y)).rgb+texture2D(source,coord+vec2(-d.x,d.y)).rgb;
        float edge=1.-smoothstep(.29,.49,length(coord-.5));
        gl_FragColor=vec4(.25*c,edge*strength);
      }`
  })
  const quad=new Mesh(new PlaneGeometry(1,1),mat)
  quad.frustumCulled=false
  layer.add(quad)
  let eye
  function draw({gl,scene,camera}) {
    const {width:w,height:h}=gl.domElement
    if(!eye || !eye.parent)eye=scene.getObjectByName('Portrait A')
    if(!eye || w<pixels || h<pixels || camera.view?.enabled || gl.getRenderTarget())return gl.render(scene,camera)
    let item=eye
    while(item && item!==scene && item.visible)item=item.parent
    if(item!==scene) {
      if(!item)eye=undefined
      return gl.render(scene,camera)
    }
    camera.updateMatrixWorld()
    eye.getWorldPosition(center).applyMatrix4(camera.matrixWorldInverse)
    const size= -.09*h*camera.projectionMatrix.elements[5]/center.z
    center.applyMatrix4(camera.projectionMatrix)
    if(center.z< -1 || center.z>1 || Math.abs(center.x)>1+side/w || Math.abs(center.y)>1+side/h || size>150)
      return gl.render(scene,camera)
    const x=Math.round((center.x+1)*w*.5-side*.5)
    const y=Math.round((center.y+1)*h*.5-side*.5-.10*size)
    area.set(x/w,y/h,side/w,side/h)
    mat.uniforms.strength.value=Math.min(1, Math.max(0,(150-size)/45))
    // Reuse a corner of the multisampled drawing buffer before the normal
    // camera clears it. No extra lighting variant or full-screen render target.
    const ratio=gl.getPixelRatio(), box=pixels/ratio
    const auto=gl.autoClear, reset=gl.info.autoReset, shadows=gl.shadowMap.autoUpdate
    const test=gl.getScissorTest(), aspect=camera.aspect, view=camera.view
    gl.getViewport(viewport)
    gl.getScissor(scissor)
    if(reset)gl.info.reset()
    gl.info.autoReset=false
    try {
      try {
        gl.setViewport(0,0,box,box)
        gl.setScissor(0,0,box,box)
        gl.setScissorTest(true)
        camera.view=null
        camera.setViewOffset(w,h,x,h-y-side,side,side)
        gl.render(scene,camera)
        gl.copyFramebufferToTexture(source)
      } finally {
        camera.view=view
        camera.aspect=aspect
        camera.updateProjectionMatrix()
        gl.setViewport(viewport)
        gl.setScissor(scissor)
        gl.setScissorTest(test)
      }
      gl.shadowMap.autoUpdate=false
      gl.render(scene,camera)
      gl.autoClear=false
      gl.render(layer,camera)
    } finally {
      gl.autoClear=auto
      gl.info.autoReset=reset
      gl.shadowMap.autoUpdate=shadows
    }
  }
  return {draw,dispose(){mat.dispose();quad.geometry.dispose();source.dispose()}}
}

export function ReceptionDetail({docent}){
  const pass=useMemo(createPass,[])
  useEffect(()=>()=>pass.dispose(),[pass])
  useFrame(state=>{ if (!docent?.frame.preparing) pass.draw(state) },1)
  return null
}
