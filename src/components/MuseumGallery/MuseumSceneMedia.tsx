import {cityAsset, MuseumCityDetail} from './MuseumCityDetail';
import {useThree} from '@react-three/fiber';
import {memo, useEffect, useMemo, useState} from 'react';
import {
  LinearFilter,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Texture,
} from 'three';
import {
  museumPrintArea,
  MUSEUM_SCENE_IMAGE_PLANE_Z,
  MUSEUM_SCENE_MEDIA_LOADING_COLOR,
} from '../../data/museum/museumMediaPolicy';
import {getMuseumAsset, museumAssetUrl} from '../../data/museum/museumAssets';
import {
  MUSEUM_TEXTURE_SPECS,
  museumTextureDimensionsForPlane,
} from '../../data/museum/museumTexturePolicy';
import type {MuseumMediaMountDefinition, MuseumSupplementalExhibitLayout} from '../../data/museum/museumWorldTypes';
import {MUSEUM_FRAME_BACK_COLOR, museumMediaFrameParts, museumMediaSupportLightingId, museumMediaSupportParts} from '../../data/museum/museumInstallationDetailGeometry';
import {usePlaqueTexture} from './plaqueTextures';
import {museumRenderExperiment} from './museumRenderExperiment';
import {studyImageReady} from './MuseumArtStudy';
import {acquireMuseumSceneImage} from './museumSceneImages';
import {useMuseumPendingMedia} from './museumMediaReadiness';
import {MuseumDistantImageMaterial} from './MuseumDistantArt';
import {isMuseumCoherentPilotEnabled} from '../../data/museum/museumCoherentPilot';
import {applyMuseumCoherentMediaLighting, hasMuseumCoherentInstallationLighting, hasMuseumCoherentMediaLighting} from './museumCoherentLighting';
import {MuseumBakedFramePart} from './MuseumBakedFramePart';
import {MuseumBakedFrame} from './MuseumBakedFrameRails';
import {MuseumPhysicalArtworkMaterial, museumPhysicalArtworkRequested} from './MuseumPhysicalArtworkMaterial';

// Like the existing shared architecture materials, this survives individual
// mounts. R3F does not dispose a primitive supplied by the application.
const preparedImageLoadingMaterial = new MeshBasicMaterial({
  color: MUSEUM_SCENE_MEDIA_LOADING_COLOR, toneMapped: false,
});

type TextureState =
  | {status: 'loading'}
  | {status: 'ready'; url: string; texture: Texture}
  | {status: 'failed'; url: string};

const useIsolatedMuseumTexture = (url: string): TextureState => {
  const gl = useThree(state => state.gl);
  const scene = useThree(state => state.scene);
  const invalidate = useThree(state => state.invalidate);
  const [state, setState] = useState<TextureState>({status: 'loading'});
  useEffect(() => {
    let disposed = false;
    let loaded: Texture | undefined;
    const source = acquireMuseumSceneImage(url);
    void source.image.then(image => {
      if (disposed) return;
      const texture = new Texture(image);
      loaded = texture;
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
      // Preserve the existing scene-media sampling and decoded allocation.
      texture.minFilter = LinearFilter;
      texture.magFilter = LinearFilter;
      texture.generateMipmaps = false;
      texture.needsUpdate = true;
      texture.name = url;
      setState({status: 'ready', url, texture});
    }, () => {
      if (!disposed) setState({status: 'failed', url});
    });
    return () => {
      disposed = true;
      loaded?.dispose();
      source.release();
    };
  }, [gl, url]);
  useEffect(() => {
    if (state.status === 'ready') studyImageReady(scene);
    invalidate();
  }, [invalidate, scene, state]);
  return state.status === 'loading' || state.url === url ? state : {status: 'loading'};
};

function MuseumFallbackMaterial({title, subtitle, accent, planeWidth, planeHeight}: {
  title: string;
  subtitle: string;
  accent: string;
  planeWidth: number;
  planeHeight: number;
}) {
  const textureSize = museumTextureDimensionsForPlane(
    planeWidth,
    planeHeight,
    {
      width: MUSEUM_TEXTURE_SPECS.sceneFallback.width,
      height: MUSEUM_TEXTURE_SPECS.sceneFallback.height,
      mipmaps: MUSEUM_TEXTURE_SPECS.sceneFallback.mipmaps,
    },
  );
  const texture = usePlaqueTexture({
    title,
    kicker: 'Object image unavailable',
    subtitle,
    accent,
    width: textureSize.width,
    height: textureSize.height,
  });
  return <meshBasicMaterial map={texture} toneMapped={false}/>;
}

