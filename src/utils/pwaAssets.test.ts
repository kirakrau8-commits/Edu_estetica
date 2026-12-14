import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { isIOSUserAgent, isStandaloneDisplayMode } from '../hooks/usePWAInstall';
import { resolveAssetPath } from './assetPath';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  // PNG signature: 89 50 4E 47 0D 0A 1A 0A
  assert.equal(buf[0], 0x89, `${filePath} should start with PNG signature`);
  assert.equal(buf[1], 0x50);
  assert.equal(buf[2], 0x4e);
  assert.equal(buf[3], 0x47);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

test('PWA manifest meets home-screen installability standards with relative GitHub Pages paths', () => {
  const manifestPath = path.join(PUBLIC_DIR, 'manifest.webmanifest');
  assert.ok(fs.existsSync(manifestPath), 'manifest.webmanifest must exist');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  assert.equal(manifest.id, './');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.name, 'Edu Estética Automotiva');
  assert.ok(
    typeof manifest.short_name === 'string' && manifest.short_name.length <= 12,
    `short_name "${manifest.short_name}" must be <= 12 chars`
  );

  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3);

  // Separate purposes: no combined "any maskable", and relative "./" src for subpath hosting
  for (const icon of manifest.icons) {
    assert.notEqual(icon.purpose, 'any maskable');
    assert.equal(icon.type, 'image/png');
    assert.ok(
      icon.src.startsWith('./'),
      `Icon src "${icon.src}" must be relative ("./") for GitHub Pages subpath hosting`
    );
    const rel = icon.src.replace(/^\.?\//, '');
    const fullPath = path.join(PUBLIC_DIR, rel);
    assert.ok(fs.existsSync(fullPath), `Icon file ${rel} must exist`);
    const { width, height } = readPngDimensions(fullPath);
    const [expW, expH] = icon.sizes.split('x').map(Number);
    assert.equal(width, expW, `${rel} width must match ${expW}`);
    assert.equal(height, expH, `${rel} height must match ${expH}`);
  }

  assert.ok(
    manifest.icons.some(
      (i: { sizes: string; purpose: string }) =>
        i.sizes === '192x192' && i.purpose === 'any'
    )
  );
  assert.ok(
    manifest.icons.some(
      (i: { sizes: string; purpose: string }) =>
        i.sizes === '512x512' && i.purpose === 'any'
    )
  );
  assert.ok(
    manifest.icons.some(
      (i: { sizes: string; purpose: string }) =>
        i.sizes === '512x512' && i.purpose === 'maskable'
    )
  );
});

test('iOS apple-touch-icon, favicon PNGs, and GitHub Pages .nojekyll exist', () => {
  const apple = readPngDimensions(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));
  assert.deepEqual(apple, { width: 180, height: 180 });

  const fav = readPngDimensions(path.join(PUBLIC_DIR, 'favicon-32x32.png'));
  assert.deepEqual(fav, { width: 32, height: 32 });

  assert.ok(
    fs.existsSync(path.join(PUBLIC_DIR, '.nojekyll')),
    'public/.nojekyll must exist for GitHub Pages'
  );
});

test('resolveAssetPath resolves root-relative image paths cleanly for GitHub Pages subpaths', () => {
  assert.equal(
    resolveAssetPath('/imagens/v-mol.webp', './'),
    './imagens/v-mol.webp'
  );
  assert.equal(
    resolveAssetPath('/apple-touch-icon.png', '/Edu_Estetica/'),
    '/Edu_Estetica/apple-touch-icon.png'
  );
  assert.equal(
    resolveAssetPath('https://example.com/foto.png', './'),
    'https://example.com/foto.png'
  );
  assert.equal(
    resolveAssetPath('./imagens/prizm.webp', './'),
    './imagens/prizm.webp'
  );
});

test('usePWAInstall pure helpers detect iOS user agents and standalone mode', () => {
  assert.equal(
    isIOSUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'
    ),
    true
  );
  assert.equal(
    isIOSUserAgent(
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/125.0'
    ),
    false
  );
  assert.equal(isStandaloneDisplayMode(true, false), true);
  assert.equal(isStandaloneDisplayMode(false, true), true);
  assert.equal(isStandaloneDisplayMode(false, false), false);
});

test('VitePWA Workbox bypasses /api/* with NetworkOnly and index.html has no duplicate manifest tag', () => {
  const viteConfig = fs.readFileSync(path.resolve(process.cwd(), 'vite.config.ts'), 'utf-8');
  assert.match(viteConfig, /handler:\s*['"]NetworkOnly['"]/);
  assert.match(viteConfig, /url\.pathname\.includes\(['"]\/api\/['"]\)/);
  assert.match(viteConfig, /cleanupOutdatedCaches:\s*true/);

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  assert.equal(
    /<link[^>]*rel=["']manifest["']/i.test(indexHtml),
    false,
    'index.html should not hardcode a second manifest link when VitePWA injects it'
  );
});
