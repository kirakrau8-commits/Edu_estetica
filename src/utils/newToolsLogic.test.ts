import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PAINT_COLOR_PRESETS,
  PAINT_FINISH_PARAMS,
  CAR_BODY_STYLES,
  INTERIOR_HOTSPOTS,
  getBodyStyleSpec,
  SCENE_3D_PERF_CONFIG,
} from './scene3dConfig';
import {
  deriveProductProhibition,
  getAllComparableProducts,
  getStrengthRankScore,
  buildPostServiceWhatsAppText,
  buildWhatsAppShareUrl,
  buildNearbyStoresMapsUrl,
} from './newToolsLogic';
import {
  GUIDED_SERVICE_TRACKS,
  INSPECTION_LIGHT_PRESETS,
  POST_SERVICE_OPTIONS,
  EMERGENCY_PLAYBOOKS,
  EMERGENCY_KIT_ESSENTIALS,
  PRODUCT_TRAPS_LIST,
  DETAILING_MACHINES_GUIDE,
  POLISHING_PADS_GUIDE,
  WET_SANDING_GRITS,
} from '../data/newToolsData';
import { PRO_TECHNIQUES_LIST } from '../data/workshopData';
import { VS_CODE_NAV_TREE } from '../data/navigationTree';
import { findNavFolderForView, getBreadcrumbPath } from './strengthCatalogLogic';

