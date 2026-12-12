import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RotateCcw, Sparkles, Eye, Car } from 'lucide-react';
import { CarMapZone } from '../../data/workshopData';
import {
  CAR_BODY_STYLES,
  CameraViewMode,
  CarBodyStyle,
  INTERIOR_HOTSPOTS,
  PAINT_COLOR_PRESETS,
  PAINT_FINISH_PARAMS,
  PaintColorPreset,
  PaintFinishId,
  SCENE_3D_PERF_CONFIG,
  computeEffectivePixelRatio,
  getBodyStyleSpec,
} from '../../utils/scene3dConfig';

interface SportsCoupe3DProps {
  zones: CarMapZone[];
  selectedZoneId: string;
  onSelectZone: (zone: CarMapZone) => void;
  workshopMode?: boolean;
}

const DEFAULT_CAM_POS = new THREE.Vector3(4.35, 1.82, 4.15);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.54, 0.02);

// Pre-allocated scratch math helpers (zero GC inside render/pointer loops)
const _projVec = new THREE.Vector3();
const _ndcVec = new THREE.Vector2();
const _prevCamPos = new THREE.Vector3();
const _prevCamQuat = new THREE.Quaternion();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function createStudioFloorTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0e1119';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
  ctx.lineWidth = 1.5;
  const step = size / 4;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 128, 12, 64, 128, 62);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
  grad.addColorStop(0.62, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.86, 'rgba(0, 0, 0, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface SharedCarMaterials {
  paintMat: THREE.MeshStandardMaterial;
  carbonTrimMat: THREE.MeshStandardMaterial;
  glossBlackMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  ledWhiteMat: THREE.MeshBasicMaterial;
  ledRedMat: THREE.MeshBasicMaterial;
  amberLedMat: THREE.MeshBasicMaterial;
  seatLeatherMat: THREE.MeshStandardMaterial;
  dashMat: THREE.MeshStandardMaterial;
  screenMat: THREE.MeshBasicMaterial;
  headlinerMat: THREE.MeshStandardMaterial;
}

interface SharedWheelAssets {
  tireGeo: THREE.CylinderGeometry;
  sidewallGeo: THREE.TorusGeometry;
  barrelGeo: THREE.CylinderGeometry;
  backingGeo: THREE.CylinderGeometry;
  rotorGeo: THREE.CylinderGeometry;
  caliperGeo: THREE.BoxGeometry;
  rimRingGeo: THREE.TorusGeometry;
  spokeGeo: THREE.BoxGeometry;
  hubGeo: THREE.CylinderGeometry;
  hubCapGeo: THREE.CylinderGeometry;
  capRingGeo: THREE.TorusGeometry;
  tireMat: THREE.MeshStandardMaterial;
  barrelMat: THREE.MeshStandardMaterial;
  backingMat: THREE.MeshBasicMaterial;
  rotorMat: THREE.MeshStandardMaterial;
  caliperMat: THREE.MeshStandardMaterial;
  alloyMat: THREE.MeshStandardMaterial;
  hubCapMat: THREE.MeshStandardMaterial;
  capRingMat: THREE.MeshBasicMaterial;
}

function createSharedWheelAssets(): SharedWheelAssets {
  const seg = SCENE_3D_PERF_CONFIG.segments;
  const tireRadius = 0.355;
  const tireWidth = 0.27;

  return {
    tireGeo: new THREE.CylinderGeometry(tireRadius, tireRadius, tireWidth * 0.84, seg.tireRadial),
    sidewallGeo: new THREE.TorusGeometry(
      tireRadius - 0.048,
      0.052,
      seg.sidewallTubular,
      seg.sidewallRadial
    ),
    barrelGeo: new THREE.CylinderGeometry(0.268, 0.268, tireWidth * 0.86, seg.barrelRadial, 1, true),
    backingGeo: new THREE.CylinderGeometry(0.255, 0.255, 0.02, seg.wheelWellRadial),
    rotorGeo: new THREE.CylinderGeometry(0.215, 0.215, 0.024, seg.rotorRadial),
    caliperGeo: new THREE.BoxGeometry(0.068, 0.145, 0.092),
    rimRingGeo: new THREE.TorusGeometry(0.262, 0.019, seg.rimTubular, seg.rimRadial),
    spokeGeo: new THREE.BoxGeometry(0.024, 0.235, 0.024),
    hubGeo: new THREE.CylinderGeometry(0.072, 0.078, 0.045, seg.hubRadial),
    hubCapGeo: new THREE.CylinderGeometry(0.044, 0.044, 0.055, seg.hubRadial),
    capRingGeo: new THREE.TorusGeometry(0.045, 0.007, seg.capRingTubular, seg.capRingRadial),

    tireMat: new THREE.MeshStandardMaterial({
      color: '#1b1e26',
      roughness: 0.86,
      metalness: 0.05,
    }),
    barrelMat: new THREE.MeshStandardMaterial({
      color: '#1b202b',
      metalness: 0.3,
      roughness: 0.4,
      side: THREE.DoubleSide,
    }),
    backingMat: new THREE.MeshBasicMaterial({ color: '#090b10' }),
    rotorMat: new THREE.MeshStandardMaterial({
      color: '#aeb8c7',
      metalness: 0.35,
      roughness: 0.3,
    }),
    caliperMat: new THREE.MeshStandardMaterial({
      color: '#ef233c',
      emissive: '#7f1d1d',
      emissiveIntensity: 0.3,
      metalness: 0.25,
      roughness: 0.26,
    }),
    alloyMat: new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      metalness: 0.38,
      roughness: 0.2,
    }),
    hubCapMat: new THREE.MeshStandardMaterial({
      color: '#172033',
      metalness: 0.25,
      roughness: 0.3,
    }),
    capRingMat: new THREE.MeshBasicMaterial({ color: '#3b82f6' }),
  };
}

