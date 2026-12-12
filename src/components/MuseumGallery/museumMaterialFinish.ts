import type {MeshBasicMaterial, MeshStandardMaterial} from 'three';

type StandardProgram = Parameters<MeshStandardMaterial['onBeforeCompile']>[0];

// A broad, blurred reflection of an illuminated ceiling, warm walls and the
// darker floor. Direction is in world space, so the highlights stay attached
// to the room while the viewer turns. No cube capture or extra scene pass.
export function applySatinFinish(shader: StandardProgram, finish: 'inlay' | 'metal' | 'exhibit') {
  const inlay = finish === 'inlay';
  shader.vertexShader = 'varying vec3 vSurfacePoint;\n' + shader.vertexShader.replace('#include <project_vertex>', `
    #include <project_vertex>
    vec4 surface = vec4(transformed, 1.);
    #ifdef USE_INSTANCING
      surface = instanceMatrix * surface;
    #endif
    vSurfacePoint = (modelMatrix * surface).xyz;
  `);
  shader.fragmentShader = 'varying vec3 vSurfacePoint;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
    vec3 roomDir = (vec4(reflect(-geometryViewDir, normal), 0.) * viewMatrix).xyz;
    float glancing = 1. - saturate(dot(normal, geometryViewDir));
    float edge = glancing * glancing * glancing;
    float sky = smoothstep(-.1,.72,roomDir.y);
    float gleam = 1. - smoothstep(.0,.25,abs(roomDir.y - .38));
    vec3 reflection = mix(vec3(.13,.119,.105),vec3(.59,.56,.52),sky);
    reflection += gleam * vec3(.36,.298,.222);
    float polished = smoothstep(.07,.57,metalnessFactor);
    vec3 metalTint = mix(diffuseColor.rgb,vec3(1.,.89,.71), .16 * edge);
    // Grain is anchored in metres and rolled off when smaller than a pixel.
    vec3 grain = vSurfacePoint * vec3(83.,202.,89.);
    float filterWidth = length(fwidth(grain));
    vec3 q = fract(floor(grain)*vec3(.1031,.1030,.0973));
    q += dot(q, q.yzx + 33.33);
    float variation = (fract((q.x + q.y) * q.z) - .5) * (1. - smoothstep(.7, 4., filterWidth));
    outgoingLight += reflection * metalTint * polished * (.52 + .32 * edge);
    outgoingLight *= 1. + variation * (.15 + .23 * polished);
    ${inlay ? `
      // Flush brass picks up a broad highlight at walking distance.
      outgoingLight += diffuseColor.rgb * (.18 + .48 * gleam) * metalnessFactor;
    ` : ''}
    #include <opaque_fragment>
  `);
}

const metal = {
  customProgramCacheKey: () => 'museum-satin-metal-1',
  onBeforeCompile: (shader: StandardProgram) => applySatinFinish(shader, 'metal'),
};
const inlay = {
  customProgramCacheKey: () => 'museum-satin-inlay-1',
  onBeforeCompile: (shader: StandardProgram) => applySatinFinish(shader, 'inlay'),
};

export const museumMetalFinish = (route = false) => route ? inlay : metal;

// Diffusing glass in the existing bronze coffers. Position in panel metres,
// not a stretched image. Derivative filtering keeps thin bars stable in motion.
export const museumCofferGlass = {
  customProgramCacheKey: () => 'museum-opal-coffer-1',
  onBeforeCompile: (shader: Parameters<MeshBasicMaterial['onBeforeCompile']>[0]) => {
    shader.vertexShader = 'varying vec2 vPanel;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vPanel = position.xz;
    `);
    shader.fragmentShader = 'varying vec2 vPanel;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 span = vec2(8.72,19.72);
      vec2 pane = span / vec2(4., 9.);
      vec2 toBar = abs(fract((vPanel + span * .5) / pane + .5) - .5) * pane;
      vec2 aa = max(fwidth(vPanel), vec2(.001));
      vec2 line = clamp((.019 - toBar) / aa + .5, 0., 1.) * min(vec2(1.), .038 / aa);
      float gutter = min(toBar.x, toBar.y);
      vec2 perimeter = span * .5 - abs(vPanel);
      float reveal = min(perimeter.x, perimeter.y);
      vec3 opal = mix(vec3(.80,.60,.355), vec3(1.0,.93,.78), smoothstep(0., 1.7, reveal));
      opal *= .84 + .16 * smoothstep(.0, .27, gutter);
      opal *= .52 + .48 * smoothstep(.015,.23,reveal);
      vec3 mullion = vec3(.14, .095, .056) + .12 * smoothstep(.008,.019,gutter);
      outgoingLight = mix(opal, mullion, max(line.x,line.y));
      #include <opaque_fragment>
    `);
  },
};
