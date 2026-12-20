import * as T from 'three'

// Work in this model's bind coordinates. Its tongue and teeth share one material.
// Split the draw settings so the tongue never inherits the enamel highlights.
function shade(mesh, tongue, lips) {
  const original = mesh.material
  const material = mesh.material = original.clone()
  const jaw = mesh.geometry.morphAttributes.position[mesh.morphTargetDictionary.jawOpen]
  const lower = new Float32Array(jaw.count)
  // The lower arch alone moves with jawOpen. Keep both rows on the imported rig.
  for (let i = 0; i < lower.length; i++) lower[i] = jaw.getY(i) < -.001 ? 1 : 0
  mesh.geometry.setAttribute('isLower', new T.BufferAttribute(lower, 1))
  material.customProgramCacheKey = () => tongue ? 'tongue' : 'enamel'
  material.onBeforeCompile = shader => {
    original.onBeforeCompile(shader)
    shader.uniforms.opening = lips
    shader.vertexShader = 'attribute float isLower; varying vec4 oral;\n' +
      shader.vertexShader.replace('#include <morphtarget_vertex>', `
        #include <morphtarget_vertex>
        oral = vec4(transformed * 1000., isLower);
      `)
    shader.fragmentShader = 'varying vec4 oral; uniform vec4 opening;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        float lateral = abs(oral.x);
        float exposure = smoothstep(.04, .64, opening.x);
        vec3 recess = vec3(.034,.009,.011);
        ${tongue ? `
          float tip = smoothstep(29.,57.,oral.z) * (1.-.65*smoothstep(2.,15.,lateral));
          outgoingLight = recess + pigment * vec3(.215,.218,.196) * tip * (.56 + .44*exposure);
        ` : `
          // The lips shield the sides. Little light reaches the lower arch
          // except near the front on a wide opening.
          float front = (1.-smoothstep(6.,23.,lateral))*smoothstep(38.,61.,oral.z);
          float edgeLight = 1.-smoothstep(1677.,1684.,oral.y);
          float upper = (.73+.22*exposure)*(.034+.966*front)*(.65+.35*edgeLight);
          float lower = (.36+.64*exposure)*(.014+.041*front+.089*front*front);
          float light = mix(upper,lower,oral.w);
          outgoingLight = recess + outgoingLight*light*mix(vec3(1.,.48,.43),vec3(1.,1.015,1.02),sqrt(light));
        `}
        #include <opaque_fragment>
      `)
  }
}

export function fitMouth(model,coverage,lips) {
  // The imported lip ring is open at the back. A concave inner cheek and
  // palate stop sight lines through the mouth to the hair on oblique views.
  const lining = new T.Mesh(
    new T.SphereGeometry(1, 24, 14),
    new T.MeshBasicMaterial({side:T.BackSide, color:0x34191b})
  )
  lining.name = 'Inner cheeks'
  lining.position.set(0,1.671,.034)
  lining.geometry.scale(.029,.024,.030)
  model.add(lining)
  model.getObjectByName('Head').attach(lining)
  lining.material.onBeforeCompile = shader => {
    shader.uniforms.roomFade = coverage
    shader.fragmentShader = 'uniform float roomFade;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
      if(roomFade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>roomFade)discard;
      #include <opaque_fragment>
    `)
  }
  const teeth = model.getObjectByName('Teeth_Mesh')
  const shared = teeth.material
  shade(teeth,false,lips)
  shade(model.getObjectByName('Tongue_Mesh'),true,lips)
  return () => {
    lining.removeFromParent()
    lining.geometry.dispose()
    lining.material.dispose()
    shared.dispose()
  }
}