function buildSportWheel(
  side: 'left' | 'right',
  assets: SharedWheelAssets,
  scale = 1
): THREE.Group {
  const wheelGroup = new THREE.Group();
  const tireWidth = 0.27;
  const sign = side === 'right' ? 1 : -1;

  const tireCyl = new THREE.Mesh(assets.tireGeo, assets.tireMat);
  tireCyl.rotation.z = Math.PI / 2;
  wheelGroup.add(tireCyl);

  const outerSidewall = new THREE.Mesh(assets.sidewallGeo, assets.tireMat);
  outerSidewall.rotation.y = Math.PI / 2;
  outerSidewall.position.x = sign * (tireWidth * 0.32);
  wheelGroup.add(outerSidewall);

  const innerSidewall = new THREE.Mesh(assets.sidewallGeo, assets.tireMat);
  innerSidewall.rotation.y = Math.PI / 2;
  innerSidewall.position.x = -sign * (tireWidth * 0.32);
  wheelGroup.add(innerSidewall);

  const barrel = new THREE.Mesh(assets.barrelGeo, assets.barrelMat);
  barrel.rotation.z = Math.PI / 2;
  wheelGroup.add(barrel);

  const backing = new THREE.Mesh(assets.backingGeo, assets.backingMat);
  backing.rotation.z = Math.PI / 2;
  backing.position.x = -sign * 0.07;
  wheelGroup.add(backing);

  const rotor = new THREE.Mesh(assets.rotorGeo, assets.rotorMat);
  rotor.rotation.z = Math.PI / 2;
  rotor.position.x = sign * 0.025;
  wheelGroup.add(rotor);

  const caliper = new THREE.Mesh(assets.caliperGeo, assets.caliperMat);
  caliper.position.set(sign * 0.055, 0.055, -0.142);
  caliper.rotation.x = 0.35;
  wheelGroup.add(caliper);

  const rimRing = new THREE.Mesh(assets.rimRingGeo, assets.alloyMat);
  rimRing.rotation.y = Math.PI / 2;
  rimRing.position.x = sign * (tireWidth * 0.44);
  wheelGroup.add(rimRing);

  const spokeCount = 5;
  for (let i = 0; i < spokeCount; i++) {
    const baseAngle = (i / spokeCount) * Math.PI * 2;
    for (const spread of [-0.15, 0.15]) {
      const spoke = new THREE.Mesh(assets.spokeGeo, assets.alloyMat);
      const a = baseAngle + spread;
      const r = 0.145;
      spoke.position.set(sign * (tireWidth * 0.39), Math.cos(a) * r, Math.sin(a) * r);
      spoke.rotation.x = -(baseAngle + spread * 1.4);
      wheelGroup.add(spoke);
    }
  }

  const hub = new THREE.Mesh(assets.hubGeo, assets.alloyMat);
  hub.rotation.z = Math.PI / 2;
  hub.position.x = sign * (tireWidth * 0.38);
  wheelGroup.add(hub);

  const hubCap = new THREE.Mesh(assets.hubCapGeo, assets.hubCapMat);
  hubCap.rotation.z = Math.PI / 2;
  hubCap.position.x = sign * (tireWidth * 0.4);
  wheelGroup.add(hubCap);

  const capRing = new THREE.Mesh(assets.capRingGeo, assets.capRingMat);
  capRing.rotation.y = Math.PI / 2;
  capRing.position.x = sign * (tireWidth * 0.47);
  wheelGroup.add(capRing);

  if (scale !== 1) {
    wheelGroup.scale.setScalar(scale);
  }
  return wheelGroup;
}

/**
 * Shared detailed interior cockpit (dashboard, multimedia screen, gauges, steering wheel, seats, headliner dome).
 * Designed to look sharp and recognizable during Interior View while staying super low-poly.
 */
function buildDetailedInterior(mats: SharedCarMaterials, yOffset: number): THREE.Group {
  const cabin = new THREE.Group();
  cabin.position.y = yOffset;

  // Floor carpet & center console tunnel
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.05, 1.55), mats.dashMat);
  floor.position.set(0, 0.46, -0.05);
  cabin.add(floor);

  const consoleTunnel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 1.15), mats.carbonTrimMat);
  consoleTunnel.position.set(0, 0.62, 0.02);
  cabin.add(consoleTunnel);

  // Sculpted Dashboard + Gloss Black trim strip
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.26, 0.42), mats.dashMat);
  dash.position.set(0, 0.88, 0.56);
  cabin.add(dash);

  const dashTrim = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.045, 0.06), mats.glossBlackMat);
  dashTrim.position.set(0, 0.93, 0.36);
  cabin.add(dashTrim);

  // Center Multimedia Touchscreen (glowing subtle blue/cyan UI)
  const screenBezel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.17, 0.03), mats.glossBlackMat);
  screenBezel.position.set(0, 1.01, 0.41);
  screenBezel.rotation.x = -0.14;
  cabin.add(screenBezel);

  const screenPanel = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.14, 0.01), mats.screenMat);
  screenPanel.position.set(0, 1.01, 0.39);
  screenPanel.rotation.x = -0.14;
  cabin.add(screenPanel);

  // Digital Instrument Cluster behind steering wheel
  const gaugePanel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.02), mats.screenMat);
  gaugePanel.position.set(-0.34, 0.99, 0.42);
  gaugePanel.rotation.x = -0.18;
  cabin.add(gaugePanel);

  // Steering Wheel (flat-bottom sport wheel)
  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 6, 14), mats.seatLeatherMat);
  steeringWheel.position.set(-0.34, 0.96, 0.22);
  steeringWheel.rotation.x = 0.32;
  cabin.add(steeringWheel);

  const steeringHub = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 10), mats.glossBlackMat);
  steeringHub.rotation.x = Math.PI / 2 + 0.32;
  steeringHub.position.set(-0.34, 0.96, 0.22);
  cabin.add(steeringHub);

  // Front Sport Seats (cushion + backrest + headrest)
  const cushionGeo = new THREE.BoxGeometry(0.42, 0.12, 0.46);
  const seatBackGeo = new THREE.BoxGeometry(0.4, 0.56, 0.12);
  const headrestGeo = new THREE.BoxGeometry(0.2, 0.16, 0.09);

  for (const sx of [-0.34, 0.34]) {
    const cushion = new THREE.Mesh(cushionGeo, mats.seatLeatherMat);
    cushion.position.set(sx, 0.62, -0.04);
    cabin.add(cushion);

    const seatBack = new THREE.Mesh(seatBackGeo, mats.seatLeatherMat);
    seatBack.position.set(sx, 0.92, -0.26);
    seatBack.rotation.x = -0.2;
    cabin.add(seatBack);

    const headrest = new THREE.Mesh(headrestGeo, mats.seatLeatherMat);
    headrest.position.set(sx, 1.21, -0.33);
    cabin.add(headrest);
  }

  // Soft interior headliner panel + cabin dome LED
  const headliner = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.03, 1.02), mats.headlinerMat);
  headliner.position.set(0, 1.32, -0.14);
  cabin.add(headliner);

  const domeLed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.08), mats.ledWhiteMat);
  domeLed.position.set(0, 1.3, 0.12);
  cabin.add(domeLed);

  return cabin;
}