describe('3D Car Studio Config (Colors, Finish, Body Styles, Interior View)', () => {
  it('provides all 5 requested paint swatches (Preto, Branco, Prata, Vermelho, Azul)', () => {
    const labels = PAINT_COLOR_PRESETS.map((c) => c.label);
    assert.deepEqual(labels, ['Preto', 'Branco', 'Prata', 'Vermelho', 'Azul']);
    for (const preset of PAINT_COLOR_PRESETS) {
      assert.match(preset.hex, /^#[0-9a-fA-F]{6}$/);
    }
  });

  it('distinguishes espelhado (glossy) vs opaco (matte) paint finish physics cleanly', () => {
    assert.ok(
      PAINT_FINISH_PARAMS.espelhado.roughness < PAINT_FINISH_PARAMS.opaco.roughness,
      'Glossy finish must have lower roughness than matte finish'
    );
    assert.ok(
      PAINT_FINISH_PARAMS.espelhado.metalness > PAINT_FINISH_PARAMS.opaco.metalness,
      'Glossy metallic finish must have higher metalness than matte finish'
    );
  });

  it('provides all 3 vehicle body styles (Cupê/Hatch, Sedan, SUV/Picape) and preserves 60fps perf budget', () => {
    assert.deepEqual(
      CAR_BODY_STYLES.map((b) => b.id),
      ['coupe-hatch', 'sedan', 'suv-picape']
    );
    assert.equal(getBodyStyleSpec('suv-picape').label, 'SUV / Picape');
    assert.equal(SCENE_3D_PERF_CONFIG.shadowsEnabled, false);
    assert.equal(SCENE_3D_PERF_CONFIG.maxPixelRatio, 1.5);
    assert.equal(SCENE_3D_PERF_CONFIG.lightCount, 2);
  });

  it('provides clickable interior cabin hotspots for dashboard, steering wheel, leather seats, and headliner', () => {
    assert.ok(INTERIOR_HOTSPOTS.length >= 4);
    const ids = INTERIOR_HOTSPOTS.map((h) => h.id);
    assert.ok(ids.includes('int-painel'));
    assert.ok(ids.includes('int-bancos'));
    assert.ok(ids.includes('int-teto'));
  });
});

describe('Comparator X vs Y, Safety Prohibitions & Workbench Logic', () => {
  it('builds a deduplicated catalog of comparable multi-brand products with whereToUse and whereForbidden', () => {
    const all = getAllComparableProducts();
    assert.ok(all.length >= 40, `Expected at least 40 comparable products, got ${all.length}`);
    const uniqueKeys = new Set(all.map((p) => p.key));
    assert.equal(uniqueKeys.size, all.length);
    for (const item of all) {
      assert.ok(item.whereToUse.trim().length > 3);
      assert.ok(item.whereForbidden.trim().length > 10);
    }
  });

  it('derives critical surface prohibitions accurately for acidic, strong alkaline, and engine varnish products', () => {
    const all = getAllComparableProducts();
    const prizm = all.find((p) => p.product.officialName.includes('Prizm'));
    const verniz = all.find((p) => p.product.officialName.toLowerCase().includes('verniz de motor'));
    assert.ok(prizm, 'Prizm should exist in comparable catalog');
    assert.match(deriveProductProhibition(prizm.product, prizm.topicId), /retrovisor/i);
    if (verniz) {
      assert.match(deriveProductProhibition(verniz.product, verniz.topicId), /escapamento|freio/i);
    }
    assert.equal(getStrengthRankScore('fraco'), 1);
    assert.equal(getStrengthRankScore('medio'), 2);
    assert.equal(getStrengthRankScore('forte'), 3);
  });
});

describe('WhatsApp Post-Service Generator & Google Maps Nearby Stores', () => {
  it('generates formatted Portuguese post-service WhatsApp message with client, vehicle, and selected care tips', () => {
    const text = buildPostServiceWhatsAppText({
      clientName: 'Carlos',
      vehicleModel: 'Honda Civic Touring',
      selectedServiceIds: ['vitrificacao', 'higienizacao'],
      customNote: 'Retornar em 30 dias para revisão gratuita.',
    });
    assert.match(text, /Olá, Carlos!/);
    assert.match(text, /Honda Civic Touring/);
    assert.match(text, /72 horas/i);
    assert.match(text, /silicone/i);
    assert.match(text, /Retornar em 30 dias/);

    const waUrl = buildWhatsAppShareUrl(text);
    assert.ok(waUrl.startsWith('https://wa.me/?text='));
  });

  it('builds valid Google Maps search URL for nearby detailing supply stores', () => {
    const genericUrl = buildNearbyStoresMapsUrl();
    assert.ok(genericUrl.startsWith('https://www.google.com/maps/search/?api=1&query='));
    assert.match(decodeURIComponent(genericUrl), /estetica automotiva/i);

    const specificUrl = buildNearbyStoresMapsUrl('Vonixx V-Floc');
    assert.match(decodeURIComponent(specificUrl), /Vonixx V-Floc/);
  });
});

describe('New Guides, Guided Flow, Traps, Inspection Light & Navigation Integrity', () => {
  it('validates Guided Service Tracks, Inspection Light presets, Traps, Machines, Pads, and Wet Sanding Grits', () => {
    assert.equal(GUIDED_SERVICE_TRACKS.length, 3);
    for (const track of GUIDED_SERVICE_TRACKS) {
      assert.ok(track.steps.length >= 4);
      for (const step of track.steps) {
        assert.ok(step.timerSeconds > 0);
        assert.ok(step.criticalAlert.trim().length > 10);
      }
    }

    assert.deepEqual(
      INSPECTION_LIGHT_PRESETS.map((p) => p.id),
      ['2700k', '4500k', '6500k']
    );
    assert.ok(POST_SERVICE_OPTIONS.length >= 4);
    assert.ok(EMERGENCY_PLAYBOOKS.length >= 5);
    assert.ok(EMERGENCY_KIT_ESSENTIALS.length >= 5);
    assert.ok(PRODUCT_TRAPS_LIST.length >= 6);
    assert.ok(DETAILING_MACHINES_GUIDE.some((m) => m.name.includes('Roto-Orbital')));
    assert.ok(DETAILING_MACHINES_GUIDE.some((m) => m.name.includes('Rotativa')));
    assert.ok(POLISHING_PADS_GUIDE.length >= 5);
    assert.deepEqual(
      WET_SANDING_GRITS.map((g) => g.grit),
      ['1200', '1500', '2000', '2500', '3000']
    );
  });

  it('includes the new Izer and 2-towel glass pro techniques and wires the remaining views into VS Code nav tree', () => {
    const techIds = PRO_TECHNIQUES_LIST.map((t) => t.id);
    assert.ok(techIds.includes('tech-izer-substituicao-acido'));
    assert.ok(techIds.includes('tech-dois-panos-vidro'));

    for (const viewId of [
      'customer-history',
      'minha-bancada',
      'ai-assistant',
      'guided-flow',
      'post-service-emergency',
    ] as const) {
      assert.ok(findNavFolderForView(viewId), `View ${viewId} must belong to a VS Code folder`);
      const crumbs = getBreadcrumbPath(viewId);
      assert.ok(crumbs.length >= 2, `Breadcrumb for ${viewId} must include folder and view`);
    }

    assert.equal(VS_CODE_NAV_TREE.length, 4);
    assert.equal(
      VS_CODE_NAV_TREE.find((folder) => folder.id === 'exterior-rodas')?.items.length,
      12
    );
  });
});
