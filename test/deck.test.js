import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { box, hold, pointer, touch } from './setup.js';

const { BlipDeck, LABELS } = await import('../src/index.js');

let deck, events, turns;
/** A deck with `attrs`, its parts laid out: per station a 200px column, stick, cross or dial at 0-80, buttons at 100 and 150. */
function make(attrs = '') {
  document.body.innerHTML = `<blip-deck ${attrs}></blip-deck>`;
  deck = document.body.firstChild;
  events = [];
  deck.addEventListener('blip-input', (e) => events.push(`${e.detail.name} ${e.detail.down ? 'down' : 'up'}`));
  turns = [];
  deck.addEventListener('blip-turn', (e) => turns.push([e.detail.name, e.detail.turn]));
  layout();
  return deck;
}
function layout() {
  for (const st of $$('.station')) {
    const x = 200 * Number(st.dataset.who);
    const controls = deck.getAttribute('controls') || 'stick'; // the ones not shown have no box, as in a browser
    box(st.querySelector('.stick'), x, 0, controls === 'stick' ? 80 : 0, 100);
    box(st.querySelector('.dpad'), x, 0, controls === 'pad' ? 80 : 0, 80);
    box(st.querySelector('.dial'), x, 0, controls === 'dial' ? 80 : 0, 80);
    st.querySelectorAll('.cap').forEach((cap, i) => box(cap, x + 100 + 50 * i, 20, 40, 40));
  }
}
const $ = (s) => deck.shadowRoot.querySelector(s);
const $$ = (s) => [...deck.shadowRoot.querySelectorAll(s)];
const take = () => events.splice(0);

beforeEach(() => make());

test('one tag defines the element and draws one station with a stick, a cross and one button', () => {
  assert.equal(customElements.get('blip-deck'), BlipDeck);
  assert.equal($$('.station').length, 1);
  assert.ok($('.stick') && $('.dpad') && $('style'));
  assert.deepEqual($$('.cap').map((c) => c.dataset.name), ['button1']);
});

test('buttons get legends; two seats give station two its own names', () => {
  make(`seats="2" buttons='["FIRE","JUMP","EXTRA"]'`);
  assert.deepEqual($$('.cap').map((c) => [c.dataset.name, c.textContent]),
    [['button1', 'FIRE'], ['button2', 'JUMP'], ['p2button1', 'FIRE'], ['p2button2', 'JUMP']]);
  assert.deepEqual($$('.station[data-who="1"] .arm').map((a) => a.dataset.name), ['p2up', 'p2right', 'p2down', 'p2left']);
});

test('a bad buttons attribute falls back to one plain button', () => {
  make(`buttons='{"oops"'`);
  assert.deepEqual($$('.cap').map((c) => c.textContent), ['']);
  make(`buttons='[]'`);
  assert.equal($$('.cap').length, 1);
});

test('screen readers hear what each part is, in the page\'s language', () => {
  make(`seats="2" buttons='["","<b>"]'`);
  assert.equal($('.station').getAttribute('aria-label'), 'Player 1');
  assert.deepEqual($$('.cap').slice(0, 2).map((c) => c.getAttribute('aria-label')), ['Button 1', '<b>']);
  assert.equal($('.station[data-who="1"] .legend').textContent, '<b>'); // escaped
  assert.equal($('.cap').getAttribute('aria-pressed'), 'false');
  deck.labels = { player: 'Spieler {n}', up: 'Hoch' };
  assert.equal($$('.station')[1].getAttribute('aria-label'), 'Spieler 2');
  assert.equal($('.arm.up').getAttribute('aria-label'), 'Hoch');
  assert.equal($('.arm.down').getAttribute('aria-label'), LABELS.down);
  assert.equal(deck.labels.stick, 'Joystick');
  const loose = document.createElement('blip-deck');
  loose.labels = { pad: 'Kreuz' }; // before it is in the page: used when it renders
  document.body.append(loose);
  assert.equal(loose.shadowRoot.querySelector('.dpad').getAttribute('aria-label'), 'Kreuz');
});

