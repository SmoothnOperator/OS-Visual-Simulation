import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DMA_MODES_META,
  getPcieMultiplier,
  computeDmaTickTelemetry,
  computeModeProjection
} from '../src/utils/dmaTelemetry.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('DMA_MODES_META defines burst, stealing, and transparent modes', () => {
  const ids = DMA_MODES_META.map((m) => m.id);
  assert.deepEqual(ids, ['burst', 'stealing', 'transparent']);
});

test('getPcieMultiplier maps PCIe generations correctly', () => {
  assert.equal(getPcieMultiplier('gen5'), 2);
  assert.equal(getPcieMultiplier('legacy'), 0.5);
  assert.equal(getPcieMultiplier('gen4'), 1);
  assert.equal(getPcieMultiplier(), 1);
});

test('computeModeProjection calculates exact Burst, Cycle Stealing, and Transparent metrics', () => {
  const burst = computeModeProjection('burst', 16, 'gen4');
  assert.deepEqual(burst, {
    totalClocks: 16,
    cpuStalls: 16,
    cpuWork: 0,
    cpuUtilPct: 0,
    bytesPerClock: '1.00',
    peakBandwidthGb: '2.84'
  });

  const stealing = computeModeProjection('stealing', 16, 'gen5');
  assert.deepEqual(stealing, {
    totalClocks: 31,
    cpuStalls: 16,
    cpuWork: 15,
    cpuUtilPct: 48,
    bytesPerClock: '0.52',
    peakBandwidthGb: '0.96'
  });

  const transparent = computeModeProjection('transparent', 16, 'legacy');
  assert.deepEqual(transparent, {
    totalClocks: 16,
    cpuStalls: 0,
    cpuWork: 16,
    cpuUtilPct: 100,
    bytesPerClock: '1.00*',
    peakBandwidthGb: '0.96'
  });
});

test('computeModeProjection clamps negative blockSize and falls back safely on zero/invalid values', () => {
  const negative = computeModeProjection('burst', -10);
  assert.equal(negative.totalClocks, 1);
  assert.equal(negative.cpuStalls, 1);

  const negativeStealing = computeModeProjection('stealing', -4);
  assert.equal(negativeStealing.totalClocks, 1);
  assert.equal(negativeStealing.cpuWork, 0);
  assert.equal(negativeStealing.cpuUtilPct, 0);

  for (const invalid of [0, NaN, 'abc', null, undefined]) {
    const proj = computeModeProjection('burst', invalid);
    assert.equal(proj.totalClocks, 16);
  }
});

test('computeDmaTickTelemetry computes active DMA, CPU-owned, completed, and stress states', () => {
  const burstActive = computeDmaTickTelemetry({
    mode: 'burst',
    busOwner: 'DMA Controller',
    transferredBytes: 4,
    blockSize: 16,
    currentClock: 4,
    pcieGen: 'gen4'
  });
  assert.equal(burstActive.busSaturation, 96);
  assert.equal(burstActive.bandwidthGb, '2.84');
  assert.equal(burstActive.bandwidthPct, 88);
  assert.equal(burstActive.maxBw, '3.20');

  const stealOdd = computeDmaTickTelemetry({
    mode: 'stealing',
    busOwner: 'DMA',
    transferredBytes: 2,
    blockSize: 16,
    currentClock: 3
  });
  assert.equal(stealOdd.busSaturation, 36);
  assert.equal(stealOdd.bandwidthGb, '0.48');

  const stealEven = computeDmaTickTelemetry({
    mode: 'stealing',
    busOwner: 'DMA',
    transferredBytes: 2,
    blockSize: 16,
    currentClock: 4
  });
  assert.equal(stealEven.busSaturation, 10);

  const transparent = computeDmaTickTelemetry({
    mode: 'transparent',
    busOwner: 'DMA',
    transferredBytes: 8,
    blockSize: 16,
    currentClock: 8,
    pcieGen: 'gen5'
  });
  assert.equal(transparent.busSaturation, 12);
  assert.equal(transparent.bandwidthGb, '3.84');
  assert.equal(transparent.bandwidthPct, 65);

  const completed = computeDmaTickTelemetry({
    mode: 'burst',
    busOwner: 'CPU',
    transferredBytes: 16,
    blockSize: 16,
    currentClock: 16
  });
  assert.equal(completed.busSaturation, 5);
  assert.equal(completed.bandwidthGb, '3.20');
  assert.equal(completed.bandwidthPct, 100);

  const stressed = computeDmaTickTelemetry({
    mode: 'transparent',
    stressInjected: true
  });
  assert.equal(stressed.busSaturation, 98);
});

test('HTML entrypoints define CSP meta tags and index.html uses external pages-redirect.js', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const indexCsp = indexHtml.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  assert.ok(indexCsp, 'index.html must include a Content-Security-Policy meta tag');
  assert.equal(
    indexCsp[1],
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' ws://localhost:* ws://127.0.0.1:*; object-src 'none'; base-uri 'self'; form-action 'self'"
  );
  assert.match(indexHtml, /<script\s+src="\.\/pages-redirect\.js"><\/script>/);

  const inlineExecutableScripts = [...indexHtml.matchAll(/<script\b([^>]*)>/gi)].filter(
    (m) => !/\bsrc=/i.test(m[1]) && !/type=["']application\/ld\+json["']/i.test(m[1])
  );
  assert.equal(inlineExecutableScripts.length, 0, 'index.html must not contain inline executable scripts');

  const redirectJs = fs.readFileSync(path.join(ROOT, 'public', 'pages-redirect.js'), 'utf8');
  assert.match(redirectJs, /github\.io/);
  assert.match(redirectJs, /standalone\.html/);

  const standaloneHtml = fs.readFileSync(path.join(ROOT, 'standalone.html'), 'utf8');
  const standaloneCsp = standaloneHtml.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  assert.ok(standaloneCsp, 'standalone.html must include a Content-Security-Policy meta tag');
  assert.equal(
    standaloneCsp[1],
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"
  );
});
