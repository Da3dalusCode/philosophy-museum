import {createContext, useContext, useLayoutEffect} from 'react';
import type {MuseumAssetId} from '../../data/museum/museumAssetTypes';

// One set per mounted hall, including hidden retained installations. A
// duplicate asset may have more than one physical plane pending at once.
export type MuseumPendingMedia = Map<symbol, MuseumAssetId>;
export const MuseumMediaReadiness = createContext<MuseumPendingMedia | undefined>(undefined);

export function useMuseumPendingMedia(assetId: MuseumAssetId, loading: boolean) {
  const pending = useContext(MuseumMediaReadiness);
  useLayoutEffect(() => {
    if (!loading || !pending) return;
    const mount = Symbol();
    pending.set(mount, assetId);
    // Loading ends when the mapped image or fallback material has committed.
    return () => {pending.delete(mount);};
  }, [assetId, loading, pending]);
}
