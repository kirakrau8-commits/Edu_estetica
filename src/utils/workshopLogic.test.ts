import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VONIXX_PRODUCTS_CATALOG,
  EQUIPMENT_CATALOG,
  PROCEDURES_DATABASE,
} from '../data/vonixxDatabase';
import {
  CAR_MAP_ZONES,
  GLOSSARY_TERMS,
  PRO_TECHNIQUES_LIST,
  PROTECTION_OPTIONS,
  QUIZ_QUESTIONS,
  STAIN_DIAGNOSIS_LIST,
  WASH_COMBOS,
} from '../data/workshopData';
import {
  buildInspectionReportText,
  buildShoppingListText,
  calculateComboEstimate,
  evaluateQuiz,
  filterGlossaryTerms,
  filterProTechniques,
  filterStainDiagnoses,
  formatTimerSeconds,
  resolveCarZoneFromCoords,
} from './workshopLogic';
import {
  SCENE_3D_PERF_CONFIG,
  computeEffectivePixelRatio,
} from './scene3dConfig';

test('formatTimerSeconds formats zero-padded MM:SS safely', () => {
  assert.equal(formatTimerSeconds(0), '00:00');
  assert.equal(formatTimerSeconds(40), '00:40');
  assert.equal(formatTimerSeconds(125), '02:05');
  assert.equal(formatTimerSeconds(-10), '00:00');
});

test('filterStainDiagnoses matches real symptoms accent-insensitively', () => {
  const acidRain = filterStainDiagnoses(STAIN_DIAGNOSIS_LIST, 'chuva acida');
  assert.equal(acidRain.length, 1);
  assert.equal(acidRain[0].primaryProduct, 'Prizm');

  const brownTire = filterStainDiagnoses(STAIN_DIAGNOSIS_LIST, 'pneu marrom');
  assert.equal(brownTire.length, 1);
  assert.equal(brownTire[0].primaryProduct, 'Delet');

  const greasyLeather = filterStainDiagnoses(STAIN_DIAGNOSIS_LIST, 'couro engordurado');
  assert.equal(greasyLeather.length, 1);
  assert.equal(greasyLeather[0].primaryProduct, 'Higicouro');
});

test('filterGlossaryTerms filters by query and category', () => {
  const sio2 = filterGlossaryTerms(GLOSSARY_TERMS, { query: 'SiO2', category: 'Todos' });
  assert.equal(sio2.length, 1);
  assert.ok(sio2[0].term.includes('SiO2'));

  const protectionOnly = filterGlossaryTerms(GLOSSARY_TERMS, { query: '', category: 'Proteção' });
  assert.ok(protectionOnly.length >= 3);
  assert.ok(protectionOnly.every((t) => t.category === 'Proteção'));
});

test('evaluateQuiz calculates score, percentage, and detailing rank accurately', () => {
  const allCorrect: Record<string, number> = {};
  for (const q of QUIZ_QUESTIONS) {
    allCorrect[q.id] = q.correctIndex;
  }
  const perfect = evaluateQuiz(QUIZ_QUESTIONS, allCorrect);
  assert.equal(perfect.correctCount, QUIZ_QUESTIONS.length);
  assert.equal(perfect.percentage, 100);
  assert.equal(perfect.rankTitle, 'Mestre Detailer Vonixx');

  const partial = evaluateQuiz(QUIZ_QUESTIONS, { [QUIZ_QUESTIONS[0].id]: QUIZ_QUESTIONS[0].correctIndex });
  assert.equal(partial.answeredCount, 1);
  assert.equal(partial.correctCount, 1);
  assert.equal(partial.rankTitle, 'Aprendiz de Box');
});

test('calculateComboEstimate adjusts duration for SUV/Picape vs Hatch/Sedan', () => {
  const simple = WASH_COMBOS[0];
  const hatch = calculateComboEstimate(simple, 'hatch-sedan');
  const suv = calculateComboEstimate(simple, 'suv-picape');
  assert.equal(hatch.estimatedMinutes, simple.baseMinutes);
  assert.ok(suv.estimatedMinutes > hatch.estimatedMinutes);
  assert.ok(suv.formattedDuration.includes('h') || suv.formattedDuration.includes('min'));
});