test('a mouse presses a button, slides to the next, and lets go', () => {
  make(`buttons='["A","B"]'`);
  pointer(deck, 'pointerdown', 120, 40);
  assert.deepEqual(take(), ['button1 down']);
  assert.equal($('.cap').getAttribute('aria-pressed'), 'true');
  hold();
  pointer(deck, 'pointermove', 195, 40); // 5px past the second button: within the slop
  assert.deepEqual(take(), ['button1 up', 'button2 down']);
  hold();
  pointer(deck, 'pointermove', 400, 40);
  assert.deepEqual(take(), ['button2 up']);
  pointer(deck, 'pointerup', 400, 40);
  pointer(deck, 'pointermove', 120, 40); // not held: nothing
  assert.deepEqual(take(), []);
});

test('a quick tap lasts a frame: its release waits, then fires', async () => {
  pointer(deck, 'pointerdown', 120, 40);
  pointer(deck, 'pointerup', 120, 40);
  assert.deepEqual(take(), ['button1 down']);
  assert.equal($('.cap').getAttribute('aria-pressed'), 'true');
  hold(20);
  await new Promise((r) => setTimeout(r, 30));
  assert.deepEqual(take(), ['button1 up']);
});

test('a pointer the browser cannot capture (a synthetic one) still presses', () => {
  deck.setPointerCapture = () => { throw new DOMException('no such pointer', 'NotFoundError'); };
  pointer(deck, 'pointerdown', 120, 40);
  assert.deepEqual(take(), ['button1 down']);
});

test('a press off every control does nothing', () => {
  pointer(deck, 'pointerdown', 90, 300);
  pointer(deck, 'pointerup', 90, 300);
  assert.deepEqual(take(), []);
});

test('dragging the stick holds directions and leans it', () => {
  pointer(deck, 'pointerdown', 40, 50);
  pointer(deck, 'pointermove', 40, 20);
  assert.deepEqual(take(), ['up down']);
  assert.equal($('.station').style.getPropertyValue('--dy'), '-1');
  hold();
  pointer(deck, 'pointermove', 70, 20);
  assert.deepEqual(take(), ['right down']);
  assert.equal(Number($('.station').style.getPropertyValue('--dx')).toFixed(3), Math.SQRT1_2.toFixed(3));
  hold();
  pointer(deck, 'pointercancel', 70, 20);
  assert.deepEqual(take(), ['up up', 'right up']);
});

test('the stick takes its tuning', () => {
  deck.tuning = { engage: 40 };
  pointer(deck, 'pointerdown', 40, 50);
  pointer(deck, 'pointermove', 40, 20);
  assert.deepEqual(take(), []);
});

test('the cross reads where the thumb is from its centre', () => {
  make('controls="pad"');
  pointer(deck, 'pointerdown', 75, 40);
  assert.deepEqual(take(), ['right down']);
  hold();
  pointer(deck, 'pointermove', 5, 75);
  assert.deepEqual(take(), ['right up', 'down down', 'left down']);
});

test('fingers each hold their own control; the touch list decides what is still down', () => {
  make(`seats="2" buttons='["A","B"]'`);
  const e = touch(deck, 'touchstart', [[1, 120, 40]]);
  assert.ok(e.defaultPrevented);
  touch(deck, 'touchstart', [[1, 120, 40], [2, 320, 40]], [[2, 320, 40]]);
  assert.deepEqual(take(), ['button1 down', 'p2button1 down']);
  hold();
  touch(deck, 'touchmove', [[1, 170, 40], [2, 320, 40]]);
  assert.deepEqual(take(), ['button1 up', 'button2 down']);
  hold();
  touch(deck, 'touchcancel', [[2, 320, 40]], [[1, 170, 40]]);
  assert.deepEqual(take(), ['button2 up']);
  touch(deck, 'touchend', [], [[2, 320, 40]]);
  assert.deepEqual(take(), ['p2button1 up']);
  pointer(deck, 'pointerdown', 120, 40, { pointerType: 'touch' }); // the touch events had it
  assert.deepEqual(take(), []);
});

