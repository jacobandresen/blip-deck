# blip-deck

An arcade control deck in one tag: a ball-top joystick or a d-pad and chunky buttons, made for one player (two
stations if you want them). It plays well
with thumbs, a mouse or a pen, and it tells you what was pressed.

```html
<script src="https://cdn.jsdelivr.net/gh/jacobandresen/blip-deck@v3.2.0/dist/blip-deck.js"></script>

<blip-deck buttons='["FIRE","JUMP"]'></blip-deck>

<script>
  document.querySelector('blip-deck').addEventListener('blip-input', (e) => {
    console.log(e.detail.name, e.detail.down); // "up" true, "button1" false, …
  });
</script>
```

That is all of it: no stylesheet, images or fonts to fetch, nothing to wire up. The deck draws itself in its own
shadow root, so page styles cannot break it.

## Attributes

| Attribute  | Values                    | Default    |                                                         |
|------------|---------------------------|------------|---------------------------------------------------------|
| `controls` | `stick`, `pad`, `dial`    | `stick`    | a joystick, a d-pad or a spinner knob                   |
| `buttons`  | JSON list of 1–2 legends  | `[""]`     | `'["FIRE","JUMP"]'`; `""` draws a button with no legend |
| `seats`    | `1`, `2`                  | `1`        | stations on the panel                                   |
| `layout`   | `upright`, `landscape`    | `upright`  | a panel under the screen, or controls in its gutters    |
| `reach`    | pixels                    | `12`       | how far beside a control a finger still takes it        |

In landscape the deck draws no panel: give it the screen (`position: fixed; inset: 0`) and it puts the controls
in the corners, letting every other touch through to the game.

A thumb lands without looking. On a phone give `reach` a large number (`200`): a finger anywhere on the panel takes the
nearest control, and the stick stands under the thumb wherever it came down. Sideways the reach is the room each control
claims round itself.

## Events and methods

- **`blip-input`** fires on every change, with `detail: { name, down }`. Names are `up`, `down`, `left`, `right`,
  `button1`, `button2`, and the same with a `p2` prefix for station two (`p2up`, `p2button1`).
- **`blip-turn`** fires as a dial turns, with `detail: { name, turn }`: `name` is `dial` (`p2dial`), `turn` the radians
  turned since the last event, clockwise positive. Grabbing the dial holds `dial` (a `blip-input`), so a page can tell a
  tap from a turn. A dial is grabbed on a ring round it too, and a finger near its middle turns nothing.
- **`turnTo(radians, who)`** sets a dial's hand (station `who`, 0 or 1): mirror what it steers.
- **`press(name, down)`** lights a control without firing: mirror the keyboard or a gamepad on the deck.
- **`release()`** lets go of everything held, firing the releases (when the game pauses, say).
- **`tuning`** sets the stick's feel: `{ engage: 16, release: 9, hyst: 8, maxR: 46, straight: 45 }` (pixels and degrees).
  `straight` is how many of each 90 degrees up, right, down and left take; the diagonals have the rest. A wide thumb has
  to push a little farther than a fingertip (half its touch's radius, at most 20px): it rolls as it lands.

## One player

With one station the stick and the buttons sit a cabinet's reach apart in the middle of the panel at any width, the
second button a little higher, as on an arcade cabinet; a pressed button lights the panel round it. v3 dropped
`solo` (an idle second station): give each player their own deck.

## Accessibility and languages

Every station, stick, arm and button carries a role and a label, and buttons report `aria-pressed`. Labels are
English until you hand the deck your own: `deck.labels = { player: 'Spieler {n}', stick: 'Steuerknüppel', pad:
'Steuerkreuz', dial: 'Drehknopf', button: 'Knopf {n}', up: 'Hoch', down: 'Runter', left: 'Links', right: 'Rechts' }`. The legends
are yours already: they are what you pass in `buttons`.

## Styling

Set these on the element: `--blip-deck-accent` (a trim along the panel's top edge, in your colour),
`--blip-deck-cap` (button size), `--blip-deck-tilt` (24deg), `--blip-deck-panel`,
`--blip-deck-ball`, `--blip-deck-button1`, `--blip-deck-button2`, `--blip-deck-p2-button2`. For more, style the
parts: `blip-deck::part(panel)`, `::part(station)`, `::part(stick)`, `::part(dpad)`, `::part(buttons)` (a station's
buttons) and `::part(button)`. Anything
you put inside the element lies on the panel, leaning with it: position it yourself (a lamp, a dial).

## Develop

```sh
npm install
npm test               # the gate and the element on happy-dom, at 100% coverage
npm run test:browser   # every combination drawn in Chromium at phone to desktop widths: nothing overlaps
npm run build          # dist/blip-deck.js, the one file a page loads
```

Open `index.html` for every combination at once. A release is a new tag (`v3.0.1`); jsDelivr serves the built
file from it.

## Licence

MIT.
