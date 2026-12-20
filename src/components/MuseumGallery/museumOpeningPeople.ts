import guide from '../../assets/museum/guide/guide.glb?url';
import female from '../../assets/museum/people/motion/female.glb?url';
import male from '../../assets/museum/people/motion/male.glb?url';
import reception from '../../assets/museum/people/models/Business_Female_01.glb?url';
import speaker from '../../assets/museum/people/models/Female_Adult_01.glb?url';
import listener from '../../assets/museum/people/models/Male_Adult_03.glb?url';

// Begin can precede the lazy canvas import. Start only the visible trio,
// handing the same promises to GLTFLoader even under a no-store server.
const opening = new Map<string, Promise<ArrayBuffer>>();

function warm(url: string) {
  if (opening.has(url)) return;
  const bytes = fetch(url).then(response => {
    if (!response.ok) throw new Error('Could not load ' + url);
    return response.arrayBuffer();
  });
  void bytes.catch(() => {}); // reported by the scene when consumed
  opening.set(url, bytes);
}

export function warmMuseumOpeningPeople() {
  for (const url of [female, male, speaker, listener, reception]) warm(url);
}

export function prepareGuide() {
  warm(guide);
}

export function takeGuide() {
  warm(guide);
  return takeMuseumOpeningPerson(guide)!;
}

export function takeMuseumOpeningPerson(url: string) {
  const bytes = opening.get(url);
  opening.delete(url);
  return bytes;
}
