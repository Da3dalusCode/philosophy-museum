import cloudsUrl from '../../data/museum/atriumClouds.webp';
import atlasUrl from '../../data/museum/distantArt.webp';

// The renderer chunk and these two images are independent. Hand the decoded
// images to the existing GPU owners if ready, without gating a slow network.
let opening: Map<string, HTMLImageElement> | undefined;

export function warmMuseumOpeningImages() {
  const images = new Map<string, HTMLImageElement>();
  opening = images;
  for (const url of [atlasUrl, cloudsUrl]) {
    const image = new Image();
    image.src = url;
    images.set(url, image);
    void image.decode?.().catch(() => {}); // normal loaders retain their fallbacks
  }
  return () => {
    if (opening === images) opening = undefined;
  };
}

export function museumOpeningImage(url: string) {
  const image = opening?.get(url);
  return image?.complete && image.naturalWidth ? image : undefined;
}
