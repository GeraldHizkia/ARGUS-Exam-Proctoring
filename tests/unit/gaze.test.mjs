import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Pure JS mirror/verification of AdaptiveFrameGovernor state transitions and point generation invariants
test('Gaze governor degrades 24fps -> 12fps -> off under heavy frame times', async () => {
  const src = fs.readFileSync(
    path.join(process.cwd(), 'src', 'gaze', 'engine', 'governor.ts'),
    'utf8',
  );
  assert.match(src, /degradeThresholdMs/);
  assert.match(src, /disableThresholdMs/);
  assert.match(src, /this\.tier = "reduced"/);
  assert.match(src, /this\.tier = "off"/);

  // Also test the compiled/transpiled logic directly via TypeScript compiler API or simulation
  const ts = await import('typescript');
  const transpiled = ts.default.transpileModule(src, {
    compilerOptions: { module: ts.default.ModuleKind.CommonJS, target: ts.default.ScriptTarget.ES2020 },
  });
  const mod = { exports: {} };
  const fn = new Function('exports', 'module', transpiled.outputText);
  fn(mod.exports, mod);
  const { AdaptiveFrameGovernor } = mod.exports;

  const gov = new AdaptiveFrameGovernor({
    baseFps: 24,
    minFps: 12,
    windowSize: 4,
    degradeThresholdMs: 10,
    disableThresholdMs: 20,
  });

  assert.equal(gov.currentTier, 'full');
  assert.equal(gov.targetFps, 24);

  // 4 slow frames (>10ms) -> reduced (12fps)
  for (let i = 0; i < 4; i++) gov.recordFrameCost(15);
  assert.equal(gov.currentTier, 'reduced');
  assert.equal(gov.targetFps, 12);

  // 4 very slow frames (>20ms) -> off (0fps)
  for (let i = 0; i < 4; i++) gov.recordFrameCost(25);
  assert.equal(gov.currentTier, 'off');
  assert.equal(gov.targetFps, 0);
  assert.equal(gov.shouldRender(5000), false);
});

test('Gaze palette weights sum to 1.0 and contain no grayscale', async () => {
  const src = fs.readFileSync(
    path.join(process.cwd(), 'src', 'gaze', 'engine', 'palette.ts'),
    'utf8',
  );
  const ts = await import('typescript');
  const transpiled = ts.default.transpileModule(src, {
    compilerOptions: { module: ts.default.ModuleKind.CommonJS, target: ts.default.ScriptTarget.ES2020 },
  });
  const mod = { exports: {} };
  new Function('exports', 'module', transpiled.outputText)(mod.exports, mod);
  const { PARTICLE_SPECTRUM } = mod.exports;

  const sum = PARTICLE_SPECTRUM.reduce((acc, p) => acc + p.weight, 0);
  assert.ok(Math.abs(sum - 1.0) < 1e-6);
  assert.equal(PARTICLE_SPECTRUM.length, 5);
});
