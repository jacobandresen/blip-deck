import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gate, cross, TUNING } from '../src/gate.js';

test('the stick engages past its threshold and lets go under a smaller one', () => {
  const move = gate(100, 100);
  assert.deepEqual(move(100, 90), []); // 10px: not yet
  assert.deepEqual(move(100, 100 - TUNING.engage - 1), ['up']);
  assert.deepEqual(move(100, 90), ['up']); // 10px still holds once engaged
  assert.deepEqual(move(100, 95), []);
});

test('eight sectors, held a few degrees past their edge', () => {
  const move = gate(0, 0);
  assert.deepEqual(move(30, -30), ['up', 'right']);
  assert.deepEqual(move(30, 0), ['right']);
  assert.deepEqual(move(-30, 30), ['down', 'left']);
  // 25 degrees off "down-left" is inside its 22.5 + 8 degree hold
  const a = (225 - 25) * Math.PI / 180;
  assert.deepEqual(move(30 * Math.sin(a), -30 * Math.cos(a)), ['down', 'left']);
});

test('the centre follows a thumb that strays, so turning back acts at once', () => {
  const move = gate(0, 0, { maxR: 40 });
  assert.deepEqual(move(200, 0), ['right']); // the pivot is now at 160, 0
  assert.deepEqual(move(140, 0), ['left']);
});

test('the cross: four ways and a dead middle; a corner holds two', () => {
  assert.deepEqual(cross(0, 0), []);
  assert.deepEqual(cross(0.9, 0.1), ['right']);
  assert.deepEqual(cross(-0.8, -0.8), ['up', 'left']);
  assert.deepEqual(cross(0.2, 0.9, 0.1), ['down', 'right']);
});

test('every one of the eight sectors, from its middle', () => {
  const ways = [['up'], ['up', 'right'], ['right'], ['down', 'right'], ['down'], ['down', 'left'], ['left'], ['up', 'left']];
  ways.forEach((names, i) => {
    const a = i * 45 * Math.PI / 180, move = gate(0, 0);
    assert.deepEqual(move(30 * Math.sin(a), -30 * Math.cos(a)), names, `${i * 45} degrees`);
  });
});

test('a sector holds 22.5 + hyst degrees past its middle, then gives way to the next', () => {
  const at = (move, deg) => move(30 * Math.sin(deg * Math.PI / 180), -30 * Math.cos(deg * Math.PI / 180));
  const move = gate(0, 0);
  assert.deepEqual(at(move, 90), ['right']);
  assert.deepEqual(at(move, 90 - 22.5 - TUNING.hyst + 0.5), ['right'], 'just inside the hold');
  assert.deepEqual(at(move, 90 - 22.5 - TUNING.hyst - 0.5), ['up', 'right'], 'just past it');
  // and back: up-right now holds as far toward right
  assert.deepEqual(at(move, 45 + 22.5 + TUNING.hyst - 0.5), ['up', 'right']);
  assert.deepEqual(at(move, 45 + 22.5 + TUNING.hyst + 0.5), ['right']);
});

test('straight: the four straight ways as wide as asked, the diagonals between them the rest', () => {
  const at = (deg, straight) => gate(0, 0, { straight })(30 * Math.sin(deg * Math.PI / 180), -30 * Math.cos(deg * Math.PI / 180));
  for (const [straight, deg, names] of [[64, 31, ['up']], [64, 33, ['up', 'right']], [64, 57, ['up', 'right']], [64, 59, ['right']],
    [64, 329, ['up']], [64, 327, ['up', 'left']], [30, 14, ['up']], [30, 16, ['up', 'right']], [30, 254, ['down', 'left']], [30, 256, ['left']]])
    assert.deepEqual(at(deg, straight), names, `${deg} degrees of ${straight}`);
});

test('a wide thumb pushes farther before the stick moves, a fingertip as far as ever', () => {
  const engages = (radius, tuning) => { const move = gate(0, 0, tuning, radius); let px = 0; while (!move(++px, 0).length); return px; };
  assert.equal(engages(0, { engage: 10 }), 10);
  assert.equal(engages(12, { engage: 10 }), 10);
  assert.equal(engages(28, { engage: 10 }), 14);
  assert.equal(engages(90, { engage: 10 }), 20, 'and no farther than this');
});

test('fresh from the centre a thumb gets the nearest sector, with no hold to fight', () => {
  const move = gate(0, 0);
  const a = 23 * Math.PI / 180; // just past the up / up-right line
  assert.deepEqual(move(30 * Math.sin(a), -30 * Math.cos(a)), ['up', 'right']);
});

test('the thresholds to the pixel: engage at its distance, let go under the release one, engage again from afresh', () => {
  const move = gate(0, 0);
  assert.deepEqual(move(TUNING.engage - 0.1, 0), []);
  assert.deepEqual(move(TUNING.engage, 0), ['right']);
  assert.deepEqual(move(TUNING.release, 0), ['right']);
  assert.deepEqual(move(TUNING.release - 0.1, 0), []);
  assert.deepEqual(move(TUNING.release + 1, 0), [], 'once let go, it needs the engage distance again');
  assert.deepEqual(move(0, TUNING.engage), ['down']);
});

test('a thumb that strays far on a diagonal drags the centre along that diagonal', () => {
  const move = gate(0, 0, { maxR: 40 });
  assert.deepEqual(move(300, 300), ['down', 'right']);
  // the pivot is 40px back along the diagonal: a small move back up-left reverses at once
  assert.deepEqual(move(300 - 40 / Math.SQRT2 - 20, 300 - 40 / Math.SQRT2 - 20), ['up', 'left']);
});

test('inside maxR the centre stays put', () => {
  const move = gate(0, 0, { maxR: 40 });
  assert.deepEqual(move(39, 0), ['right']);
  assert.deepEqual(move(-20, 0), ['left'], 'the pivot did not move: 20px left of it is left');
});

test('a partial tuning keeps the rest; undefined, NaN and text keep their defaults', () => {
  const move = gate(0, 0, { engage: 30, release: undefined, hyst: NaN, maxR: '9' });
  assert.deepEqual(move(25, 0), [], 'engage is 30');
  assert.deepEqual(move(30, 0), ['right']);
  assert.deepEqual(move(TUNING.release, 0), ['right'], 'release kept its default');
  assert.deepEqual(move(TUNING.release - 1, 0), []);
  assert.deepEqual(move(100, 0), ['right'], 'maxR kept its default: the pivot follows to 54px back');
  assert.deepEqual(move(100 - TUNING.maxR - 20, 0), ['left']);
});

test('a release set at or past engage is held under it: no flicker between the two', () => {
  const move = gate(0, 0, { engage: 16, release: 20 });
  assert.deepEqual(move(16, 0), ['right']);
  assert.deepEqual(move(17, 0), ['right']);
  assert.deepEqual(move(18, 0), ['right'], 'between engage and the asked release it stays held');
  assert.deepEqual(move(14.9, 0), []);
});

test('the cross: its dead middle is exclusive, and the default is about a third of the radius', () => {
  assert.deepEqual(cross(0.32, 0), []);
  assert.deepEqual(cross(0.33, 0), ['right']);
  assert.deepEqual(cross(0, -0.33), ['up']);
  assert.deepEqual(cross(-1, 1), ['down', 'left']);
  assert.deepEqual(cross(0.5, 0.5, 0.6), []);
});
