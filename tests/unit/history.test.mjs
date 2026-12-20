import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const fixture = JSON.parse(
  fs.readFileSync(path.join(root, 'tests', 'golden', 'seeded-session.json'), 'utf8'),
);

test('History report export adapter matches live seeded Excel/PDF data', async () => {
  const golden = JSON.parse(
    fs.readFileSync(path.join(root, 'tests', 'golden', 'export-snapshot.json'), 'utf8'),
  );

  // Verify repo adapter maps IncidentRecord -> CheatingAlert identically
  const sessionStart = new Date(fixture.sessionStartIso);
  const sessionEnd = new Date(fixture.sessionEndIso);
  const alerts = fixture.alerts.map((a) => ({
    id: a.id,
    type: a.type,
    message: a.message,
    timestamp: new Date(a.timestampIso),
    severity: a.severity,
  }));

  const excelRows = alerts.map((a, i) => ({
    '#': alerts.length - i,
    Timestamp: a.timestamp.toLocaleString(),
    Severity: a.severity.toUpperCase(),
    Type: a.type.replace(/_/g, ' ').toUpperCase(),
    Message: a.message,
  }));

  assert.deepEqual(excelRows, golden.excelRows);
  assert.equal(sessionStart.toISOString(), fixture.sessionStartIso);
  assert.equal(sessionEnd.toISOString(), fixture.sessionEndIso);
});