test('press() lights a control without firing; release() lets go of everything', () => {
  deck.press('up', true);
  assert.equal($('.arm.up').getAttribute('aria-pressed'), 'true');
  assert.equal($('.station').style.getPropertyValue('--dy'), '-1');
  assert.deepEqual(take(), []);
  deck.press('up', false);
  assert.equal($('.arm.up').getAttribute('aria-pressed'), 'false');
  pointer(deck, 'pointerdown', 120, 40);
  deck.press('button1', true);
  deck.release();
  assert.deepEqual(take(), ['button1 down', 'button1 up']);
  assert.equal($('.cap').getAttribute('aria-pressed'), 'false');
});

test('changing the buttons redraws and lets go first; leaving the page lets go', () => {
  pointer(deck, 'pointerdown', 120, 40);
  deck.setAttribute('buttons', '["X"]');
  assert.deepEqual(take(), ['button1 down', 'button1 up']);
  assert.equal($('.cap').textContent, 'X');
  layout();
  pointer(deck, 'pointerdown', 120, 40, { pointerId: 2 });
  deck.remove();
  assert.deepEqual(take(), ['button1 down', 'button1 up']);
});

test('no context menu from a long press', () => {
  const e = new Event('contextmenu', { cancelable: true });
  deck.dispatchEvent(e);
  assert.ok(e.defaultPrevented);
});

// ---- The joystick, held fast ----

test('a pointer whose capture is lost lets go of what it held', () => {
  pointer(deck, 'pointerdown', 40, 50);
  pointer(deck, 'pointermove', 40, 20);
  assert.deepEqual(take(), ['up down']);
  hold();
  pointer(deck, 'lostpointercapture', 40, 20);
  assert.deepEqual(take(), ['up up']);
  pointer(deck, 'pointermove', 40, 90); // nothing held any more
  assert.deepEqual(take(), []);
});

test('a page put away lets go of everything; coming back holds nothing', () => {
  const hidden = (on) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => on }); document.dispatchEvent(new Event('visibilitychange')); };
  touch(deck, 'touchstart', [[1, 120, 40]]);
  assert.deepEqual(take(), ['button1 down']);
  hidden(false);
  assert.deepEqual(take(), [], 'shown again: nothing to let go of');
  hidden(true);
  assert.deepEqual(take(), ['button1 up']);
  touch(deck, 'touchstart', [[2, 120, 40]]);
  take();
  deck.remove(); // a deck taken out of the page no longer listens
  take();
  hidden(true);
  assert.deepEqual(take(), []);
  hidden(false);
});

test('a thumb just off the stick takes it; one well off does not', () => {
  pointer(deck, 'pointerdown', -10, 50); // 10px left of the stick's box: within the slop
  pointer(deck, 'pointermove', -10, 20);
  assert.deepEqual(take(), ['up down']);
  pointer(deck, 'pointerup', -10, 20);
  hold();
  pointer(deck, 'pointerdown', -20, 50, { pointerId: 2 });
  pointer(deck, 'pointermove', -20, 20, { pointerId: 2 });
  assert.deepEqual(take(), ['up up']);
});

test('reach: a thumb anywhere near takes the nearest control, and the stick starts where it landed', () => {
  make('reach="60"');
  assert.equal($('.panel').style.getPropertyValue('--reach'), '60px');
  pointer(deck, 'pointerdown', -50, 90);
  assert.deepEqual(take(), []);
  pointer(deck, 'pointermove', -50, 60);
  assert.deepEqual(take(), ['up down']);
  pointer(deck, 'pointerdown', 150, 110, { pointerId: 2 }); // 50px under the button
  assert.deepEqual(take(), ['button1 down']);
  pointer(deck, 'pointerdown', 150, 130, { pointerId: 3 }); // 70: out of reach
  assert.deepEqual(take(), []);
});

test('an attribute set to what it was lets go of nothing', () => {
  make('reach="60"');
  pointer(deck, 'pointerdown', 40, 50);
  pointer(deck, 'pointermove', 40, 20);
  deck.setAttribute('reach', 60);
  assert.deepEqual(take(), ['up down']);
});

test('reach on a dial', () => {
  make('controls="dial" reach="60"');
  pointer(deck, 'pointerdown', -50, 40);
  assert.deepEqual(take(), ['dial down']);
});