function buildSportsCoupe(
  mats: SharedCarMaterials,
  wheelAssets: SharedWheelAssets
): THREE.Group {
  const seg = SCENE_3D_PERF_CONFIG.segments;
  const car = new THREE.Group();

  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.12, 0.24);
  bodyShape.lineTo(2.08, 0.21);
  bodyShape.bezierCurveTo(2.24, 0.26, 2.28, 0.38, 2.18, 0.51);
  bodyShape.bezierCurveTo(2.04, 0.67, 1.72, 0.77, 1.32, 0.83);
  bodyShape.bezierCurveTo(0.98, 0.88, 0.76, 0.9, 0.52, 0.9);
  bodyShape.bezierCurveTo(0.1, 0.91, -0.38, 0.91, -0.84, 0.94);
  bodyShape.bezierCurveTo(-1.26, 0.97, -1.68, 0.98, -2.02, 0.93);
  bodyShape.quadraticCurveTo(-2.17, 0.9, -2.19, 0.7);
  bodyShape.quadraticCurveTo(-2.21, 0.45, -2.12, 0.24);

  const lowerBodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.46,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.1,
    bevelSegments: seg.bodyBevel,
    curveSegments: seg.bodyCurve,
  });
  lowerBodyGeo.rotateY(-Math.PI / 2);
  lowerBodyGeo.translate(0.73, 0, 0);
  car.add(new THREE.Mesh(lowerBodyGeo, mats.paintMat));

  const hoodGeo = new THREE.SphereGeometry(0.92, seg.hoodWidth, seg.hoodHeight);
  hoodGeo.scale(0.84, 0.16, 1.08);
  const hoodDome = new THREE.Mesh(hoodGeo, mats.paintMat);
  hoodDome.position.set(0, 0.77, 1.28);
  hoodDome.rotation.x = 0.12;
  car.add(hoodDome);

  const noseCapGeo = new THREE.SphereGeometry(0.82, seg.hoodWidth, seg.hoodHeight);
  noseCapGeo.scale(1.04, 0.34, 0.62);
  const noseCap = new THREE.Mesh(noseCapGeo, mats.paintMat);
  noseCap.position.set(0, 0.46, 1.92);
  car.add(noseCap);

  const rearHaunchGeo = new THREE.SphereGeometry(0.56, seg.haunchWidth, seg.haunchHeight);
  rearHaunchGeo.scale(0.38, 0.44, 1.22);
  const frontArchGeo = new THREE.SphereGeometry(0.52, seg.haunchWidth, seg.haunchHeight);
  frontArchGeo.scale(0.32, 0.36, 1.06);
  const sideVentGeo = new THREE.BoxGeometry(0.05, 0.24, 0.46);

  for (const side of [-1, 1]) {
    const rearHaunch = new THREE.Mesh(rearHaunchGeo, mats.paintMat);
    rearHaunch.position.set(side * 0.84, 0.76, -1.24);
    car.add(rearHaunch);

    const frontArch = new THREE.Mesh(frontArchGeo, mats.paintMat);
    frontArch.position.set(side * 0.82, 0.7, 1.34);
    car.add(frontArch);

    const sideVent = new THREE.Mesh(sideVentGeo, mats.glossBlackMat);
    sideVent.position.set(side * 0.88, 0.56, 0.62);
    sideVent.rotation.y = side * 0.08;
    car.add(sideVent);
  }

  const archWellGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.24, seg.wheelWellRadial);
  const archWellMat = new THREE.MeshBasicMaterial({ color: '#05060a' });
  const wheelCoords: [number, number, 'left' | 'right'][] = [
    [0.93, 1.36, 'right'],
    [-0.93, 1.36, 'left'],
    [0.95, -1.3, 'right'],
    [-0.95, -1.3, 'left'],
  ];
  for (const [wx, wz, side] of wheelCoords) {
    const well = new THREE.Mesh(archWellGeo, archWellMat);
    well.rotation.z = Math.PI / 2;
    well.position.set(wx * 0.72, 0.37, wz);
    car.add(well);

    const wheel = buildSportWheel(side, wheelAssets, 1);
    wheel.position.set(wx, 0.355, wz);
    car.add(wheel);
  }

  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.7, 0.89);
  cabinShape.lineTo(0.8, 0.86);
  cabinShape.bezierCurveTo(0.5, 1.16, 0.24, 1.34, -0.06, 1.37);
  cabinShape.bezierCurveTo(-0.4, 1.4, -0.82, 1.35, -1.2, 1.18);
  cabinShape.bezierCurveTo(-1.46, 1.06, -1.62, 0.96, -1.7, 0.89);

  const glassCabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.18,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.06,
    bevelSegments: seg.cabinBevel,
    curveSegments: seg.cabinCurve,
  });
  glassCabinGeo.rotateY(-Math.PI / 2);
  glassCabinGeo.translate(0.59, 0, 0);
  car.add(new THREE.Mesh(glassCabinGeo, mats.glassMat));

  const roofCapShape = new THREE.Shape();
  roofCapShape.moveTo(-1.16, 1.18);
  roofCapShape.bezierCurveTo(-0.78, 1.37, -0.36, 1.42, 0.02, 1.38);
  roofCapShape.lineTo(0.14, 1.31);
  roofCapShape.bezierCurveTo(-0.3, 1.34, -0.72, 1.29, -1.08, 1.13);
  roofCapShape.closePath();

  const roofCapGeo = new THREE.ExtrudeGeometry(roofCapShape, {
    depth: 1.12,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.04,
    bevelSegments: seg.roofBevel,
    curveSegments: seg.roofCurve,
  });
  roofCapGeo.rotateY(-Math.PI / 2);
  roofCapGeo.translate(0.56, 0.015, 0);
  car.add(new THREE.Mesh(roofCapGeo, mats.paintMat));

  const panoGlass = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.025, 0.72), mats.glossBlackMat);
  panoGlass.position.set(0, 1.39, -0.28);
  panoGlass.rotation.x = 0.07;
  car.add(panoGlass);

  // Detailed cockpit interior
  car.add(buildDetailedInterior(mats, 0));

  // Front aero & LED headlights
  const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.045, 0.34), mats.carbonTrimMat);
  frontSplitter.position.set(0, 0.17, 2.15);
  car.add(frontSplitter);

  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 0.14), mats.glossBlackMat);
  frontGrille.position.set(0, 0.32, 2.26);
  car.add(frontGrille);

  const housingGeo = new THREE.BoxGeometry(0.42, 0.11, 0.24);
  const drlMainGeo = new THREE.BoxGeometry(0.38, 0.028, 0.045);
  const drlBrowGeo = new THREE.BoxGeometry(0.24, 0.022, 0.045);
  const projGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.045, 8);

  for (const side of [-1, 1]) {
    const housing = new THREE.Mesh(housingGeo, mats.glossBlackMat);
    housing.position.set(side * 0.62, 0.57, 2.12);
    housing.rotation.y = side * 0.32;
    housing.rotation.x = 0.14;
    car.add(housing);

    const drlMain = new THREE.Mesh(drlMainGeo, mats.ledWhiteMat);
    drlMain.position.set(side * 0.64, 0.55, 2.22);
    drlMain.rotation.y = side * 0.34;
    drlMain.rotation.z = side * 0.1;
    car.add(drlMain);

    const drlBrow = new THREE.Mesh(drlBrowGeo, mats.ledWhiteMat);
    drlBrow.position.set(side * 0.69, 0.61, 2.18);
    drlBrow.rotation.y = side * 0.34;
    drlBrow.rotation.z = -side * 0.08;
    car.add(drlBrow);

    const proj = new THREE.Mesh(projGeo, mats.ledWhiteMat);
    proj.rotation.x = Math.PI / 2;
    proj.position.set(side * 0.6, 0.58, 2.21);
    car.add(proj);
  }

  const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.015, 10), mats.chromeMat);
  emblem.position.set(0, 0.62, 2.18);
  emblem.rotation.x = 0.38;
  car.add(emblem);

  // Rear fascia, taillight bar, diffuser & quad exhaust
  const rearFascia = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 0.12), mats.glossBlackMat);
  rearFascia.position.set(0, 0.74, -2.2);
  car.add(rearFascia);

  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.036, 0.05), mats.ledRedMat);
  tailBar.position.set(0, 0.75, -2.25);
  car.add(tailBar);

  const tailWingGeo = new THREE.BoxGeometry(0.34, 0.044, 0.055);
  for (const side of [-1, 1]) {
    const tailWing = new THREE.Mesh(tailWingGeo, mats.ledRedMat);
    tailWing.position.set(side * 0.65, 0.79, -2.24);
    tailWing.rotation.y = -side * 0.18;
    car.add(tailWing);
  }

  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.036, 0.18), mats.glossBlackMat);
  spoiler.position.set(0, 0.96, -2.14);
  spoiler.rotation.x = 0.22;
  car.add(spoiler);

  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.2, 0.24), mats.carbonTrimMat);
  diffuser.position.set(0, 0.25, -2.15);
  car.add(diffuser);

  const finGeo = new THREE.BoxGeometry(0.024, 0.16, 0.22);
  for (const fx of [-0.36, -0.12, 0.12, 0.36]) {
    const fin = new THREE.Mesh(finGeo, mats.glossBlackMat);
    fin.position.set(fx, 0.23, -2.2);
    car.add(fin);
  }

  const exhaustGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.14, seg.exhaustRadial, 1, true);
  for (const ex of [-0.6, -0.48, 0.48, 0.6]) {
    const tip = new THREE.Mesh(exhaustGeo, mats.chromeMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(ex, 0.23, -2.26);
    car.add(tip);
  }

  const skirtGeo = new THREE.BoxGeometry(0.11, 0.06, 1.94);
  const stalkGeo = new THREE.BoxGeometry(0.14, 0.034, 0.065);
  const mirrorCapGeo = new THREE.SphereGeometry(0.088, seg.mirrorWidth, seg.mirrorHeight);
  const ledTurnGeo = new THREE.BoxGeometry(0.1, 0.014, 0.018);

  for (const side of [-1, 1]) {
    const skirt = new THREE.Mesh(skirtGeo, mats.carbonTrimMat);
    skirt.position.set(side * 0.89, 0.19, 0.02);
    car.add(skirt);

    const mirrorGroup = new THREE.Group();
    const stalk = new THREE.Mesh(stalkGeo, mats.glossBlackMat);
    stalk.position.set(side * 0.05, 0, 0);
    stalk.rotation.z = side * 0.22;
    mirrorGroup.add(stalk);

    const cap = new THREE.Mesh(mirrorCapGeo, mats.paintMat);
    cap.scale.set(1.25, 0.62, 0.78);
    cap.position.set(side * 0.14, 0.03, -0.01);
    mirrorGroup.add(cap);

    const ledTurn = new THREE.Mesh(ledTurnGeo, mats.amberLedMat);
    ledTurn.position.set(side * 0.15, 0.028, 0.056);
    mirrorGroup.add(ledTurn);

    mirrorGroup.position.set(side * 0.8, 0.94, 0.48);
    car.add(mirrorGroup);
  }

  const underbody = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 4.05), mats.carbonTrimMat);
  underbody.position.set(0, 0.19, 0);
  car.add(underbody);

  return car;
}

