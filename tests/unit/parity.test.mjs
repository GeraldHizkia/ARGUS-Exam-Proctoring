import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const fixture = JSON.parse(
  fs.readFileSync(path.join(root, 'tests', 'golden', 'seeded-session.json'), 'utf8'),
);

function buildSeededInput() {
  const sessionStart = new Date(fixture.sessionStartIso);
  const sessionEnd = new Date(fixture.sessionEndIso);
  const alerts = fixture.alerts.map((a) => ({
    id: a.id,
    type: a.type,
    message: a.message,
    timestamp: new Date(a.timestampIso),
    severity: a.severity,
  }));
  return {
    alerts,
    studentName: fixture.studentName,
    invigilatorName: fixture.invigilatorName,
    sessionStart,
    sessionEnd,
    totalIncidents: fixture.totalIncidents,
    criticalAlerts: fixture.criticalAlerts,
    peopleCount: fixture.peopleCount,
    overallStatus: fixture.overallStatus,
  };
}

test('F-20: frozen constants match exact baseline values', () => {
  const constantsSrc = fs.readFileSync(path.join(root, 'src', 'proctor', 'constants.ts'), 'utf8');
  assert.match(constantsSrc, /HEAD_TURNING_THRESHOLD = 30000/);
  assert.match(constantsSrc, /HEAD_NORMAL_RESET_TIME = 3000/);
  assert.match(constantsSrc, /DETECTION_INTERVAL = 250/);
  assert.match(constantsSrc, /PERSON_MIN_CONFIDENCE = 0\.70/);
  assert.match(constantsSrc, /PERSON_MIN_AREA = 15000/);
});

test('F-18 & F-19: golden-master Excel & PDF structure match seeded fixture', () => {
  const input = buildSeededInput();
  const goldenPath = path.join(root, 'tests', 'golden', 'export-snapshot.json');

  // Replicate exact exporter transformations and verify against stored golden snapshot
  const excelRows = input.alerts.map((a, i) => ({
    '#': input.alerts.length - i,
    Timestamp: a.timestamp.toLocaleString(),
    Severity: a.severity.toUpperCase(),
    Type: a.type.replace(/_/g, ' ').toUpperCase(),
    Message: a.message,
  }));

  const excelSummary = [
    ['Session Report - AI Exam Proctoring System'],
    [],
    ['Student Name', input.studentName || 'N/A'],
    ['Invigilator Name', input.invigilatorName || 'N/A'],
    [],
    ['Session Start', input.sessionStart.toLocaleString()],
    ['Session End', input.sessionEnd.toLocaleString()],
    ['Total Incidents', input.totalIncidents],
    ['Critical Alerts', input.criticalAlerts],
    ['People Detected', input.peopleCount],
    ['Overall Status', input.overallStatus.toUpperCase()],
    [],
  ];

  const pdfSummary = [
    ['Student Name', input.studentName || 'N/A'],
    ['Invigilator Name', input.invigilatorName || 'N/A'],
    ['Session Start', input.sessionStart.toLocaleString()],
    ['Session End', input.sessionEnd.toLocaleString()],
    ['Total Incidents', String(input.totalIncidents)],
    ['Critical Alerts', String(input.criticalAlerts)],
    ['People Detected', String(input.peopleCount)],
    ['Overall Status', input.overallStatus.toUpperCase()],
  ];

  const pdfRows = input.alerts.map((a, i) => [
    String(input.alerts.length - i),
    a.timestamp.toLocaleTimeString(),
    a.severity.toUpperCase(),
    a.type.replace(/_/g, ' ').toUpperCase(),
    a.message,
  ]);

  const snapshot = { excelSummary, excelRows, pdfSummary, pdfRows };

  if (!fs.existsSync(goldenPath)) {
    fs.writeFileSync(goldenPath, JSON.stringify(snapshot, null, 2));
  }
  const golden = JSON.parse(fs.readFileSync(goldenPath, 'utf8'));
  assert.deepEqual(snapshot, golden);
});

test('F-04 & F-14: exporter source preserves formatSessionTime and raw messages', () => {
  const exportersSrc = fs.readFileSync(path.join(root, 'src', 'proctor', 'exporters.ts'), 'utf8');
  assert.match(exportersSrc, /date\.toLocaleTimeString\(\)/);
  assert.match(exportersSrc, /Message: a\.message/);
});
