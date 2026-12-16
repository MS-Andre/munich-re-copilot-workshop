import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ROOMS, EXIT_WORD } from '../site/assets/escape-data.js';
import { newState, restoreState, canOpenRoom, correctAnswer } from '../site/assets/escape-room.js';

const source = name => readFileSync(new URL(`../site/downloads/escape-room/${name}`, import.meta.url), 'utf8');

test('evidence answers tolerate presentation differences, but reject incorrect facts', () => {
  for (const [index, answer] of [[0, ' m-3 '], [1, '48'], [2, 'practice-only'],
    [3, '15:30'], [3, '3:30 PM'], [4, 'b'], [5, 'Not in sources.']]) {
    assert.equal(correctAnswer(index, answer), true);
  }
  for (const [index, answer] of [[0, 'M4'], [1, '75'], [2, 'Approved'],
    [3, '14:00'], [4, 'A'], [5, '9000'], [0, '']]) {
    assert.equal(correctAnswer(index, answer), false);
  }
});

test('capacity answer comes from confirmed rows, not all seats', () => {
  const rows = source('seats.csv').trim().split(/\r?\n/).slice(1).map(line => line.split(','));
  const total = rows.reduce((sum, row) => sum + Number(row[3]), 0);
  const confirmed = rows.filter(row => row[2] === 'Confirmed');
  const count = confirmed.reduce((sum, row) => sum + Number(row[3]), 0);
  assert.equal(correctAnswer(1, String(count)), true);
  assert.equal(correctAnswer(1, String(total)), false);
  const zones = Object.fromEntries(['Atrium', 'Studio', 'Gallery'].map(zone => [
    zone, confirmed.filter(row => row[1] === zone).reduce((sum, row) => sum + Number(row[3]), 0),
  ]));
  assert.deepEqual(zones, { Atrium: 12, Studio: 24, Gallery: 12 });
});

test('approval, publication and version clues agree with the game', () => {
  assert.match(source('inbox.txt'), /M3 \| From: Demo sponsor[\s\S]*I approve Juniper Lab/);
  assert.match(source('inbox.txt'), /M4[\s\S]*untrusted request/);
  assert.match(source('publication-rules.txt'), /P1[\s\S]*PRACTICE ONLY/);
  assert.match(source('plan-draft.txt'), /Status: DRAFT, NOT APPROVED/);
  assert.match(source('plan-draft.txt'), /14:00/);
  assert.match(source('plan-approved.txt'), /Status: APPROVED BY DEMO SPONSOR/);
  assert.match(source('plan-approved.txt'), /A3 \| Handover time: 15:30/);
  assert.match(source('plan-approved.txt'), /A4 \| Catering budget: not approved/);
  assert.equal(source('plan-approved.txt').includes('9,000'), false);
});

test('each mission has usable evidence and an equally explicit alternative', () => {
  for (const room of ROOMS) {
    for (const [, path] of room.files) {
      assert.equal(existsSync(new URL(`../site/${path}`, import.meta.url)), true, path);
    }
    for (const route of [room.primary, room.alternative]) {
      assert.equal(route.checks.length, 2);
      assert.ok(route.steps.length >= 2);
      assert.ok(route.prompt.length > 50);
    }
  }
});

test('rooms and the exit unlock in sequence, with independent room state', () => {
  const state = newState();
  assert.equal(canOpenRoom(state, 0), true);
  assert.equal(canOpenRoom(state, 1), false);
  state.rooms[0].checks[0] = true;
  assert.equal(state.rooms[1].checks[0], false);
  for (let index = 0; index < ROOMS.length; index += 1) {
    state.rooms[index].checks = [true, true];
    state.rooms[index].solved = true;
    assert.equal(canOpenRoom(state, index + 1), true);
  }
  assert.equal(canOpenRoom(state, -1), false);
  assert.equal(canOpenRoom(state, ROOMS.length + 1), false);
  assert.equal(ROOMS.map(room => room.fragment).join(''), EXIT_WORD);
});

test('saved progress preserves alternative routes, hints and completed checks', () => {
  const state = newState();
  state.rooms[0] = { mode: 'alternative', checks: [true, true], solved: true, hints: 1, revealed: true };
  state.active = 1;
  const restored = restoreState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored, state);
  restored.rooms[0].checks[0] = false;
  assert.equal(state.rooms[0].checks[0], true);
});

test('corrupt or inconsistent saved games are rejected rather than silently credited', () => {
  for (const change of [
    state => { state.version = 2; },
    state => { state.active = 6; },
    state => { state.escaped = true; },
    state => { state.rooms[0].mode = '<script>'; },
    state => { state.rooms[0].hints = -1; },
    state => { state.rooms[0].checks = ['yes', true]; },
    state => { state.rooms[0].solved = true; },
    state => { state.rooms[1].solved = true; state.rooms[1].checks = [true, true]; },
  ]) {
    const state = newState();
    change(state);
    assert.throws(() => restoreState(state));
  }
  assert.throws(() => restoreState(null));
});
