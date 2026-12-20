import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

test('Landing page does not import monitor core or TF.js', () => {
  const landingPage = fs.readFileSync(path.join(root, 'app', 'page.tsx'), 'utf8');
  const landingClient = fs.readFileSync(
    path.join(root, 'src', 'features', 'landing', 'LandingPageClient.tsx'),
    'utf8',
  );
  const sim = fs.readFileSync(
    path.join(root, 'src', 'simulated', 'SimulatedProctor.ts'),
    'utf8',
  );

  for (const src of [landingPage, landingClient, sim]) {
    assert.doesNotMatch(src, /useProctor/);
    assert.doesNotMatch(src, /@tensorflow/);
    assert.doesNotMatch(src, /useSessionRecorder/);
  }
});

test('Monitor page does not import landing components or SimulatedProctor', () => {
  const monitorPage = fs.readFileSync(path.join(root, 'app', 'monitor', 'page.tsx'), 'utf8');
  assert.doesNotMatch(monitorPage, /LandingPageClient/);
  assert.doesNotMatch(monitorPage, /SimulatedProctor/);
});
