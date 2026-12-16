import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateProgress,
  generateEndpointDart,
  generateFlutterCallDart,
  generateSpyYaml,
  getDartGlobalBinPathHint,
  interpolateCommand,
  validateCloudUrl,
  validateFieldName,
  validateProjectName,
  type SpyModelSpec,
} from './serverpodGenerator';
import { HACKATHON_STEPS } from '../data/hackathonGuide';

test('validateProjectName enforces valid Dart/Serverpod snake_case names', () => {
  assert.equal(validateProjectName('my_app').valid, true);
  assert.equal(validateProjectName('hack_pulse_2026').valid, true);
  assert.equal(validateProjectName('').valid, false);
  assert.equal(validateProjectName('MyApp').valid, false);
  assert.equal(validateProjectName('my app').valid, false);
  assert.equal(validateProjectName('2app').valid, false);
  assert.equal(validateProjectName('class').valid, false);
});

test('validateFieldName rejects invalid identifiers and reserved id column', () => {
  assert.equal(validateFieldName('title').valid, true);
  assert.equal(validateFieldName('createdAt').valid, true);
  assert.equal(validateFieldName('').valid, false);
  assert.equal(validateFieldName('id').valid, false);
  assert.equal(validateFieldName('123field').valid, false);
  assert.equal(validateFieldName('return').valid, false);
});

test('validateCloudUrl normalizes trailing slash and rejects invalid schemes', () => {
  const ok = validateCloudUrl('https://hack-pulse.serverpod.space');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, 'https://hack-pulse.serverpod.space/');

  const badScheme = validateCloudUrl('ftp://example.com');
  assert.equal(badScheme.valid, false);

  const empty = validateCloudUrl('   ');
  assert.equal(empty.valid, false);
});

test('interpolateCommand replaces {projectName} across commands', () => {
  assert.equal(
    interpolateCommand('serverpod create {projectName}', 'hack_pulse'),
    'serverpod create hack_pulse',
  );
  assert.equal(
    interpolateCommand('cd {projectName}_server', 'hack_pulse'),
    'cd hack_pulse_server',
  );
});

test('getDartGlobalBinPathHint returns OS-specific PATH hints', () => {
  const mac = getDartGlobalBinPathHint('macos-linux');
  assert.match(mac.command, /\.pub-cache\/bin/);

  const win = getDartGlobalBinPathHint('windows');
  assert.match(win.command, /LOCALAPPDATA/);
});

test('generateSpyYaml, generateEndpointDart, and generateFlutterCallDart output consistent code', () => {
  const spec: SpyModelSpec = {
    className: 'TaskItem',
    tableName: 'task_item',
    persistInDb: true,
    fields: [
      { id: '1', name: 'title', type: 'String', optional: false },
      { id: '2', name: 'points', type: 'int', optional: false },
      { id: '3', name: 'notes', type: 'String', optional: true },
    ],
  };

  const yaml = generateSpyYaml(spec);
  assert.match(yaml, /class: TaskItem/);
  assert.match(yaml, /table: task_item/);
  assert.match(yaml, /title: String/);
  assert.match(yaml, /notes: String\?/);

  const dart = generateEndpointDart(spec, 'task', 'createTask');
  assert.match(dart, /class TaskEndpoint extends Endpoint/);
  assert.match(dart, /TaskItem\.db\.insertRow\(session, taskItem\)/);
  assert.match(dart, /Future<List<TaskItem>> listTaskItems\(Session session\)/);

  const flutter = generateFlutterCallDart(
    'hack_pulse',
    spec,
    'task',
    'createTask',
    'https://hack-pulse.serverpod.space',
  );
  assert.match(flutter, /package:hack_pulse_client\/hack_pulse_client\.dart/);
  assert.match(flutter, /Client\('https:\/\/hack-pulse\.serverpod\.space\/'\)/);
  assert.match(flutter, /client\.task\.createTask\(payload\)/);
});

test('calculateProgress computes totals and percentages accurately', () => {
  const empty = calculateProgress(HACKATHON_STEPS, {});
  assert.equal(empty.completed, 0);
  assert.ok(empty.total >= 15);
  assert.equal(empty.percentage, 0);

  const checked = calculateProgress(HACKATHON_STEPS, {
    's1-flutter': true,
    's1-docker': true,
    's2-activate': true,
  });
  assert.equal(checked.completed, 3);
  assert.equal(checked.perStep['step-1'].completed, 2);
  assert.equal(checked.perStep['step-2'].completed, 1);
});
