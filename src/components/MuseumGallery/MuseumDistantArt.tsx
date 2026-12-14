import {useFrame, useThree} from '@react-three/fiber';
import {memo, useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore} from 'react';
import {LinearFilter, SRGBColorSpace, Texture, TextureLoader, Vector4, type Mesh, type Scene} from 'three';
import atlasUrl from '../../data/museum/distantArt.webp';
import {MUSEUM_SCENE_MEDIA_LOADING_COLOR} from '../../data/museum/museumMediaPolicy';
import type {MuseumHallDefinition} from '../../data/museum/museumWorldTypes';
import {createDistantArtBatch, distantArtUv} from './museumDistantGeometry';
import {museumOpeningImage} from './museumOpeningImages';

function configureAtlas(texture: Texture) {
  texture.name = 'museum-distant-art';
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  return texture;
}

function createAtlas() {
  const image = museumOpeningImage(atlasUrl);
  let texture = image ? configureAtlas(new Texture(image)) : undefined;
  if (texture) texture.needsUpdate = true;
  let loading = texture;
  const subscribers = new Set<() => void>();
  return {
    read: () => texture,
    subscribe(notify: () => void) {
      subscribers.add(notify);
      if (!loading) {
        loading = new TextureLoader().load(atlasUrl, loaded => {
          if (loaded !== loading) return;
          texture = configureAtlas(loaded);
          for (const update of subscribers) update();
        }, undefined, () => {
          // A missing preview must never block normal display streaming.
        });
      }
      return () => {
        subscribers.delete(notify);
        if (subscribers.size) return;
        loading?.dispose();
        loading = texture = undefined;
      };
    },
  };
}

type Detail = {version: number; keys: Set<string>};
const scenes = new WeakMap<Scene, {atlas: ReturnType<typeof createAtlas>; details: Map<string, Detail>}>();
function useDistantScene() {
  const scene = useThree(state => state.scene);
  let state = scenes.get(scene);
  if (!state) {
    state = {atlas: createAtlas(), details: new Map()};
    scenes.set(scene, state);
  }
  return state;
}

function useHallDetail(hallId: string | undefined) {
  const {details} = useDistantScene();
  let detail = hallId ? details.get(hallId) : undefined;
  if (hallId && !detail) {
    detail = {version: 0, keys: new Set()};
    details.set(hallId, detail);
  }
  return detail;
}

/** The actual mounted, visible installation owns the swap. A hall being
 * admitted or cached is insufficient, since it may still be loading or hidden. */
export function useMuseumDetailVisibility(hallId: string | undefined, kind: 'primary' | 'supplemental',
  contentId: string, visible: boolean) {
  const detail = useHallDetail(hallId);
  useLayoutEffect(() => {
    if (!detail || !visible) return;
    const key = kind + ':' + contentId;
    detail.keys.add(key);
    detail.version++;
    return () => {
      detail.keys.delete(key);
      detail.version++;
    };
  }, [detail, kind, contentId, visible]);
}

const noRaycast = () => {};
export const MuseumDistantArt = memo(function MuseumDistantArt({definition}: {definition: MuseumHallDefinition}) {
  const {atlas} = useDistantScene();
  const texture = useSyncExternalStore(atlas.subscribe, atlas.read, atlas.read);
  const detail = useHallDetail(definition.id)!;
  const batch = useMemo(() => createDistantArtBatch(definition), [definition]);
  const mesh = useRef<Mesh>(null);
  const applied = useRef(-1);
  useEffect(() => () => batch.geometry.dispose(), [batch]);
  useLayoutEffect(() => {applied.current = -1;}, [batch, texture]);
  useFrame(() => {
    if (!mesh.current || applied.current === detail.version) return;
    mesh.current.visible = batch.sync(detail.keys);
    applied.current = detail.version;
  });
  if (!texture) return null;
  return <mesh ref={mesh} geometry={batch.geometry} raycast={noRaycast} userData={{museumDistantArt: definition.id}}>
    <meshBasicMaterial map={texture} toneMapped={false} vertexColors/>
  </mesh>;
});

const tileKey = () => 'museum-distant-tile-v1';

/** Keep the same image on the detailed frame until the full image is ready.
 * Cloning a texture for offset/repeat increments the shared source version
 * and re-uploads the sheet. A uniform keeps the original texture unchanged. */
export function MuseumDistantImageMaterial({assetId}: {assetId: string}) {
  const {atlas} = useDistantScene();
  const texture = useSyncExternalStore(atlas.subscribe, atlas.read, atlas.read);
  const rect = distantArtUv(assetId);
  return texture && rect
    ? <meshBasicMaterial key={assetId} map={texture} color="#eeeeee" toneMapped={false}
        customProgramCacheKey={tileKey} onBeforeCompile={shader => {
          shader.uniforms.museumArtTile = {value: new Vector4(...rect)};
          shader.vertexShader = 'uniform vec4 museumArtTile;\n' + shader.vertexShader.replace(
            '#include <uv_vertex>',
            '#include <uv_vertex>\nvMapUv = museumArtTile.xy + vMapUv * museumArtTile.zw;',
          );
        }}/>
    : <meshBasicMaterial key="loading" color={MUSEUM_SCENE_MEDIA_LOADING_COLOR} toneMapped={false}/>;
}
