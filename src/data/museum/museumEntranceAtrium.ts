/** Render dimensions in entrance-local metres. This roof has no upper floor. */
export const MUSEUM_ATRIUM = {
  centerX: 0,
  centerZ: 4,
  radius: 10.6,
  soffit: 8.6,
  spring: 9.8,
  peak: 14.8,
  ribs: 32,
  glazingBars: [2.6, 4.35, 6.05, 7.59, 8.88, 9.9],
  sunSlope: 7 / 18,
  armillaryHeight: 6.05,
  horizonRadius: 2.52,
  galleryZ: 14,
  auditoriumZ: -21.6,
  listeningZ: -25.16,
  listeningY: 1.9,
  screenY: 2.23,
  screenZ: -15.98,
  screenWidth: 4.96,
  screenHeight: 2.79,
  screenReach: 10.5,
  stationStandOff: .01, // Clear the 7 mm joints between stone courses.
} as const;