test('the stick holds two directions on a diagonal and drops one when the thumb swings back straight', () => {
  pointer(deck, 'pointerdown', 40, 50);
  pointer(deck, 'pointermove', 70, 20);
  assert.deepEqual(take().sort(), ['right down', 'up down']);
  hold();
  pointer(deck, 'pointermove', 80, 50);
  assert.deepEqual(take(), ['up up']);
});

// ---- The dial ----

/** Where a finger is, `r` px from the dial's centre (40, 40) at `deg` degrees (0 = right, clockwise). */
const on = (deg, r = 30, cx = 40) => [cx + r * Math.cos(deg * Math.PI / 180), 40 + r * Math.sin(deg * Math.PI / 180)];
const sum = () => turns.reduce((s, [, t]) => s + t, 0);
const deg = (rad) => Math.round(rad * 180 / Math.PI);

test('controls="dial" draws a dial in each station, named for its player', () => {
  make('controls="dial" seats="2"');
  assert.deepEqual($$('.dial').map((d) => [d.dataset.name, d.getAttribute('part'), d.getAttribute('aria-label')]),
    [['dial', 'dial', 'Dial'], ['p2dial', 'dial', 'Dial']]);
  deck.labels = { dial: 'Drehknopf' };
  assert.equal($('.dial').getAttribute('aria-label'), 'Drehknopf');
});

test('grabbing the dial holds it; letting go releases it; a grab that does not turn turns nothing', () => {
  make('controls="dial"');
  pointer(deck, 'pointerdown', ...on(0));
  assert.deepEqual(take(), ['dial down']);
  assert.equal($('.dial').getAttribute('aria-pressed'), 'true');
  pointer(deck, 'pointermove', ...on(0));
  hold();
  pointer(deck, 'pointerup', ...on(0));
  assert.deepEqual(take(), ['dial up']);
  assert.deepEqual(turns, []);
});

test('a turn fires blip-turn by how far it went: clockwise positive, back negative', () => {
  make('controls="dial"');
  pointer(deck, 'pointerdown', ...on(0));
  for (let a = 10; a <= 90; a += 10) pointer(deck, 'pointermove', ...on(a));
  assert.equal(turns.length, 9);
  assert.ok(turns.every(([name, t]) => name === 'dial' && deg(t) === 10));
  assert.equal(deg(sum()), 90);
  turns.length = 0;
  for (let a = 80; a >= -90; a -= 10) pointer(deck, 'pointermove', ...on(a));
  assert.equal(deg(sum()), -180);
  assert.deepEqual(take(), ['dial down'], 'turning is not a press: dial stays down');
});

test('a turn across the back of the knob goes the short way round', () => {
  make('controls="dial"');
  pointer(deck, 'pointerdown', ...on(170));
  pointer(deck, 'pointermove', ...on(-170)); // 170 to 190 degrees: 20 on, not 340 back
  assert.equal(deg(sum()), 20);
  pointer(deck, 'pointermove', ...on(170));
  assert.equal(deg(sum()), 0);
});

test('a whole turn and more adds up; a fast one in big steps too', () => {
  make('controls="dial"');
  pointer(deck, 'pointerdown', ...on(0));
  for (let a = 5; a <= 540; a += 5) pointer(deck, 'pointermove', ...on(a));
  assert.equal(deg(sum()), 540);
  turns.length = 0;
  for (let a = 540 - 170; a >= 0; a -= 170) pointer(deck, 'pointermove', ...on(a)); // under half a turn a step
  assert.equal(deg(sum()), -510);
});

test('near the middle a finger turns nothing, and coming out of it starts afresh without a jump', () => {
  make('controls="dial"');
  pointer(deck, 'pointerdown', ...on(0, 5)); // 5px from the centre: under 15% of 80px
  pointer(deck, 'pointermove', ...on(180, 5));
  assert.deepEqual(turns, []);
  assert.deepEqual(take(), ['dial down'], 'the middle still holds the dial');
  pointer(deck, 'pointermove', ...on(90));
  assert.deepEqual(turns, [], 'the first angle out of the middle is where it starts');
  pointer(deck, 'pointermove', ...on(100));
  assert.equal(deg(sum()), 10);
  pointer(deck, 'pointermove', ...on(0, 3));
  pointer(deck, 'pointermove', ...on(-90));
  assert.equal(deg(sum()), 10, 'through the middle: no half-turn jump');
});

