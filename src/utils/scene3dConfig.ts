export type CarBodyStyle = 'coupe-hatch' | 'sedan' | 'suv-picape';
export type PaintFinishId = 'espelhado' | 'opaco';
export type CameraViewMode = 'exterior' | 'interior';

export interface PaintColorPreset {
  id: 'preto' | 'branco' | 'prata' | 'vermelho' | 'azul';
  label: string;
  hex: string;
  swatch: string;
}

export const PAINT_COLOR_PRESETS: PaintColorPreset[] = [
  { id: 'preto', label: 'Preto', hex: '#1e2330', swatch: '#18181b' },
  { id: 'branco', label: 'Branco', hex: '#edf2f7', swatch: '#f4f4f5' },
  { id: 'prata', label: 'Prata', hex: '#b4bfd0', swatch: '#cbd5e1' },
  { id: 'vermelho', label: 'Vermelho', hex: '#cc1d2c', swatch: '#dc2626' },
  { id: 'azul', label: 'Azul', hex: '#1d63e6', swatch: '#2563eb' },
];

export const PAINT_FINISH_PARAMS: Record<
  PaintFinishId,
  { label: string; shortLabel: string; metalness: number; roughness: number }
> = {
  espelhado: {
    label: 'Brilho Espelhado',
    shortLabel: 'Espelhado',
    metalness: 0.56,
    roughness: 0.12,
  },
  opaco: {
    label: 'Pintura Opaca',
    shortLabel: 'Opaca',
    metalness: 0.08,
    roughness: 0.78,
  },
};

export interface BodyStyleSpec {
  id: CarBodyStyle;
  label: string;
  shortLabel: string;
  hotspotYOffset: number;
  interiorCamPos: [number, number, number];
  interiorCamTarget: [number, number, number];
}

export const CAR_BODY_STYLES: BodyStyleSpec[] = [
  {
    id: 'coupe-hatch',
    label: 'Cupê / Hatch',
    shortLabel: 'Cupê/Hatch',
    hotspotYOffset: 0,
    interiorCamPos: [0.02, 1.15, -0.58],
    interiorCamTarget: [0, 0.94, 0.45],
  },
  {
    id: 'sedan',
    label: 'Sedan Executivo',
    shortLabel: 'Sedan',
    hotspotYOffset: 0.05,
    interiorCamPos: [0.02, 1.22, -0.62],
    interiorCamTarget: [0, 1.0, 0.48],
  },
  {
    id: 'suv-picape',
    label: 'SUV / Picape',
    shortLabel: 'SUV/Picape',
    hotspotYOffset: 0.2,
    interiorCamPos: [0.02, 1.44, -0.52],
    interiorCamTarget: [0, 1.2, 0.52],
  },
];

export interface InteriorHotspotDef {
  id: string;
  zoneId: string;
  label: string;
  shortLabel: string;
  pos3d: [number, number, number];
}

/** Dedicated clickable interior hotspots visible when camera enters the cabin */
export const INTERIOR_HOTSPOTS: InteriorHotspotDef[] = [
  {
    id: 'int-painel',
    zoneId: 'interior-painel',
    label: 'Painel, Multimídia e Ar',
    shortLabel: 'Painel & Multimídia',
    pos3d: [0, 0.96, 0.46],
  },
  {
    id: 'int-volante',
    zoneId: 'interior-painel',
    label: 'Volante e Comandos',
    shortLabel: 'Volante & Portas',
    pos3d: [-0.34, 0.98, 0.24],
  },
  {
    id: 'int-bancos',
    zoneId: 'bancos-couro',
    label: 'Bancos de Couro',
    shortLabel: 'Bancos de Couro',
    pos3d: [0.34, 0.86, -0.05],
  },
  {
    id: 'int-teto',
    zoneId: 'teto-estofado',
    label: 'Forro de Teto & Extratora',
    shortLabel: 'Teto & Estofados',
    pos3d: [0, 1.28, 0.06],
  },
];

export function getBodyStyleSpec(style: CarBodyStyle): BodyStyleSpec {
  return CAR_BODY_STYLES.find((s) => s.id === style) ?? CAR_BODY_STYLES[0];
}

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
