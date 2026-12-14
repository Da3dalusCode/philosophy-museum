import {MUSEUM_ATRIUM_PLANTS} from '../../data/museum/museumAtriumPlants';
import {MUSEUM_ATRIUM} from '../../data/museum/museumEntranceAtrium';
import type {MuseumBounds} from '../../data/museum/museumWorldTypes';

// Baked once into the existing entrance albedo. A tight contact at the foot
// spreads into a soft canopy shadow on the side away from the glass.
export function drawAtriumPlantShadows(ctx: CanvasRenderingContext2D, bounds: MuseumBounds) {
  const sx = ctx.canvas.width / (bounds.maxX - bounds.minX);
  const sz = ctx.canvas.height / (bounds.maxZ - bounds.minZ);
  for (const {center: {x, z}} of MUSEUM_ATRIUM_PLANTS) {
    ctx.save();
    ctx.scale(sx, sz);
    ctx.translate(x - bounds.minX, z - bounds.minZ);
    const foot = ctx.createRadialGradient(0, 0, .29, 0, 0, .99);
    foot.addColorStop(0, 'rgba(15, 10, 4, .8)');
    foot.addColorStop(.12, 'rgba(15, 10, 4, .45)');
    foot.addColorStop(.5, 'rgba(15, 10, 4, .14)');
    foot.addColorStop(1, 'rgba(15, 10, 4, 0)');
    ctx.fillStyle = foot;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.rotate(Math.atan2(z - MUSEUM_ATRIUM.centerZ, x - MUSEUM_ATRIUM.centerX));
    ctx.scale(1.6, 1);
    const canopy = ctx.createRadialGradient(.45, 0, 0, .45, 0, 1.2);
    canopy.addColorStop(0, 'rgba(12, 11, 8, .24)');
    canopy.addColorStop(1, 'rgba(12, 11, 8, 0)');
    ctx.fillStyle = canopy;
    ctx.fillRect(-.75, -1.2, 2.4, 2.4);
    ctx.restore();
  }
}