/**
 * Executive 4-door Sedan silhouette (longer wheelbase, defined 3-box trunk deck, upright C-pillar).
 */
function buildSedanBody(
  mats: SharedCarMaterials,
  wheelAssets: SharedWheelAssets
): THREE.Group {
  const seg = SCENE_3D_PERF_CONFIG.segments;
  const car = new THREE.Group();

  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.35, 0.28);
  bodyShape.lineTo(2.26, 0.26);
  bodyShape.bezierCurveTo(2.4, 0.34, 2.42, 0.56, 2.28, 0.72);
  bodyShape.bezierCurveTo(2.05, 0.86, 1.56, 0.92, 1.05, 0.95);
  bodyShape.lineTo(-1.38, 0.96);
  bodyShape.lineTo(-2.22, 0.94);
  bodyShape.quadraticCurveTo(-2.4, 0.88, -2.4, 0.64);
  bodyShape.quadraticCurveTo(-2.4, 0.4, -2.35, 0.28);

  const lowerBodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.54,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.08,
    bevelSegments: seg.bodyBevel,
    curveSegments: seg.bodyCurve,
  });
  lowerBodyGeo.rotateY(-Math.PI / 2);
  lowerBodyGeo.translate(0.77, 0, 0);
  car.add(new THREE.Mesh(lowerBodyGeo, mats.paintMat));

  // Sedan 3-box greenhouse (tall upright cabin + distinct trunk behind)
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.32, 0.94);
  cabinShape.lineTo(0.86, 0.92);
  cabinShape.bezierCurveTo(0.56, 1.28, 0.36, 1.46, 0.12, 1.48);
  cabinShape.lineTo(-0.76, 1.48);
  cabinShape.bezierCurveTo(-1.02, 1.44, -1.18, 1.2, -1.32, 0.94);

  const glassCabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.3,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.05,
    bevelSegments: seg.cabinBevel,
    curveSegments: seg.cabinCurve,
  });
  glassCabinGeo.rotateY(-Math.PI / 2);
  glassCabinGeo.translate(0.65, 0, 0);
  car.add(new THREE.Mesh(glassCabinGeo, mats.glassMat));

  // Solid painted sedan roof cap + B-pillars
  const roofMesh = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.07, 1.18), mats.paintMat);
  roofMesh.position.set(0, 1.48, -0.32);
  car.add(roofMesh);

  for (const side of [-1, 1]) {
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.12), mats.glossBlackMat);
    bPillar.position.set(side * 0.7, 1.22, -0.2);
    car.add(bPillar);

    const doorHandleFront = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.18), mats.chromeMat);
    doorHandleFront.position.set(side * 0.91, 0.82, 0.16);
    car.add(doorHandleFront);

    const doorHandleRear = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.18), mats.chromeMat);
    doorHandleRear.position.set(side * 0.91, 0.82, -0.68);
    car.add(doorHandleRear);

    const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.12), mats.paintMat);
    mirrorCap.position.set(side * 0.92, 0.99, 0.54);
    car.add(mirrorCap);
  }

  // Wheels
  const wheelCoords: [number, number, 'left' | 'right'][] = [
    [0.92, 1.44, 'right'],
    [-0.92, 1.44, 'left'],
    [0.92, -1.42, 'right'],
    [-0.92, -1.42, 'left'],
  ];
  for (const [wx, wz, side] of wheelCoords) {
    const wheel = buildSportWheel(side, wheelAssets, 1.02);
    wheel.position.set(wx, 0.36, wz);
    car.add(wheel);
  }

  // Front executive grille & LED headlights
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.28, 0.1), mats.glossBlackMat);
  grille.position.set(0, 0.52, 2.38);
  car.add(grille);

  const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.03, 0.11), mats.chromeMat);
  grilleFrame.position.set(0, 0.66, 2.38);
  car.add(grilleFrame);

  for (const side of [-1, 1]) {
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.12), mats.ledWhiteMat);
    head.position.set(side * 0.68, 0.65, 2.34);
    car.add(head);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.08), mats.ledRedMat);
    tail.position.set(side * 0.56, 0.78, -2.41);
    car.add(tail);
  }

  const exhaustGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.16, seg.exhaustRadial, 1, true);
  for (const ex of [-0.52, 0.52]) {
    const tip = new THREE.Mesh(exhaustGeo, mats.chromeMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(ex, 0.28, -2.44);
    car.add(tip);
  }

  const underbody = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 4.4), mats.carbonTrimMat);
  underbody.position.set(0, 0.23, 0);
  car.add(underbody);

  car.add(buildDetailedInterior(mats, 0.07));
  return car;
}

/**
 * Tall SUV / Pickup silhouette (lifted ground clearance, oversized rugged tires, tall greenhouse, roof rails & rear utility deck).
 */