test('buildShoppingListText lists acabando items and optionally metade items', () => {
  const vfloc = VONIXX_PRODUCTS_CATALOG.find((p) => p.name.toLowerCase() === 'v-floc')!;
  const prizm = VONIXX_PRODUCTS_CATALOG.find((p) => p.name.toLowerCase() === 'prizm')!;

  const stock = {
    [vfloc.id]: 'acabando' as const,
    [prizm.id]: 'metade' as const,
  };

  const urgentOnly = buildShoppingListText(VONIXX_PRODUCTS_CATALOG, stock, false);
  assert.equal(urgentOnly.itemsToBuy.length, 1);
  assert.ok(urgentOnly.formattedText.includes('V-Floc'));
  assert.ok(!urgentOnly.formattedText.includes('Prizm'));

  const withHalf = buildShoppingListText(VONIXX_PRODUCTS_CATALOG, stock, true);
  assert.equal(withHalf.itemsToBuy.length, 2);
  assert.ok(withHalf.formattedText.includes('V-Floc'));
  assert.ok(withHalf.formattedText.includes('Prizm'));
});

test('resolveCarZoneFromCoords and buildInspectionReportText produce structured damage reports', () => {
  assert.equal(resolveCarZoneFromCoords(50, 15), 'Capô / Para-choque Dianteiro');
  assert.equal(resolveCarZoneFromCoords(18, 55), 'Lateral / Portas Esquerdas');

  const report = buildInspectionReportText(
    { vehicleModel: 'Honda Civic', plate: 'abc1d23', clientName: 'Carlos' },
    [
      {
        id: 'p1',
        number: 1,
        x: 50,
        y: 15,
        zoneLabel: 'Capô / Para-choque Dianteiro',
        type: 'risco',
        note: 'Risco fundo de 5cm',
      },
    ]
  );

  assert.ok(report.includes('Honda Civic'));
  assert.ok(report.includes('ABC1D23'));
  assert.ok(report.includes('#1 [Risco / Arranhão] Capô / Para-choque Dianteiro — Obs: Risco fundo de 5cm'));
});

test('all product, equipment, stain, and protection imagePaths exist on disk with valid headers', () => {
  const allPaths = new Set<string>([
    ...VONIXX_PRODUCTS_CATALOG.map((p) => p.imagePath),
    ...EQUIPMENT_CATALOG.map((e) => e.imagePath),
    ...STAIN_DIAGNOSIS_LIST.map((s) => s.imagePath),
    ...PROTECTION_OPTIONS.map((p) => p.imagePath),
    ...PRO_TECHNIQUES_LIST.map((t) => t.imagePath),
  ]);

  for (const relPath of allPaths) {
    assert.ok(relPath.startsWith('/imagens/'), `Expected /imagens/ public path, got: ${relPath}`);
    const full = path.join(process.cwd(), 'public', relPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(full), `Missing asset on disk: ${relPath}`);
    const buf = fs.readFileSync(full);
    const hex = buf.slice(0, 4).toString('hex');
    const isPng = hex === '89504e47';
    const isJpg = hex.startsWith('ffd8ff');
    const isWebp = buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP';
    assert.ok(isPng || isJpg || isWebp, `Invalid binary image format: ${relPath}`);
  }
});

