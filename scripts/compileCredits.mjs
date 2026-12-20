import assert from 'node:assert/strict';
import {mkdir, readFile} from 'node:fs/promises';
import {build} from 'vite';
import {loadAppData} from './loadAppData.mjs';
import {
  generatedArtifactMatches,
  normalizeGeneratedArtifactEol,
  writeGeneratedArtifactIfChanged,
} from './generatedArtifactIntegrity.mjs';

const check = process.argv.includes('--check');
const read = async (file) => normalizeGeneratedArtifactEol(await readFile(file, 'utf8'));
const report = '.vite/licenses.json';

async function bundledPackages() {
  // In the release check, inspect the exact bundle that will go to Pages.
  if (check) return JSON.parse(await read(`dist/${report}`));
  const result = await build({logLevel: 'error', build: {write: false, copyPublicDir: false}});
  return JSON.parse(result.output.find((asset) => asset.fileName === report).source);
}

async function packageNotice({name, version, text}) {
  const key = `${name}@${version}`;
  // The npm tarball omits the license present in the matching source tag.
  if (!text && key === '@react-three/fiber@9.6.1') {
    text = await read('licenses/react-three-fiber-9.6.1.txt');
  }
  assert(text?.trim(), `Missing license text for ${key}. Review its upstream terms.`);
  return `${key}\n\n${normalizeGeneratedArtifactEol(text).trim()}`;
}

async function modelNotice() {
  // The Rocketbox GLBs carry the original license in their glTF metadata.
  const glb = await readFile('src/assets/museum/people/models/Business_Female_01.glb');
  const metadata = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)));
  const notice = metadata.asset.copyright;
  assert(notice?.includes('Copyright (c) 2020 Microsoft') && notice.includes('Permission is hereby granted'));
  return notice.trim();
}

function artworkRecord(asset, lineage) {
  const {id, title, creator, imageCreator, institution, attribution, derivativeNotice,
    sourcePageUrl, objectPageUrl, license, licenseUrl} = asset;
  assert(title && creator && attribution && license && sourcePageUrl, `Incomplete credit for ${id}`);
  const sources = new Set([sourcePageUrl, objectPageUrl, licenseUrl]);
  for (const source of lineage[id]?.knownAntecedents ?? []) sources.add(source.url);
  return [
    `${title} [${id}]`,
    `Work — ${creator}`,
    imageCreator && `Image — ${imageCreator}`,
    institution && `Collection — ${institution}`,
    `Credit — ${attribution}`,
    `Rights — ${license}`,
    derivativeNotice, ...sources,
  ].filter(Boolean).join('\n');
}

const packages = await bundledPackages();
assert(packages.length, 'No bundled package notices found.');
const {museumAssets} = await loadAppData();
const lineage = JSON.parse(await read('src/data/museum/museumGeneratedAssetLineage.json')).assets;
const records = museumAssets.map((asset) => artworkRecord(asset, lineage)).sort();
assert(records.length, 'No artwork credits found.');

const notices = [
  'Philosophy Atlas and Philosophy Museum\nThird-party notices',
  await read('licenses/media.txt'),
  await modelNotice(),
  await read('src/assets/museum/people/models/conversion-license.txt'),
  await read('licenses/map-notice.txt'),
  await read('licenses/gfdl-1.2.txt'),
  'Software distributed with the museum\n====================================',
  ...await Promise.all(packages.map(packageNotice)),
  await read('licenses/bundled-code.txt'),
].map((part) => part.trimEnd()).join('\n\n\n');

const artwork = `Philosophy Atlas and Philosophy Museum
Artwork credits

Search by title, creator or the identifier in brackets. These records cover
the collection images, including smaller copies used in gallery previews.
Some images appear at multiple stops. Images have been resized and encoded
for display. Individual records describe additional changes where known.

Each work retains its own terms. Adaptations of ShareAlike works are made
available under the same license as the source work. Where the record
reports uncertainty, check with the source before reusing the image.
See notices.txt for additional detail views and the full map license.

${records.join('\n\n')}`;

const files = {
  'terms.txt': await read('LICENSE'),
  // Static servers may omit the charset for plain text. Mark these as UTF-8.
  'notices.txt': '\uFEFF' + notices + '\n',
  'artwork.txt': '\uFEFF' + artwork + '\n',
};

if (!check) await mkdir('public/credits', {recursive: true});
for (const [name, content] of Object.entries(files)) {
  if (check) {
    assert(generatedArtifactMatches(await read(`dist/credits/${name}`), content),
      `Stale ${name}. Review source changes and run npm run compile:credits before rebuilding.`);
  } else {
    await writeGeneratedArtifactIfChanged(`public/credits/${name}`, content);
  }
}
console.log(`Credits ${check ? 'verified' : 'compiled'} for ${records.length} images and ${packages.length} bundled packages.`);
