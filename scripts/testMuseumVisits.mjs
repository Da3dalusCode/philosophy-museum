// Run one test at a time. Keep ffmpeg optional for a quick local check.
import {spawnSync} from 'node:child_process';

const options = process.argv.slice(2);
if (options.some(flag => !['--timings','--decode'].includes(flag))) {
  throw new Error('Supported options are --timings and --decode');
}
for (const name of [
  'testMuseumVoiceQueue',
  'testMuseumNarrationTiming',
  'validateMuseumLongVisits',
  'testMuseumLongVisitGestures',
  'testMuseumGuideMotion',
  'validateMuseumLongVisitPaths',
  'validateMuseumLongVisitRooms',
  'testMuseumGiantsParty',
  'checkVisitAudience',
  'checkVisitCamera',
  'validateMuseumLongVisitDisplays',
  'validateRaphaelDetail',
  'testMuseumMotionPressure',
  'testMuseumMovementSteps',
  'validateMuseumVisitorRoutes',
]) {
  console.log('Running', name);
  const flags = name === 'validateMuseumLongVisits' ? options : [];
  const result = spawnSync(process.execPath, ['scripts/'+name+'.mjs', ...flags], {stdio:'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