test('all CAR_MAP_ZONES, STAIN_DIAGNOSIS_LIST, and WASH_COMBOS procedure references match PROCEDURES_DATABASE', () => {
  const validIds = new Set(PROCEDURES_DATABASE.map((p) => p.id));

  for (const zone of CAR_MAP_ZONES) {
    assert.ok(validIds.has(zone.procedureId), `Invalid zone procedureId: ${zone.procedureId}`);
    assert.equal(zone.pos3d.length, 3);
    assert.equal(zone.cameraPos3d.length, 3);
  }
  for (const stain of STAIN_DIAGNOSIS_LIST) {
    assert.ok(validIds.has(stain.relatedProcedureId), `Invalid stain relatedProcedureId: ${stain.relatedProcedureId}`);
  }
  for (const combo of WASH_COMBOS) {
    for (const pid of combo.procedureIds) {
      assert.ok(validIds.has(pid), `Invalid combo procedureId: ${pid}`);
    }
  }
});

test('3D sports coupe performance budget enforces shadows off, DPR <= 1.5, 2 lights, damping 0.08, and autoRotate off', () => {
  assert.equal(SCENE_3D_PERF_CONFIG.shadowsEnabled, false);
  assert.equal(SCENE_3D_PERF_CONFIG.usesEnvironmentMap, false);
  assert.equal(SCENE_3D_PERF_CONFIG.lightCount, 2);
  assert.equal(SCENE_3D_PERF_CONFIG.maxPixelRatio, 1.5);
  assert.equal(SCENE_3D_PERF_CONFIG.orbitControls.enableDamping, true);
  assert.equal(SCENE_3D_PERF_CONFIG.orbitControls.dampingFactor, 0.08);
  assert.equal(SCENE_3D_PERF_CONFIG.orbitControls.autoRotate, false);

  assert.equal(computeEffectivePixelRatio(3, false), 1.5);
  assert.equal(computeEffectivePixelRatio(2, false), 1.5);
  assert.equal(computeEffectivePixelRatio(1.25, false), 1.25);
  assert.equal(computeEffectivePixelRatio(0.5, false), 1);
  assert.equal(computeEffectivePixelRatio(2, true), 1);
});

test('PRO_TECHNIQUES_LIST links valid procedures and filterProTechniques finds V-Cut and new pro workbench tricks', () => {
  assert.ok(PRO_TECHNIQUES_LIST.length >= 22, `Expected >= 22 macetes, got ${PRO_TECHNIQUES_LIST.length}`);
  const seenIds = new Set<string>();
  const validIds = new Set(PROCEDURES_DATABASE.map((p) => p.id));
  for (const tech of PRO_TECHNIQUES_LIST) {
    assert.equal(seenIds.has(tech.id), false, `Duplicate technique id: ${tech.id}`);
    seenIds.add(tech.id);
    assert.ok(validIds.has(tech.relatedProcedureId), `Invalid technique procedureId: ${tech.relatedProcedureId}`);
    assert.ok(tech.steps.length >= 3);
  }

  const vcutGlass = filterProTechniques(PRO_TECHNIQUES_LIST, {
    query: 'v-cut chuva acida',
    category: 'Todos',
  });
  assert.equal(vcutGlass.length, 1);
  assert.equal(vcutGlass[0].id, 'tech-vcut-chuva-acida');

  const petHair = filterProTechniques(PRO_TECHNIQUES_LIST, {
    query: 'pelo cachorro',
    category: 'Todos',
  });
  assert.ok(petHair.some((t) => t.id === 'tech-pelo-pet-luva-borracha'));

  const seatBelt = filterProTechniques(PRO_TECHNIQUES_LIST, {
    query: 'cinto',
    category: 'Interior & Couro',
  });
  assert.ok(seatBelt.some((t) => t.id === 'tech-cinto-seguranca-prendedor'));

  const blackPiano = filterProTechniques(PRO_TECHNIQUES_LIST, {
    query: 'black piano',
    category: 'Proteção & Polimento',
  });
  assert.ok(blackPiano.some((t) => t.id === 'tech-black-piano-zero-risco'));

  const glassCategory = filterProTechniques(PRO_TECHNIQUES_LIST, {
    query: '',
    category: 'Vidros',
  });
  assert.ok(glassCategory.length >= 2);
  assert.ok(glassCategory.every((t) => t.category === 'Vidros'));
});