function MountSupport({mount, bronze}: {mount: MuseumMediaMountDefinition; bronze: string}) {
  const lightingId = museumMediaSupportLightingId(mount.id);
  return <group>
    {museumMediaSupportParts(mount).map(part => <MuseumBakedFramePart
      key={part.position.join(',')}
      mountId={lightingId}
      color={bronze}
      {...part}
    />)}
  </group>;
}

// The mount comes from the immutable gallery layout. Image completion updates
// its material, while only a changed mount or highlight needs new frame work.
const StableBakedFrame = memo(MuseumBakedFrame);

export const MuseumSceneMedia = memo(function MuseumSceneMedia({mount, label, nearby, accent, framedByCase = false}: {
  label?: MuseumSupplementalExhibitLayout['label'];
  framedByCase?: boolean;
  mount: MuseumMediaMountDefinition;
  nearby: boolean;
  accent: string;
}) {
  const asset = getMuseumAsset(mount.assetId);
  const textureState = useIsolatedMuseumTexture(museumAssetUrl(asset.variants.scene));
  useMuseumPendingMedia(mount.assetId, textureState.status === 'loading');
  const coherentLight = isMuseumCoherentPilotEnabled() && hasMuseumCoherentMediaLighting(mount.id);
  const physicalArtwork = coherentLight && museumPhysicalArtworkRequested();
  const batchFrame = coherentLight && hasMuseumCoherentInstallationLighting(mount.id)
    && hasMuseumCoherentInstallationLighting(museumMediaSupportLightingId(mount.id));
  const print = museumPrintArea(mount, label);
  const imageGeometry = useMemo(() => {
    const geometry = new PlaneGeometry(print.width, print.height, coherentLight ? 8 : 1, coherentLight ? 8 : 1);
    if (coherentLight) applyMuseumCoherentMediaLighting(geometry, mount.id, physicalArtwork);
    return geometry;
  }, [print.width, print.height, mount.id, coherentLight, physicalArtwork]);
  useEffect(() => () => imageGeometry.dispose(), [imageGeometry]);
  const bronze = nearby ? accent : '#675039';
  return <group position={mount.position} userData={{mountId: mount.id, mountKind: mount.kind, anchorId: mount.anchorId}}>
    {!framedByCase && (batchFrame
      ? <StableBakedFrame mount={mount} color={bronze}/>
      : <MountSupport mount={mount} bronze={bronze}/>)}
    <group rotation={mount.rotation}>
      {!framedByCase && !batchFrame && museumMediaFrameParts(mount).map(({back, ...part}) => <MuseumBakedFramePart
        key={part.position.join(',')}
        mountId={mount.id}
        color={back ? MUSEUM_FRAME_BACK_COLOR : bronze}
        {...part}
      />)}
      <mesh position={[0, print.offsetY, MUSEUM_SCENE_IMAGE_PLANE_Z]} geometry={imageGeometry}
        userData={{studyAsset: textureState.status === 'ready' ? asset.id : undefined}}>
        {textureState.status === 'ready'
          ? physicalArtwork
            ? <MuseumPhysicalArtworkMaterial key="scene-physical" texture={textureState.texture}/>
            : <meshBasicMaterial key="scene-ready" map={textureState.texture} toneMapped={false} vertexColors={coherentLight}/>
          : textureState.status === 'failed'
            ? <MuseumFallbackMaterial
              key="scene-failed"
              title={asset.title}
              subtitle={asset.objectDate}
              accent={accent}
              planeWidth={print.width}
              planeHeight={print.height}
            />
            : isMuseumCoherentPilotEnabled()
              ? <MuseumDistantImageMaterial key="scene-preview" assetId={mount.assetId}/>
            : museumRenderExperiment() !== 'off'
              ? <primitive key="scene-loading" attach="material" object={preparedImageLoadingMaterial}/>
              : <meshBasicMaterial key="scene-loading" color={MUSEUM_SCENE_MEDIA_LOADING_COLOR} toneMapped={false}/>
        }
        {asset.id===cityAsset && !physicalArtwork && textureState.status==='ready' &&
          <MuseumCityDetail mountId={mount.id} width={print.width} height={print.height} lit={coherentLight}/>}
      </mesh>
    </group>
  </group>;
});