function buildSuvPickupBody(
  mats: SharedCarMaterials,
  wheelAssets: SharedWheelAssets
): THREE.Group {
  const seg = SCENE_3D_PERF_CONFIG.segments;
  const car = new THREE.Group();

  // Tall, muscular lifted SUV/Pickup lower hull
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.36, 0.44);
  bodyShape.lineTo(2.26, 0.44);
  bodyShape.lineTo(2.34, 0.92);
  bodyShape.bezierCurveTo(2.3, 1.12, 2.1, 1.16, 1.75, 1.18);
  bodyShape.lineTo(-2.32, 1.18);
  bodyShape.lineTo(-2.4, 0.96);
  bodyShape.lineTo(-2.36, 0.44);

  const lowerBodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.66,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.07,
    bevelSegments: seg.bodyBevel,
    curveSegments: seg.bodyCurve,
  });
  lowerBodyGeo.rotateY(-Math.PI / 2);
  lowerBodyGeo.translate(0.83, 0, 0);
  car.add(new THREE.Mesh(lowerBodyGeo, mats.paintMat));

  // Tall double-cab greenhouse (SUV/Picape upright cabin)
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.05, 1.15);
  cabinShape.lineTo(0.95, 1.15);
  cabinShape.lineTo(0.56, 1.78);
  cabinShape.lineTo(-0.98, 1.78);
  cabinShape.closePath();

  const glassCabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.44,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.04,
    bevelSegments: seg.cabinBevel,
    curveSegments: seg.cabinCurve,
  });
  glassCabinGeo.rotateY(-Math.PI / 2);
  glassCabinGeo.translate(0.72, 0, 0);
  car.add(new THREE.Mesh(glassCabinGeo, mats.glassMat));

  // Painted Roof + Aluminum Roof Rails + Pickup Rollbar/Bed liner
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 1.62), mats.paintMat);
  roof.position.set(0, 1.81, -0.2);
  car.add(roof);

  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.45), mats.chromeMat);
    rail.position.set(side * 0.66, 1.88, -0.2);
    car.add(rail);

    // Rugged fender flares & side running board step
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 1.9), mats.carbonTrimMat);
    step.position.set(side * 0.96, 0.38, 0.04);
    car.add(step);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.12), mats.paintMat);
    mirror.position.set(side * 1.0, 1.24, 0.62);
    car.add(mirror);
  }

  // Pickup bed liner recess on rear deck
  const bedLiner = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.2), mats.carbonTrimMat);
  bedLiner.position.set(0, 1.21, -1.7);
  car.add(bedLiner);

  // Oversized 22" SUV/Pickup Wheels
  const wheelCoords: [number, number, 'left' | 'right'][] = [
    [0.98, 1.44, 'right'],
    [-0.98, 1.44, 'left'],
    [0.98, -1.42, 'right'],
    [-0.98, -1.42, 'left'],
  ];
  for (const [wx, wz, side] of wheelCoords) {
    const wheel = buildSportWheel(side, wheelAssets, 1.22);
    wheel.position.set(wx, 0.43, wz);
    car.add(wheel);
  }

  // Front bold truck grille, skid plate & high LED headlamps
  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.12), mats.glossBlackMat);
  frontGrille.position.set(0, 0.84, 2.38);
  car.add(frontGrille);

  const skidPlate = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.2), mats.chromeMat);
  skidPlate.position.set(0, 0.44, 2.34);
  car.add(skidPlate);

  for (const side of [-1, 1]) {
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.1), mats.ledWhiteMat);
    head.position.set(side * 0.72, 0.96, 2.36);
    car.add(head);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.08), mats.ledRedMat);
    tail.position.set(side * 0.78, 0.92, -2.41);
    car.add(tail);
  }

  const exhaustGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.18, seg.exhaustRadial, 1, true);
  const tip = new THREE.Mesh(exhaustGeo, mats.chromeMat);
  tip.rotation.x = Math.PI / 2;
  tip.position.set(0.62, 0.42, -2.45);
  car.add(tip);

  const chassisRail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 4.35), mats.carbonTrimMat);
  chassisRail.position.set(0, 0.38, 0);
  car.add(chassisRail);

  car.add(buildDetailedInterior(mats, 0.28));
  return car;
}

function buildStudioCeilingRig(): THREE.Group {
  const rig = new THREE.Group();
  const frameMat = new THREE.MeshBasicMaterial({ color: '#141822' });
  const ledStripMat = new THREE.MeshBasicMaterial({ color: '#eaf5ff' });
  const blueAccentMat = new THREE.MeshBasicMaterial({ color: '#3b82f6' });

  const railGeo = new THREE.BoxGeometry(0.14, 0.06, 6.2);
  const diffuserGeo = new THREE.BoxGeometry(0.09, 0.025, 6.05);
  for (const x of [-1.85, 1.85]) {
    const rail = new THREE.Mesh(railGeo, frameMat);
    rail.position.set(x, 2.95, 0);
    rig.add(rail);

    const diffuser = new THREE.Mesh(diffuserGeo, ledStripMat);
    diffuser.position.set(x, 2.91, 0);
    rig.add(diffuser);
  }

  const crossGeo = new THREE.BoxGeometry(3.84, 0.06, 0.14);
  const crossLedGeo = new THREE.BoxGeometry(3.6, 0.025, 0.08);
  for (const z of [-3.05, 3.05]) {
    const cross = new THREE.Mesh(crossGeo, frameMat);
    cross.position.set(0, 2.95, z);
    rig.add(cross);

    const crossLed = new THREE.Mesh(crossLedGeo, blueAccentMat);
    crossLed.position.set(0, 2.91, z);
    rig.add(crossLed);
  }

  const hexGeo = new THREE.TorusGeometry(0.76, 0.03, 4, 6);
  for (const hz of [-1.55, 0, 1.55]) {
    const hexRing = new THREE.Mesh(hexGeo, ledStripMat);
    hexRing.rotation.x = Math.PI / 2;
    hexRing.position.set(0, 2.92, hz);
    rig.add(hexRing);
  }

  return rig;
}