test('the ring round the dial grabs it; beyond the ring nothing does', () => {
  make('controls="dial"');
  pointer(deck, 'pointerdown', ...on(180, 65)); // 25px past the rim of a 40px-radius knob: within 35% of 80px
  pointer(deck, 'pointermove', ...on(170, 65));
  assert.deepEqual(take(), ['dial down']);
  assert.equal(deg(sum()), -10);
  hold();
  pointer(deck, 'pointerup', ...on(170, 65));
  assert.deepEqual(take(), ['dial up']);
  pointer(deck, 'pointerdown', ...on(180, 70), { pointerId: 2 }); // 30px past the rim: outside the ring
  assert.deepEqual(take(), []);
});

test('a button inside the dial\'s ring is still the button', () => {
  make('controls="dial" buttons=\'["SERVE"]\'');
  pointer(deck, 'pointerdown', 110, 40); // inside the cap at 100-140, and 70px from the dial's centre
  assert.deepEqual(take(), ['button1 down']);
});

test('one finger turns the dial while another holds a button; each lets go alone', () => {
  make('controls="dial" buttons=\'["SERVE"]\'');
  touch(deck, 'touchstart', [[1, ...on(0)]]);
  touch(deck, 'touchstart', [[1, ...on(0)], [2, 120, 40]], [[2, 120, 40]]);
  assert.deepEqual(take(), ['dial down', 'button1 down']);
  touch(deck, 'touchmove', [[1, ...on(30)], [2, 125, 40]]);
  assert.equal(deg(sum()), 30);
  hold();
  touch(deck, 'touchend', [[2, 125, 40]], [[1, ...on(30)]]);
  assert.deepEqual(take(), ['dial up']);
  touch(deck, 'touchend', [], [[2, 125, 40]]);
  assert.deepEqual(take(), ['button1 up']);
});

test('a second finger on a held dial turns it too, each from where it is', () => {
  make('controls="dial"');
  touch(deck, 'touchstart', [[1, ...on(0)]]);
  touch(deck, 'touchstart', [[1, ...on(0)], [2, ...on(180)]], [[2, ...on(180)]]);
  touch(deck, 'touchmove', [[1, ...on(10)], [2, ...on(190)]]);
  assert.equal(deg(sum()), 20);
  assert.deepEqual(take(), ['dial down'], 'one dial, held once');
});

test('station two\'s dial has its own names and its own hand', () => {
  make('controls="dial" seats="2"');
  pointer(deck, 'pointerdown', ...on(0, 30, 240));
  pointer(deck, 'pointermove', ...on(45, 30, 240));
  assert.deepEqual(take(), ['p2dial down']);
  assert.deepEqual(turns.map(([n, t]) => [n, deg(t)]), [['p2dial', 45]]);
  deck.turnTo(1.5, 1);
  assert.equal($$('.station')[1].style.getPropertyValue('--turn'), '1.5rad');
  assert.equal($$('.station')[0].style.getPropertyValue('--turn'), '0rad');
});

test('turnTo() turns the hand and keeps it through a redraw; it fires nothing', () => {
  make('controls="dial"');
  deck.turnTo(-2);
  assert.equal($('.station').style.getPropertyValue('--turn'), '-2rad');
  deck.setAttribute('buttons', '["A"]');
  assert.equal($('.station').style.getPropertyValue('--turn'), '-2rad');
  assert.deepEqual(take(), []);
  assert.deepEqual(turns, []);
});

test('release() lets go of a held dial', () => {
  make('controls="dial"');
  pointer(deck, 'pointerdown', ...on(0));
  deck.release();
  assert.deepEqual(take(), ['dial down', 'dial up']);
  pointer(deck, 'pointermove', ...on(40));
  assert.deepEqual(turns, [], 'a released dial turns no more');
});

test('a dial that is not shown takes no press', () => {
  pointer(deck, 'pointerdown', 40, 40); // controls="stick": the dial has no box
  pointer(deck, 'pointermove', 60, 40);
  assert.deepEqual(turns, []);
  assert.ok(!take().includes('dial down'));
});
