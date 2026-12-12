export const SCENE_3D_PERF_CONFIG = {
  minPixelRatio: 1,
  maxPixelRatio: 1.5,
  shadowsEnabled: false,
  usesEnvironmentMap: false,
  lightCount: 2, // 1 AmbientLight + 1 DirectionalLight
  orbitControls: {
    enableDamping: true,
    dampingFactor: 0.08,
    autoRotate: false,
    enablePan: false,
    minDistance: 3.2,
    maxDistance: 8.8,
  },
  segments: {
    bodyCurve: 10,
    bodyBevel: 2,
    cabinCurve: 8,
    cabinBevel: 2,
    roofCurve: 8,
    roofBevel: 1,
    hoodWidth: 12,
    hoodHeight: 7,
    haunchWidth: 10,
    haunchHeight: 6,
    mirrorWidth: 8,
    mirrorHeight: 6,
    tireRadial: 16,
    sidewallTubular: 5,
    sidewallRadial: 16,
    barrelRadial: 14,
    rotorRadial: 14,
    rimTubular: 5,
    rimRadial: 16,
    hubRadial: 10,
    capRingTubular: 4,
    capRingRadial: 12,
    wheelWellRadial: 12,
    exhaustRadial: 10,
    floorRadial: 24,
    bayRingRadial: 28,
    hotspotSphere: 8,
    hotspotRing: 12,
  },
} as const;

export function computeEffectivePixelRatio(
  devicePixelRatio: number,
  isSoftwareGl: boolean
): number {
  if (isSoftwareGl) return SCENE_3D_PERF_CONFIG.minPixelRatio;
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  return Math.min(
    SCENE_3D_PERF_CONFIG.maxPixelRatio,
    Math.max(SCENE_3D_PERF_CONFIG.minPixelRatio, safeDpr)
  );
}
