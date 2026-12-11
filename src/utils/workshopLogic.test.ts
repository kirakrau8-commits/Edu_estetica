import test from 'node:test';
import assert from 'node:assert/strict';
import { VONIXX_PRODUCTS_CATALOG } from '../data/vonixxDatabase';
import {
  GLOSSARY_TERMS,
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
  filterStainDiagnoses,
  formatTimerSeconds,
  resolveCarZoneFromCoords,
} from './workshopLogic';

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