export const SportsCoupe3D: React.FC<SportsCoupe3DProps> = ({
  zones,
  selectedZoneId,
  onSelectZone,
  workshopMode = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const hotspotElsRef = useRef<Record<string, HTMLButtonElement | null>>({});

  const [paintId, setPaintId] = useState<PaintColorPreset['id']>('azul');
  const [paintFinish, setPaintFinish] = useState<PaintFinishId>('espelhado');
  const [bodyStyle, setBodyStyle] = useState<CarBodyStyle>('coupe-hatch');
  const [cameraMode, setCameraMode] = useState<CameraViewMode>('exterior');
  const [webglFallback, setWebglFallback] = useState<boolean>(false);

  const onSelectZoneRef = useRef(onSelectZone);
  onSelectZoneRef.current = onSelectZone;
  const zonesRef = useRef(zones);
  zonesRef.current = zones;
  const selectedZoneIdRef = useRef(selectedZoneId);
  selectedZoneIdRef.current = selectedZoneId;
  const bodyStyleRef = useRef<CarBodyStyle>(bodyStyle);
  bodyStyleRef.current = bodyStyle;
  const cameraModeRef = useRef<CameraViewMode>(cameraMode);
  cameraModeRef.current = cameraMode;

  const paintMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const glassMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const bodyGroupsRef = useRef<Record<CarBodyStyle, THREE.Group> | null>(null);
  const beaconGroupRef = useRef<THREE.Group | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const isSoftwareGlRef = useRef<boolean>(false);
  const focusGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const updateHotspotVisualsRef = useRef<() => void>(() => {});

  // Update Paint Color & Mirror/Matte Finish live
  useEffect(() => {
    const preset = PAINT_COLOR_PRESETS.find((p) => p.id === paintId);
    const finish = PAINT_FINISH_PARAMS[paintFinish];
    if (preset && paintMaterialRef.current) {
      paintMaterialRef.current.color.set(preset.hex);
      paintMaterialRef.current.metalness = finish.metalness;
      paintMaterialRef.current.roughness = finish.roughness;
      paintMaterialRef.current.needsUpdate = true;
      requestRenderRef.current();
    }
  }, [paintId, paintFinish]);

  // Switch Body Style visibility (Cupê/Hatch, Sedan, SUV/Picape)
  useEffect(() => {
    const groups = bodyGroupsRef.current;
    if (!groups) return;
    groups['coupe-hatch'].visible = bodyStyle === 'coupe-hatch';
    groups['sedan'].visible = bodyStyle === 'sedan';
    groups['suv-picape'].visible = bodyStyle === 'suv-picape';

    const spec = getBodyStyleSpec(bodyStyle);
    if (beaconGroupRef.current) {
      beaconGroupRef.current.position.y = spec.hotspotYOffset;
    }

    if (cameraMode === 'interior' && controlsRef.current) {
      const pos = new THREE.Vector3(...spec.interiorCamPos);
      const target = new THREE.Vector3(...spec.interiorCamTarget);
      if (isSoftwareGlRef.current) {
        controlsRef.current.object.position.copy(pos);
        controlsRef.current.target.copy(target);
        controlsRef.current.update();
      } else {
        focusGoalRef.current = { pos, target };
      }
    }
    requestRenderRef.current();
  }, [bodyStyle, cameraMode]);

  // Smooth Camera Transition between Exterior & Interior Cabin View
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const spec = getBodyStyleSpec(bodyStyleRef.current);

    if (glassMaterialRef.current) {
      glassMaterialRef.current.opacity = cameraMode === 'interior' ? 0.24 : 0.72;
      glassMaterialRef.current.needsUpdate = true;
    }
    if (beaconGroupRef.current) {
      beaconGroupRef.current.visible = cameraMode === 'exterior';
    }

    if (cameraMode === 'interior') {
      controls.minDistance = 0.22;
      controls.maxDistance = 1.65;
      controls.maxPolarAngle = Math.PI - 0.35;
      const pos = new THREE.Vector3(...spec.interiorCamPos);
      const target = new THREE.Vector3(...spec.interiorCamTarget);
      if (isSoftwareGlRef.current) {
        controls.object.position.copy(pos);
        controls.target.copy(target);
        controls.update();
      } else {
        focusGoalRef.current = { pos, target };
      }
    } else {
      controls.minDistance = SCENE_3D_PERF_CONFIG.orbitControls.minDistance;
      controls.maxDistance = SCENE_3D_PERF_CONFIG.orbitControls.maxDistance;
      controls.maxPolarAngle = Math.PI / 2 - 0.06;
      if (isSoftwareGlRef.current) {
        controls.object.position.copy(DEFAULT_CAM_POS);
        controls.target.copy(DEFAULT_TARGET);
        controls.update();
      } else {
        focusGoalRef.current = {
          pos: DEFAULT_CAM_POS.clone(),
          target: DEFAULT_TARGET.clone(),
        };
      }
    }
    requestRenderRef.current();
  }, [cameraMode]);

  // Focus camera on selected exterior zone (only when in exterior mode)
  useEffect(() => {
    const zone = zones.find((z) => z.id === selectedZoneId);
    updateHotspotVisualsRef.current();
    if (zone && controlsRef.current && cameraModeRef.current === 'exterior') {
      const yOffset = getBodyStyleSpec(bodyStyleRef.current).hotspotYOffset;
      const target = new THREE.Vector3(
        zone.pos3d[0] * 0.25,
        0.58 + yOffset,
        zone.pos3d[2] * 0.28
      );
      const pos = new THREE.Vector3(
        zone.cameraPos3d[0],
        zone.cameraPos3d[1] + yOffset * 0.6,
        zone.cameraPos3d[2]
      );
      if (isSoftwareGlRef.current) {
        controlsRef.current.object.position.copy(pos);
        controlsRef.current.target.copy(target);
        controlsRef.current.update();
      } else {
        focusGoalRef.current = { pos, target };
      }
      requestRenderRef.current();
    }
  }, [selectedZoneId, zones]);

  const handleResetView = () => {
    setCameraMode('exterior');
    if (!controlsRef.current) return;
    if (isSoftwareGlRef.current) {
      controlsRef.current.object.position.copy(DEFAULT_CAM_POS);
      controlsRef.current.target.copy(DEFAULT_TARGET);
      controlsRef.current.update();
    } else {
      focusGoalRef.current = {
        pos: DEFAULT_CAM_POS.clone(),
        target: DEFAULT_TARGET.clone(),
      };
    }
    requestRenderRef.current();
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvasMount = canvasMountRef.current;
    if (!container || !canvasMount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    isSoftwareGlRef.current = isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.setPixelRatio(computeEffectivePixelRatio(window.devicePixelRatio, isSoftwareGl));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = SCENE_3D_PERF_CONFIG.shadowsEnabled;

    let viewportWidth = Math.max(container.clientWidth, 300);
    let viewportHeight = Math.max(container.clientHeight, 360);
    renderer.setSize(viewportWidth, viewportHeight, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    canvasMount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07090e');
    scene.fog = new THREE.FogExp2('#07090e', 0.04);

    const camera = new THREE.PerspectiveCamera(42, viewportWidth / viewportHeight, 0.08, 45);
    camera.position.copy(DEFAULT_CAM_POS);

    // Strictly 1 AmbientLight + 1 DirectionalLight (60 FPS lightweight budget)
    const ambientLight = new THREE.AmbientLight('#dce8ff', 1.3);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight('#ffffff', 2.6);
    directionalLight.position.set(5.0, 8.5, 5.5);
    directionalLight.castShadow = false;
    scene.add(directionalLight);

    const floorTex = createStudioFloorTexture();
    const floorGeo = new THREE.CircleGeometry(14, SCENE_3D_PERF_CONFIG.segments.floorRadial);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      color: '#ffffff',
      roughness: 0.72,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const contactShadowTex = createContactShadowTexture();
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.65, 5.25),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.9,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, 0.015, 0);
    scene.add(contactShadow);

    const bayRing = new THREE.Mesh(
      new THREE.RingGeometry(2.9, 2.96, SCENE_3D_PERF_CONFIG.segments.bayRingRadial),
      new THREE.MeshBasicMaterial({
        color: '#2563eb',
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
      })
    );
    bayRing.rotation.x = -Math.PI / 2;
    bayRing.position.y = 0.02;
    scene.add(bayRing);

    scene.add(buildStudioCeilingRig());

    // Shared PBR materials across all 3 body styles
    const initialPaint = PAINT_COLOR_PRESETS.find((p) => p.id === 'azul') ?? PAINT_COLOR_PRESETS[0];
    const initialFinish = PAINT_FINISH_PARAMS.espelhado;
    const sharedMats: SharedCarMaterials = {
      paintMat: new THREE.MeshStandardMaterial({
        color: initialPaint.hex,
        metalness: initialFinish.metalness,
        roughness: initialFinish.roughness,
      }),
      carbonTrimMat: new THREE.MeshStandardMaterial({
        color: '#171b24',
        metalness: 0.22,
        roughness: 0.42,
      }),
      glossBlackMat: new THREE.MeshStandardMaterial({
        color: '#10141d',
        metalness: 0.28,
        roughness: 0.18,
      }),
      glassMat: new THREE.MeshStandardMaterial({
        color: '#0f1c30',
        metalness: 0.22,
        roughness: 0.14,
        transparent: true,
        opacity: 0.72,
      }),
      chromeMat: new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        metalness: 0.38,
        roughness: 0.18,
      }),
      ledWhiteMat: new THREE.MeshBasicMaterial({ color: '#eef8ff' }),
      ledRedMat: new THREE.MeshBasicMaterial({ color: '#ff2442' }),
      amberLedMat: new THREE.MeshBasicMaterial({ color: '#f59e0b' }),
      seatLeatherMat: new THREE.MeshStandardMaterial({
        color: '#252936',
        roughness: 0.65,
        metalness: 0.08,
      }),
      dashMat: new THREE.MeshStandardMaterial({
        color: '#171a24',
        roughness: 0.76,
        metalness: 0.06,
      }),
      screenMat: new THREE.MeshBasicMaterial({ color: '#38bdf8' }),
      headlinerMat: new THREE.MeshStandardMaterial({
        color: '#343a49',
        roughness: 0.92,
        metalness: 0.02,
      }),
    };
    paintMaterialRef.current = sharedMats.paintMat;
    glassMaterialRef.current = sharedMats.glassMat;

    const sharedWheelAssets = createSharedWheelAssets();
    const coupeGroup = buildSportsCoupe(sharedMats, sharedWheelAssets);
    const sedanGroup = buildSedanBody(sharedMats, sharedWheelAssets);
    const suvGroup = buildSuvPickupBody(sharedMats, sharedWheelAssets);

    sedanGroup.visible = false;
    suvGroup.visible = false;

    scene.add(coupeGroup);
    scene.add(sedanGroup);
    scene.add(suvGroup);

    bodyGroupsRef.current = {
      'coupe-hatch': coupeGroup,
      sedan: sedanGroup,
      'suv-picape': suvGroup,
    };

    // Lightweight 3D Exterior Hotspot Beacons
    const beaconGroup = new THREE.Group();
    beaconGroupRef.current = beaconGroup;
    const raycastTargets: THREE.Mesh[] = [];
    const beaconMap = new Map<
      string,
      { orbMat: THREE.MeshBasicMaterial; ringMat: THREE.MeshBasicMaterial; ring: THREE.Mesh }
    >();
    const orbGeo = new THREE.SphereGeometry(
      0.042,
      SCENE_3D_PERF_CONFIG.segments.hotspotSphere,
      SCENE_3D_PERF_CONFIG.segments.hotspotSphere
    );
    const ringGeo = new THREE.RingGeometry(
      0.06,
      0.085,
      SCENE_3D_PERF_CONFIG.segments.hotspotRing
    );

    for (const z of zonesRef.current) {
      const marker = new THREE.Group();
      marker.position.set(z.pos3d[0], z.pos3d[1], z.pos3d[2]);

      const orbMat = new THREE.MeshBasicMaterial({ color: '#60a5fa' });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.userData.zoneId = z.id;
      marker.add(orb);
      raycastTargets.push(orb);

      const ringMat = new THREE.MeshBasicMaterial({
        color: '#60a5fa',
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      marker.add(ring);

      beaconGroup.add(marker);
      beaconMap.set(z.id, { orbMat, ringMat, ring });
    }
    scene.add(beaconGroup);

    const updateHotspotVisuals = () => {
      const activeId = selectedZoneIdRef.current;
      for (const [id, refs] of beaconMap.entries()) {
        const isActive = id === activeId;
        refs.orbMat.color.set(isActive ? '#fbbf24' : '#60a5fa');
        refs.ringMat.color.set(isActive ? '#fbbf24' : '#60a5fa');
        refs.ringMat.opacity = isActive ? 0.95 : 0.55;
        refs.ring.scale.setScalar(isActive ? 1.3 : 1.0);
      }
    };
    updateHotspotVisualsRef.current = updateHotspotVisuals;
    updateHotspotVisuals();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = isSoftwareGl
      ? false
      : SCENE_3D_PERF_CONFIG.orbitControls.enableDamping;
    controls.dampingFactor = SCENE_3D_PERF_CONFIG.orbitControls.dampingFactor;
    controls.autoRotate = SCENE_3D_PERF_CONFIG.orbitControls.autoRotate;
    controls.enablePan = SCENE_3D_PERF_CONFIG.orbitControls.enablePan;
    controls.minDistance = SCENE_3D_PERF_CONFIG.orbitControls.minDistance;
    controls.maxDistance = SCENE_3D_PERF_CONFIG.orbitControls.maxDistance;
    controls.minPolarAngle = 0.16;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.update();
    controlsRef.current = controls;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onControlStart = () => {
      focusGoalRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    // Project active exterior OR interior hotspots to accessible DOM buttons
    const projectHotspots = () => {
      const cw = viewportWidth;
      const ch = viewportHeight;
      const activeId = selectedZoneIdRef.current;
      const isInterior = cameraModeRef.current === 'interior';
      const yOffset = getBodyStyleSpec(bodyStyleRef.current).hotspotYOffset;

      for (const z of zonesRef.current) {
        const el = hotspotElsRef.current[`ext-${z.id}`];
        if (!el) continue;
        if (isInterior) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        _projVec.set(z.pos3d[0], z.pos3d[1] + 0.12 + yOffset, z.pos3d[2]);
        _projVec.project(camera);
        const visible = _projVec.z >= -1 && _projVec.z <= 1;
        if (!visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        const px = Math.max(46, Math.min(cw - 46, (_projVec.x * 0.5 + 0.5) * cw));
        const py = Math.max(46, Math.min(ch - 78, (-_projVec.y * 0.5 + 0.5) * ch));
        el.style.opacity = z.id === activeId ? '1' : '0.92';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      for (const ih of INTERIOR_HOTSPOTS) {
        const el = hotspotElsRef.current[ih.id];
        if (!el) continue;
        if (!isInterior) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        _projVec.set(ih.pos3d[0], ih.pos3d[1] + yOffset, ih.pos3d[2]);
        _projVec.project(camera);
        const visible = _projVec.z >= -1 && _projVec.z <= 1;
        if (!visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        const px = Math.max(54, Math.min(cw - 54, (_projVec.x * 0.5 + 0.5) * cw));
        const py = Math.max(48, Math.min(ch - 82, (-_projVec.y * 0.5 + 0.5) * ch));
        el.style.opacity = ih.zoneId === activeId ? '1' : '0.94';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
    };

    const raycaster = new THREE.Raycaster();
    const pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos.x = e.clientX;
      pointerDownPos.y = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (cameraModeRef.current === 'interior') return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _ndcVec.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(_ndcVec, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      if (hits.length > 0) {
        const hitZoneId = hits[0].object.userData.zoneId as string | undefined;
        const found = zonesRef.current.find((z) => z.id === hitZoneId);
        if (found) onSelectZoneRef.current(found);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let isDisposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const requestRender = () => {
      if (isDisposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (isDisposed) return;
        renderDirty = false;

        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        if (focusGoalRef.current && !isSoftwareGl) {
          const { pos, target } = focusGoalRef.current;
          const k = 7.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, pos.x, k, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, pos.y, k, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, pos.z, k, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, target.x, k, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, target.y, k, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, target.z, k, dt);

          if (
            camera.position.distanceTo(pos) < 0.03 &&
            controls.target.distanceTo(target) < 0.02
          ) {
            camera.position.copy(pos);
            controls.target.copy(target);
            focusGoalRef.current = null;
          }
        }

        _prevCamPos.copy(camera.position);
        _prevCamQuat.copy(camera.quaternion);
        controls.update();

        const cameraMoved =
          _prevCamPos.distanceToSquared(camera.position) > 1e-6 ||
          Math.abs(_prevCamQuat.dot(camera.quaternion)) < 0.999999;

        renderer.render(scene, camera);
        projectHotspots();

        const needsFollowUp =
          !isSoftwareGl && (cameraMoved || focusGoalRef.current !== null);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsFollowUp) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };
    requestRenderRef.current = requestRender;

    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('change', onControlChange);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const ro = new ResizeObserver(() => {
      if (isDisposed) return;
      viewportWidth = Math.max(container.clientWidth, 260);
      viewportHeight = Math.max(container.clientHeight, 320);
      camera.aspect = viewportWidth / viewportHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(computeEffectivePixelRatio(window.devicePixelRatio, isSoftwareGl));
      renderer.setSize(viewportWidth, viewportHeight, false);
      requestRender();
    });
    ro.observe(container);

    requestRender();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj.geometry) geometries.add(obj.geometry);
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => materials.add(m));
          } else if (obj.material) {
            materials.add(obj.material);
          }
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      floorTex.dispose();
      contactShadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === canvasMount) {
        canvasMount.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFallback) {
    return (
      <div className="rounded-xl bg-[#09090b] border border-[#27272a] p-6 text-center space-y-3">
        <p className="text-sm font-bold text-zinc-200">
          Visualização 3D indisponível neste navegador — use os botões rápidos das áreas acima.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {zones.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => onSelectZone(z)}
              className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                selectedZoneId === z.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#18181b] border border-[#27272a] text-zinc-300'
              }`}
            >
              {z.shortLabel}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="sports-coupe-3d"
      data-body-style={bodyStyle}
      data-paint-finish={paintFinish}
      data-camera-mode={cameraMode}
      className="relative w-full h-[430px] sm:h-[500px] lg:h-[550px] rounded-xl overflow-hidden bg-[#07090e] border border-[#27272a] select-none"
      aria-label="Modelo 3D interativo de estúdio automotivo com seleção de cores, brilho, carroceria e visão interna"
    >
      {/* Dedicated WebGL Mount Container */}
      <div ref={canvasMountRef} className="absolute inset-0" />

      {/* Top-Left Studio Mode Cue + Body Style Selector */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-lg bg-[#09090b]/95 border border-[#27272a]">
          <Car className="w-3.5 h-3.5 text-blue-400 ml-1.5 mr-0.5 shrink-0" />
          {CAR_BODY_STYLES.map((style) => {
            const active = bodyStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => setBodyStyle(style.id)}
                data-testid={`body-style-${style.id}`}
                aria-pressed={active}
                className={`px-2 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {style.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Visão Interna / Externa Smooth Camera Toggle */}
        <button
          type="button"
          onClick={() =>
            setCameraMode((prev) => (prev === 'exterior' ? 'interior' : 'exterior'))
          }
          data-testid="toggle-interior-view-btn"
          aria-pressed={cameraMode === 'interior'}
          className={`pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
            cameraMode === 'interior'
              ? 'bg-emerald-600 border-emerald-400 text-white'
              : 'bg-[#09090b]/95 border-[#27272a] hover:border-zinc-500 text-zinc-200'
          }`}
        >
          <Eye className="w-3.5 h-3.5 shrink-0" />
          <span>{cameraMode === 'interior' ? 'Voltar p/ Externa' : 'Visão Interna'}</span>
        </button>
      </div>

      {/* Projected Exterior 3D Hotspot Buttons */}
      {zones.map((zone) => {
        const isSelected = selectedZoneId === zone.id;
        return (
          <button
            key={`ext-${zone.id}`}
            ref={(el) => {
              hotspotElsRef.current[`ext-${zone.id}`] = el;
            }}
            type="button"
            onClick={() => onSelectZone(zone)}
            aria-label={`Selecionar área ${zone.label}`}
            aria-pressed={isSelected}
            style={{ left: 0, top: 0, opacity: 0 }}
            className={`absolute z-10 inline-flex items-center gap-1.5 ${
              workshopMode ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-[11px]'
            } rounded-full font-extrabold whitespace-nowrap cursor-pointer shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              isSelected
                ? 'bg-amber-500 text-zinc-950 ring-4 ring-amber-400/35 z-30'
                : 'bg-[#0b101d]/95 border border-blue-400/75 text-zinc-100 hover:bg-blue-600 hover:border-blue-300 hover:text-white'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full shrink-0 ${
                isSelected ? 'bg-zinc-950' : 'bg-blue-400'
              }`}
            />
            <span>{zone.shortLabel}</span>
          </button>
        );
      })}

      {/* Projected Interior Cabin 3D Hotspot Buttons */}
      {INTERIOR_HOTSPOTS.map((ih) => {
        const isSelected = selectedZoneId === ih.zoneId;
        return (
          <button
            key={ih.id}
            ref={(el) => {
              hotspotElsRef.current[ih.id] = el;
            }}
            type="button"
            onClick={() => {
              const targetZone = zones.find((z) => z.id === ih.zoneId);
              if (targetZone) onSelectZone(targetZone);
            }}
            aria-label={`Selecionar interior ${ih.label}`}
            data-testid={`interior-pin-${ih.id}`}
            style={{ left: 0, top: 0, opacity: 0 }}
            className={`absolute z-20 inline-flex items-center gap-1.5 ${
              workshopMode ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-[11px]'
            } rounded-full font-extrabold whitespace-nowrap cursor-pointer shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              isSelected
                ? 'bg-emerald-500 text-zinc-950 ring-4 ring-emerald-400/35 z-30'
                : 'bg-[#091815]/95 border border-emerald-400/80 text-emerald-100 hover:bg-emerald-600 hover:text-white'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full shrink-0 ${
                isSelected ? 'bg-zinc-950' : 'bg-emerald-400'
              }`}
            />
            <span>{ih.shortLabel}</span>
          </button>
        );
      })}

      {/* Unified Bottom Control Dock (5 Colors + Mirror/Matte Finish + Reset) */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#09090b]/95 border border-[#27272a]">
          <div className="inline-flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-zinc-400 hidden sm:inline">
              Cor:
            </span>
            {PAINT_COLOR_PRESETS.map((preset) => {
              const active = paintId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setPaintId(preset.id)}
                  title={preset.label}
                  aria-label={`Mudar pintura 3D para ${preset.label}`}
                  aria-pressed={active}
                  data-testid={`paint-swatch-${preset.id}`}
                  className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                    active ? 'border-white scale-110' : 'border-zinc-600 hover:scale-105'
                  }`}
                  style={{ backgroundColor: preset.swatch }}
                />
              );
            })}
          </div>

          <span aria-hidden="true" className="h-4 w-px bg-zinc-800" />

          {/* Mirror Gloss vs Matte Paint Toggle */}
          <button
            type="button"
            onClick={() =>
              setPaintFinish((prev) => (prev === 'espelhado' ? 'opaco' : 'espelhado'))
            }
            data-testid="toggle-paint-finish-btn"
            aria-pressed={paintFinish === 'espelhado'}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              paintFinish === 'espelhado'
                ? 'bg-blue-600/25 text-blue-300 border border-blue-500/40'
                : 'bg-zinc-800 text-zinc-200 border border-zinc-600'
            }`}
          >
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>{PAINT_FINISH_PARAMS[paintFinish].label}</span>
          </button>
        </div>

        <div className="pointer-events-auto inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Resetar câmera 3D"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#09090b]/95 border border-[#27272a] hover:border-zinc-500 text-[11px] font-semibold text-zinc-200 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
            <span>Resetar</span>
          </button>
        </div>
      </div>
    </div>
  );
};
