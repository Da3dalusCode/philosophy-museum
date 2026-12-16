import {applySatinFinish} from './museumMaterialFinish';
import {applyWallWash} from './museumWallWash';
import {gallery02Focused} from './gallery02LampStudy';
import {Color, MeshStandardMaterial, Texture} from 'three';

export const MUSEUM_COHERENT_ATLAS_PROGRAM = 'museum-coherent-wall-atlas-r184-v3';
export const MUSEUM_COHERENT_BEVEL_ATLAS_PROGRAM = `${MUSEUM_COHERENT_ATLAS_PROGRAM}-bevel-v2`;

/** Shared authored exhibit response, separate from the immutable baked field.
 * Keep base illumination readable while allowing actual fixture falloff to
 * model the installation. Walls retain the identity response below. */
export const MUSEUM_COHERENT_EXHIBIT_RESPONSE = Object.freeze({
  baseFill: .45,
  fixtureGain: 2,
  mediaExposureMinimum: .65,
  // Keep the lightest source pixels below display white under a direct spot.
  mediaExposureMaximum: .94,
  mediaReferenceIrradiance: .95,
});
type DiffuseResponse = {baseFill: number; fixtureGain: number};
const WALL_RESPONSE: DiffuseResponse = {baseFill: 1, fixtureGain: 1};

/** Shared shader, explicit owner. Preparation passes its own empty descriptor,
 * so a retained compiled program never holds an exhibit's decoded atlas. */
export function configureMuseumCoherentAtlasMaterial(material: MeshStandardMaterial, map: Texture, tint: Color, bytes: number, response: DiffuseResponse = WALL_RESPONSE, beveled = false) {
  (material as MeshStandardMaterial & {museumWallAtlas: Texture}).museumWallAtlas = map;
  material.userData.museumWallAtlasBytes = bytes;
  material.customProgramCacheKey = () => beveled ? MUSEUM_COHERENT_BEVEL_ATLAS_PROGRAM : MUSEUM_COHERENT_ATLAS_PROGRAM;
  material.onBeforeCompile = shader => {
    if (!shader.fragmentShader.includes('#include <lights_fragment_end>')) throw Error('Review coherent atlas shader for this Three version');
    shader.uniforms.museumWallAtlas = {value: map};
    shader.uniforms.museumWallTint = {value: tint};
    shader.uniforms.museumBaseFill = {value: response.baseFill};
    shader.uniforms.museumFixtureGain = {value: response.fixtureGain};
    shader.vertexShader = 'attribute vec2 museumWallUv;\nvarying vec2 vMuseumWallUv;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMuseumWallUv = museumWallUv;');
    shader.fragmentShader = 'uniform sampler2D museumWallAtlas;\nuniform vec3 museumWallTint;\nuniform float museumBaseFill;\nuniform float museumFixtureGain;\nvarying vec2 vMuseumWallUv;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec2 museumWallField = texture2D(museumWallAtlas, vMuseumWallUv).rg;\ndiffuseColor.rgb *= museumWallField.g;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', 'reflectedLight.directDiffuse *= museumBaseFill;\nirradiance = irradiance * museumBaseFill + museumWallField.r * 1.5 * museumWallTint * museumFixtureGain;\n#include <lights_fragment_end>');
    // The wall plaster already has its own UV0 finish.
    if (material.map) {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>',
        'diffuseColor.rgb *= texture2D(map, vMapUv).rrr;');
      // Evaluate the room at the surface rather than the visitor. This
      // includes the shared wall facing G02 and leaves its reverse unchanged.
      if (gallery02Focused()) {
        shader.vertexShader = 'attribute float museumRoomFill; varying vec2 vMuseumFill;\n' + shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nvMuseumFill = vec2(museumRoomFill, position.y);');
        shader.fragmentShader = 'varying vec2 vMuseumFill;\n' +
          shader.fragmentShader.replace('reflectedLight.directDiffuse *= museumBaseFill;', `
            float inside = 1. - smoothstep(.86, 1., vMuseumFill.x);
            float ambient = vMuseumFill.x - .13 * smoothstep(2.4, 6.2, vMuseumFill.y) * inside;
            irradiance *= ambient;
            reflectedLight.directDiffuse *= ambient;
            museumWallField.r *= 1. + .14 * inside;
          `);
      }
      applyWallWash(shader);
    } else applySatinFinish(shader, 'exhibit');
    if (beveled) {
      // Merged details use Three's vertex colors and a constant finish per triangle.
      shader.vertexShader = 'attribute vec2 museumFinish;\nflat varying vec2 vMuseumFinish;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMuseumFinish = museumFinish;');
      shader.fragmentShader = 'flat varying vec2 vMuseumFinish;\n' + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nroughnessFactor = vMuseumFinish.x;\nmetalnessFactor = vMuseumFinish.y;');
      shader.vertexShader = 'attribute vec2 museumWallUv2;\nattribute vec2 museumWallUv3;\nattribute vec2 museumBevelBlend;\nvarying vec2 vMuseumWallUv2;\nvarying vec2 vMuseumWallUv3;\nvarying vec2 vMuseumBevelBlend;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('vMuseumWallUv = museumWallUv;', 'vMuseumWallUv = museumWallUv;\nvMuseumWallUv2 = museumWallUv2;\nvMuseumWallUv3 = museumWallUv3;\nvMuseumBevelBlend = museumBevelBlend;');
      shader.fragmentShader = 'varying vec2 vMuseumWallUv2;\nvarying vec2 vMuseumWallUv3;\nvarying vec2 vMuseumBevelBlend;\n' + shader.fragmentShader;
      // Face UVs describe unrelated packed tiles. Blend sampled fields, not UVs.
      // Flat faces retain one lookup; edges use two and corners at most three.
      shader.fragmentShader = shader.fragmentShader.replace('diffuseColor.rgb *= museumWallField.g;', 'museumWallField *= 1.0 - vMuseumBevelBlend.x - vMuseumBevelBlend.y;\nif (vMuseumBevelBlend.x > 0.0) museumWallField += texture2D(museumWallAtlas, vMuseumWallUv2).rg * vMuseumBevelBlend.x;\nif (vMuseumBevelBlend.y > 0.0) museumWallField += texture2D(museumWallAtlas, vMuseumWallUv3).rg * vMuseumBevelBlend.y;\ndiffuseColor.rgb *= museumWallField.g;');
    }
  };
}
