import {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {useThree} from '@react-three/fiber';
import {CompressedTexture, LinearFilter, PlaneGeometry, RGB_S3TC_DXT1_Format, SRGBColorSpace, Texture} from 'three';
import {decodedTextureBytes} from '../../data/museum/museumTexturePolicy';
import type {DocentSession} from './museumDocentSession';
import {applyMuseumCoherentMediaLighting} from './museumCoherentLighting';
import {cityInk, cityLetterBytes, makeCityLettering} from './museumCityLettering';
import blocks from '../../assets/museum/ideal-city-detail.bc1?url';
import url from '../../assets/museum/ideal-city-detail.webp?url';

export const cityAsset = 'plato-republic-justice-ideal-city';
// With the Roman gallery already visible through the next door the
// ordinary budget can have just 498,522 bytes left. Charge the larger of
// the two formats plus the single-channel lettering sheet.
const compressed = {width:1600,height:580,bytes:400*145*8};
const fallback = {width:576,height:208,mipmaps:false};
export const cityBytes = Math.max(compressed.bytes,decodedTextureBytes(fallback)) + cityLetterBytes;
export const CityDetailBudget = createContext(false);

export function cityReservation(session: DocentSession|undefined) {
  if (session?.tour.id !== 'giants') return 0;
  const {index,phase} = session.get();
  if (session.tour.stops[index-1]?.id !== 'plato-republic' || phase === 'walking' || phase === 'aside') return 0;
  return cityBytes;
}

// The city occupies only 260 pixels across in the ordinary walk-through
// texture. Register the original Walters photograph within its gold rule.
// Leave the complete base print behind it throughout the visit.
export function MuseumCityDetail({width,height,mountId,lit}: {
  width: number; height: number; mountId: string; lit: boolean;
}) {
  const admitted = useContext(CityDetailBudget);
  const {gl,invalidate} = useThree();
  const [map,setMap] = useState<Texture>();
  const lettering=useMemo(()=>admitted ? makeCityLettering(width,height,mountId,lit) : undefined,
    [admitted,width,height,mountId,lit]);
  useEffect(()=>()=>{
    lettering?.geometry.dispose();
    lettering?.map.dispose();
  },[lettering]);
  const geometry = useMemo(()=>{
    const tile = new PlaneGeometry(width*522/720,height*192/960,8,4);
    tile.translate(0,height*(.5-778/960),.001);
    if (lit) applyMuseumCoherentMediaLighting(tile,mountId);
    return tile;
  },[width,height,mountId,lit]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  useEffect(()=>{
    if (!admitted) return;
    const request = new AbortController();
    const {signal} = request;
    let texture: Texture | undefined;
    let bitmap: ImageBitmap | undefined;
    const timeout = window.setTimeout(()=>request.abort(),8000);
    async function load() {
      const native = gl.extensions.has('WEBGL_compressed_texture_s3tc_srgb');
      const src = native ? blocks : url;
      const response = await fetch(src,{signal});
      if (!response.ok) return;
      if (native) {
        const {width,height,bytes} = compressed;
        const data = new Uint8Array(await response.arrayBuffer());
        if (signal.aborted || data.length!==bytes) return;
        texture = new CompressedTexture([{width,height,data}],width,height,RGB_S3TC_DXT1_Format);
      } else {
        const {width,height} = fallback;
        bitmap = await createImageBitmap(await response.blob(),{
          imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none',
          resizeWidth:width,resizeHeight:height,resizeQuality:'high',
        });
        if (signal.aborted || bitmap.width!==width || bitmap.height!==height) {
          bitmap.close();
          return;
        }
        texture = new Texture(bitmap);
      }
      texture.name = src;
      texture.generateMipmaps = false;
      texture.minFilter = LinearFilter;
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = Math.min(4,gl.capabilities.getMaxAnisotropy());
      texture.needsUpdate = true;
      gl.initTexture(texture);
      setMap(texture);
      invalidate();
    }
    void load().catch(()=>{ /* A missing detail leaves the original print in place. */ })
      .finally(()=>clearTimeout(timeout));
    return ()=>{
      clearTimeout(timeout);
      request.abort();
      if (texture) {
        setMap(undefined);
        texture.dispose();
        bitmap?.close();
      }
    };
  },[admitted,gl,invalidate]);
  if (!lettering) return null;
  return <>
    {map && <mesh name="The Ideal City · Walters 37.677" geometry={geometry} raycast={()=>{}}>
      <meshBasicMaterial map={map} vertexColors={lit} toneMapped={false}/>
    </mesh>}
    <mesh name="Justice and The Ideal City · captions" geometry={lettering.geometry} raycast={()=>{}}>
      <meshBasicMaterial map={lettering.map} vertexColors={lit} toneMapped={false} {...cityInk}/>
    </mesh>
  </>;
}
