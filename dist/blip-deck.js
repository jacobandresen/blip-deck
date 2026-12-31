/* blip-deck (MIT): github.com/jacobandresen/blip-deck */
(()=>{var S=`/* <blip-deck>'s look, inside its shadow root. Everything is drawn with CSS and one inline SVG: no images or fonts.
   Theme it from outside with these custom properties, or with ::part(panel | station | stick | dpad | dial | buttons | button):
     --blip-deck-tilt      how far the panel leans back (24deg; 0 in landscape)
     --blip-deck-cap       a button's size (sized from the station's width by default)
     --blip-deck-panel     the panel's background
     --blip-deck-ball      the joystick's ball
     --blip-deck-button1, --blip-deck-button2, --blip-deck-p2-button2   button colours
     --blip-deck-accent    a trim along the panel's top edge, in the page's colour (none by default) */
:host {
  --tilt: var(--blip-deck-tilt, 24deg);
  --red: var(--blip-deck-button1, #d9302a);
  display: block;
  position: relative;
  container-type: inline-size;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: none;
}
:host([layout="landscape"]) { --tilt: 0deg; }

/* ---- The panel: black moulded plastic, lit along its top edge, leaning back ---- */
.panel {
  display: flex;
  min-height: 100%;
  box-sizing: border-box;
  border-radius: 14px 14px 0 0;
  background: var(--blip-deck-panel,
    linear-gradient(180deg, #ffffff30 0 1px, #0008 2px 5px, transparent 14px),
    radial-gradient(120% 90% at 50% 0%, #ffffff12, transparent 60%),
    linear-gradient(180deg, #2c2a31, #151418));
  box-shadow: inset 0 -12px 20px #0007, 0 -10px 24px -10px #000a;
  transform: perspective(160cqi) rotateX(var(--tilt));
  transform-origin: 50% 100%;
  transform-style: preserve-3d;
  position: relative; /* children put inside the deck are placed on the panel */
}
/* The trim: a strip of the page's colour along the top edge, as a cabinet's moulding. */
.panel::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 4px;
  border-radius: 14px 14px 0 0;
  background: linear-gradient(90deg, transparent, var(--blip-deck-accent, transparent) 12% 88%, transparent);
  opacity: 0.85;
  pointer-events: none;
}
/* A station is a container, so its row (and everything sized off --cap) measures the station, not the deck. */
.station {
  flex: 1 1 0;
  min-width: 0;
  container: station / inline-size;
  transform-style: preserve-3d;
}
.row {
  --cap: var(--blip-deck-cap, clamp(36px, 15cqi, 60px));
  --stick-w: calc(var(--cap) * 1.75);
  --edge: 10px; /* room at the panel's edge */
  --mid: 10px;  /* room toward the other player: wider with two, so each player's controls read as their own */
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  gap: calc(var(--cap) * 0.4);
  padding: calc(var(--cap) * 0.45) var(--mid) calc(var(--cap) * 0.3) var(--edge);
  transform-style: preserve-3d;
}
:host([seats="2"]) .row { --mid: 18px; }
.station[data-who="1"] .row { padding-left: var(--mid); padding-right: var(--edge); }
.station + .station { box-shadow: inset 2px 0 0 -1px #0009, inset 3px 0 0 -1px #ffffff0c; }

/* ---- Joystick: a washer flat on the panel, a chrome shaft and a red ball standing up out of it ---- */
.stick, .dpad, .dial { position: relative; flex: none; width: var(--stick-w); aspect-ratio: 1; }
/* the stick's box holds the ball standing above the washer, so nothing overlaps it */
.stick { aspect-ratio: auto; height: calc(var(--cap) * 2.4); }
/* the dial stands in the stick's column, so a deck is as deep with either (a page sizes its screen by the deck) */
.dial { margin-block: calc((var(--cap) * 2.4 - var(--stick-w)) / 2); }
:host(:is([controls="pad"], [controls="dial"])) .stick, :host(:not([controls="pad"])) .dpad, :host(:not([controls="dial"])) .dial { display: none; }
.stick { transform-style: preserve-3d; cursor: grab; }
.washer {
  position: absolute;
  left: calc(50% - var(--cap) * 0.6);
  bottom: calc(var(--cap) * 0.12);
  width: calc(var(--cap) * 1.2);
  aspect-ratio: 1;
  border-radius: 50%;
  background:
    radial-gradient(circle, #000 0 20%, transparent 23%),
    conic-gradient(from 22.5deg, #8d8372 0 2deg, #26231f 3deg 43deg, #8d8372 44deg 46deg, #26231f 47deg 88deg,
      #8d8372 89deg 91deg, #26231f 92deg 133deg, #8d8372 134deg 136deg, #26231f 137deg 178deg, #8d8372 179deg 181deg,
      #26231f 182deg 223deg, #8d8372 224deg 226deg, #26231f 227deg 268deg, #8d8372 269deg 271deg, #26231f 272deg 313deg,
      #8d8372 314deg 316deg, #26231f 317deg 358deg, #8d8372 359deg);
  box-shadow: 0 0 0 calc(var(--cap) * 0.08) #111, 0 0 0 calc(var(--cap) * 0.1) #ffffff1c, 0 6px 10px #000c,
    inset 0 2px 6px #000;
}
/* the washer catches the light on the side the stick leans from */
.washer::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(circle at calc(50% - var(--dx, 0) * 28%) calc(40% - var(--dy, 0) * 28%), #fff3dc30, transparent 55%);
  transition: background 55ms;
}
.lever {
  position: absolute;
  left: 50%;
  bottom: calc(var(--cap) * 0.72);
  transform-style: preserve-3d;
  transform: rotateX(calc(-1 * var(--tilt) - 4deg - var(--dy, 0) * 14deg)) rotate(calc(var(--dx, 0) * 18deg));
  transition: transform 55ms ease-out;
}
.shaft {
  position: absolute;
  left: calc(var(--cap) * -0.09);
  bottom: 0;
  width: calc(var(--cap) * 0.18);
  height: calc(var(--cap) * 0.7);
  border-radius: 40% 40% 12% 12% / 18% 18% 6% 6%;
  background: linear-gradient(90deg, #161719, #65696b 12%, #e5e5df 29%, #fffef2 39%, #9da1a0 52%, #393c3e 73%, #171719 88%, #888a86);
}
.ball {
  position: absolute;
  left: calc(var(--cap) * -0.58);
  bottom: calc(var(--cap) * 0.5);
  width: calc(var(--cap) * 1.16);
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--blip-deck-ball,
    radial-gradient(circle at 34% 24%, #fff 0 4%, #ffffffa0 9%, transparent 24%),
    radial-gradient(circle at 46% 40%, #ff6a52, #e0281b 45%, #a0120a 75%, #5e0703));
  box-shadow: 0 8px 14px #0009, inset -4px -6px 10px #30000080;
}

/* ---- D-pad: a moulded black cross in a round recess; a pressed arm glows ---- */
.dpad::before { content: ''; position: absolute; inset: -4%; border-radius: 50%;
  background: radial-gradient(circle at 42% 32%, #34302b, #171513 63%, #080808); box-shadow: inset 0 3px 7px #000d, 0 1px 0 #ffffff20; }
.dpad svg { position: absolute; inset: 6%; overflow: visible; filter: drop-shadow(0 2px 2px #000c); }
.dpad path { fill: url(#plastic); stroke: #ffe7c938; stroke-width: 0.9; }
.dpad stop { stop-color: #55545c; transition: stop-color 60ms; }
.dpad stop + stop { stop-color: #2a292e; }
.dpad stop + stop + stop { stop-color: #18171b; }
.dpad:has([aria-pressed="true"]) stop { stop-color: #8a5a3a; }
.dpad:has([aria-pressed="true"]) stop + stop { stop-color: #5c3a2c; }
.dpad:has([aria-pressed="true"]) stop + stop + stop { stop-color: #3c2620; }
.dpad circle { fill: #0005; stroke: #ffffff12; stroke-width: 0.8; }
.arm { position: absolute; opacity: 0; transition: opacity 50ms; border-radius: 6px;
  background: linear-gradient(var(--to), #f08a3a, #e4342b 45%, transparent); }
.arm.up    { --to: 180deg; inset: 8% 37% 50% 37%; }
.arm.down  { --to: 0deg;   inset: 50% 37% 8% 37%; }
.arm.left  { --to: 90deg;  inset: 37% 50% 37% 8%; }
.arm.right { --to: 270deg; inset: 37% 8% 37% 50%; }
.arm[aria-pressed="true"] { opacity: 0.95; }

/* ---- Dial: a spinner knob sunk in the panel, a chrome cap and a knurled top that turns (--turn, set by turnTo) ---- */
.dial { border-radius: 50%; cursor: grab; transform-style: preserve-3d;
  background: radial-gradient(circle at 50% 40%, #313136, #17171a 55%, #08080a);
  box-shadow: 0 2px 5px #0009, inset 0 2px 5px #000c, inset 0 -1px 0 #ffffff10; }
/* the ring round it grabs it too (RING in deck.js): a faint groove in the panel says so */
.dial::before { content: ''; position: absolute; inset: -16%; border-radius: 50%; pointer-events: none;
  box-shadow: inset 0 0 0 1px #ffffff0d, 0 0 0 1px #0006; }
.knob { position: absolute; inset: 7%; border-radius: 50%; transform: translateZ(5px);
  background: conic-gradient(from -50deg, #e4e6e9, #8a8d92 24%, #45474b 50%, #8a8d92 76%, #e4e6e9);
  box-shadow: inset 0 1px #fff9, 0 2px 0 #73757a, 0 4px 0 #292b2e, 0 6px 0 #101113, 2px 9px 6px #000c; }
.hand { position: absolute; inset: 4%; border-radius: 50%; transform: rotate(var(--turn, 0rad));
  background: radial-gradient(ellipse at 33% 22%, #ffffff29, transparent 48%),
    radial-gradient(circle, transparent 61%, #08090a 63% 65%, transparent 67%),
    repeating-conic-gradient(from 0deg, #48494d 0 3deg, #1a1b1e 5deg 9deg, #35363a 10deg);
  box-shadow: inset 0 0 0 1px #ffffff14, inset 0 3px 5px #ffffff1f; }
/* the pointer groove: where the hand points */
.hand::after { content: ''; position: absolute; left: calc(50% - 2px); top: 8%; width: 4px; height: 26%; border-radius: 2px;
  background: linear-gradient(#ff6a52, #a0120a); box-shadow: 0 0 4px #ff6a5280; }
.dial[aria-pressed="true"] .knob { filter: brightness(1.12); }

/* ---- Buttons: a dome of coloured plastic in a machined bezel, the legend printed above ---- */
.caps {
  display: flex;
  gap: calc(var(--cap) * 0.3);
  padding: calc(var(--cap) * 0.16);
  margin-top: 12px;
  border-radius: calc(var(--cap) * 0.6);
  background: #0000002a;
  box-shadow: inset 0 2px 4px #0008, 0 1px 0 #ffffff12;
}
.cap {
  --c: var(--red);
  position: relative;
  width: var(--cap);
  aspect-ratio: 1;
  border-radius: 50%;
  cursor: pointer;
  background: radial-gradient(circle, #0b0909 0 59%, transparent 61%),
    conic-gradient(from -48deg, #e4c69c, #765a3f 11%, #30251f 24%, #171719 43%, #342920 59%, #947451 76%, #dbc09a 91%, #e4c69c);
  box-shadow: 0 3px 0 #352b24, 0 5px 0 #100e10, 2px 8px 8px #000b, inset 0 1px #fff6e194;
  transition: transform 50ms, box-shadow 50ms;
}
.cap + .cap { --c: var(--blip-deck-button2, #2f76d0); }
.station[data-who="1"] .cap + .cap { --c: var(--blip-deck-p2-button2, #139a7a); }
.cap::before {
  content: '';
  position: absolute;
  inset: 12%;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 24%, #ffffffd0 0 6%, #ffffff30 16%, transparent 34%),
    radial-gradient(circle at 50% 46%, color-mix(in srgb, var(--c), #fff 30%), var(--c) 46%,
      color-mix(in srgb, var(--c), #000 45%) 80%, color-mix(in srgb, var(--c), #000 70%));
  box-shadow: inset 0 -6px 9px #1008, 0 2px 4px #000a;
  transition: transform 50ms, filter 50ms, box-shadow 50ms;
}
/* a pressed cap's light spills onto the panel round it (a shadow: it widens nothing, so no page scrolls for it) */
.cap[aria-pressed="true"] { transform: translateY(2px); box-shadow: 0 1px 0 #100e10, 0 2px 4px #000c, inset 0 2px 6px #000d,
  0 0 calc(var(--cap) * 0.6) calc(var(--cap) * 0.12) color-mix(in srgb, var(--c), transparent 55%); }
.cap[aria-pressed="true"]::before { transform: scale(0.91); filter: brightness(1.15);
  box-shadow: inset 0 4px 8px #000a, 0 0 calc(var(--cap) * 0.4) color-mix(in srgb, var(--c), transparent 40%); }
.legend {
  position: absolute;
  bottom: calc(100% + var(--cap) * 0.16 + 4px);
  left: 50%;
  transform: translateX(-50%);
  color: #f1e3c0;
  font: 700 10px/1 ui-monospace, Menlo, Consolas, monospace;
  letter-spacing: 0.1em;
  white-space: nowrap;
  text-shadow: 0 1px 0 #000;
  pointer-events: none;
}

/* ---- One player (the default): stick and buttons a cabinet's reach apart in the middle of the panel at any width,
   larger on wide panels; the second button a little higher, as on a cabinet ---- */
:host(:not([seats="2"])) .row {
  /* the rate a station on half the panel had (15cqi of it), so a page's deck keeps its height; more room above 850px */
  --cap: var(--blip-deck-cap, clamp(40px, 7.5cqi, 64px));
  justify-content: center;
  gap: clamp(calc(var(--cap) * 0.6), 8cqi, calc(var(--cap) * 2));
}
:host(:not([seats="2"])) .caps { align-items: flex-end; gap: calc(var(--cap) * 0.45); }
/* legends printed on small plates, where a station has the room (stacked legends keep their measured width) */
@container station (min-width: 251px) {
  .legend { padding: 2px 4px; border-radius: 3px; background: #0007; box-shadow: 0 1px 0 #ffffff14; }
}
:host(:not([seats="2"])) .cap + .cap { margin-bottom: calc(var(--cap) * 0.22); }

/* ---- Narrow stations (two players on a phone): the buttons stack, their legends beside them, cut short if
   a word does not fit (screen readers still hear all of it) ---- */
@container station (max-width: 250px) {
  .row { gap: 0; justify-content: space-between; }
  .caps { flex-direction: column-reverse; margin-top: 0; }
  .legend {
    bottom: 50%; left: auto; right: calc(100% + var(--cap) * 0.16 + 6px); transform: translateY(50%);
    /* the room between the stick and the button: the row less its padding, the stick, the button and its plate
       (1.32 caps), the legend's own 6px off the plate and 6px clear of the stick */
    max-width: calc(100cqi - var(--edge) - var(--mid) - var(--stick-w) - var(--cap) * 1.32 - 12px);
    overflow: hidden; text-overflow: ellipsis;
  }
}
@container station (max-width: 180px) {
  .row { --stick-w: calc(var(--cap) * 1.4); --edge: 6px; }
  .legend { font-size: 8px; letter-spacing: 0.04em; right: calc(100% + var(--cap) * 0.16 + 3px);
    max-width: calc(100cqi - var(--edge) - var(--mid) - var(--stick-w) - var(--cap) * 1.32 - 9px); }
}

/* ---- Landscape: no panel; each station stands in its gutter beside the picture, buttons over the stick ---- */
:host([layout="landscape"]) { container-type: normal; pointer-events: none; }
:host([layout="landscape"]) .panel::before { content: none; }
:host([layout="landscape"]) .panel { background: none; box-shadow: none; transform: none; justify-content: space-between; align-items: flex-end; }
:host([layout="landscape"]) .station { flex: none; container-type: normal; box-shadow: none; }
:host([layout="landscape"]) .row {
  --cap: var(--blip-deck-cap, 50px);
  flex-direction: column-reverse;
  align-items: flex-start;
  padding: 10px max(10px, env(safe-area-inset-left)) max(10px, env(safe-area-inset-bottom));
}
:host([layout="landscape"]) .station[data-who="1"] .row { align-items: flex-end; padding-right: max(10px, env(safe-area-inset-right)); }
:host([layout="landscape"]:not([seats="2"])) .station { flex: 1; }
:host([layout="landscape"]:not([seats="2"])) .row { flex-direction: row; justify-content: space-between; align-items: flex-end; }
:host([layout="landscape"]) :is(.stick, .dpad, .dial, .cap) { pointer-events: auto; }
:host([layout="landscape"]) .caps { background: none; box-shadow: none; padding: 0; margin: 14px 0 0; }
/* what the reach attribute adds round each control, where only the controls take touches */
:host([layout="landscape"]) :is(.stick, .dpad, .dial, .cap)::after { content: ''; position: absolute; inset: calc(-1 * var(--reach, 0px)); }
`;var R=[["up"],["up","right"],["right"],["down","right"],["down"],["down","left"],["left"],["up","left"]],v={engage:16,release:9,hyst:8,maxR:46,straight:45};function w(p,t,e={},o=0){let a={...v};for(let d in v)Number.isFinite(e[d])&&(a[d]=e[d]);a.engage=Math.max(a.engage,Math.min(o/2,20)),a.release=Math.min(a.release,a.engage-1);let n={x:p,y:t},s=-1,i=d=>(d%2?90-a.straight:a.straight)/2,r=(d,c)=>Math.abs((d-c*45+540)%360-180);return function(c,h){let f=c-n.x,u=h-n.y,m=Math.hypot(f,u);if(m>a.maxR&&(n.x=c-f*a.maxR/m,n.y=h-u*a.maxR/m,f=c-n.x,u=h-n.y),Math.hypot(f,u)<(s<0?a.engage:a.release))s=-1;else{let g=(Math.atan2(f,-u)*180/Math.PI+360)%360;if(s<0||r(g,s)>i(s)+a.hyst){let x=Math.round(g/90)*2%8;s=r(g,x)<=i(x)?x:Math.floor(g/90)*2+1}}return s<0?[]:R[s]}}function k(p,t,e=.32){return[t<-e&&"up",t>e&&"down",p<-e&&"left",p>e&&"right"].filter(Boolean)}var L=["up","right","down","left"],M={player:"Player {n}",stick:"Joystick",pad:"D-pad",dial:"Dial",button:"Button {n}",up:"Up",down:"Down",left:"Left",right:"Right"},T=12,C=.35,A=.15,$=20,I="M38 2H62Q68 2 68 8V29Q68 32 71 32H92Q98 32 98 38V62Q98 68 92 68H71Q68 68 68 71V92Q68 98 62 98H38Q32 98 32 92V71Q32 68 29 68H8Q2 68 2 62V38Q2 32 8 32H29Q32 32 32 29V8Q32 2 38 2Z",l=p=>String(p).replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),y=p=>p?"p2":"",b=class extends HTMLElement{static observedAttributes=["buttons","seats","reach"];#n=M;#t=new Map;#e=new Map;#s=new Set;#c=[0,0];tuning={};constructor(){super(),this.attachShadow({mode:"open"}),this.addEventListener("touchstart",this.#p,{passive:!1});for(let t of["touchmove","touchend","touchcancel"])this.addEventListener(t,this.#p);this.addEventListener("pointerdown",this.#h);for(let t of["pointermove","pointerup","pointercancel","lostpointercapture"])this.addEventListener(t,this.#h);this.addEventListener("contextmenu",t=>t.preventDefault())}connectedCallback(){document.addEventListener("visibilitychange",this.#l),this.#i()}disconnectedCallback(){document.removeEventListener("visibilitychange",this.#l),this.release()}attributeChangedCallback(t,e,o){this.isConnected&&e!==o&&this.#i()}get labels(){return this.#n}set labels(t){this.#n={...M,...t},this.isConnected&&this.#i()}press(t,e){e?this.#s.add(t):this.#s.delete(t),this.#a()}turnTo(t,e=0){this.#c[e]=t,this.#a()}release(){this.#t.clear(),this.#o(!0),this.#s.clear(),this.#a()}get#d(){return Number(this.getAttribute("reach"))||T}#g(){try{let t=JSON.parse(this.getAttribute("buttons"));if(Array.isArray(t)&&t.length)return t.slice(0,2).map(String)}catch{}return[""]}#i(){this.release();let t=this.#n,e=(s,i)=>l(s.replace("{n}",i+1)),o=this.#g(),a=this.getAttribute("seats")==="2"?2:1,n=s=>{let i=y(s),r=L.map(c=>`<span class="arm ${c}" data-name="${i}${c}" role="button" aria-label="${l(t[c])}"></span>`).join(""),d=o.map((c,h)=>`<span class="cap" part="button" data-name="${i}button${h+1}" role="button"
        aria-label="${c?l(c):e(t.button,h)}">${c?`<span class="legend" aria-hidden="true">${l(c)}</span>`:""}</span>`).join("");return`<div class="station" part="station" data-who="${s}" role="group" aria-label="${e(t.player,s)}"><div class="row">
        <div class="stick" part="stick" data-kind="stick" role="group" aria-label="${l(t.stick)}">
          <span class="washer"></span><span class="lever"><span class="shaft"></span><span class="ball"></span></span>
        </div>
        <div class="dpad" part="dpad" data-kind="dpad" role="group" aria-label="${l(t.pad)}">
          <svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="plastic" x2="0" y2="1"><stop offset="0"/><stop offset=".55"/><stop offset="1"/></linearGradient></defs><path d="${I}"/><circle cx="50" cy="50" r="7"/></svg>${r}
        </div>
        <div class="dial" part="dial" data-kind="dial" data-name="${i}dial" role="button" aria-label="${l(t.dial)}">
          <span class="knob"><span class="hand"></span></span>
        </div>
        <div class="caps" part="buttons">${d}</div>
      </div></div>`};this.shadowRoot.innerHTML=`<style>${S}</style><div class="panel" part="panel" style="--reach:${this.hasAttribute("reach")?this.#d:0}px">${n(0)}${a===2?n(1):""}<slot></slot></div>`,this.#a()}#p=t=>{if(t.type==="touchstart"){t.preventDefault();for(let o of t.changedTouches)this.#f(o.identifier,o.clientX,o.clientY,Math.max(o.radiusX||0,o.radiusY||0))}let e=new Set;for(let o of t.touches)e.add(o.identifier),this.#r(o.identifier,o.clientX,o.clientY);for(let o of this.#t.keys())typeof o=="number"&&!e.has(o)&&this.#t.delete(o);this.#o()};#l=()=>{document.hidden&&this.release()};#h=t=>{if(t.pointerType==="touch")return;let e="p"+t.pointerId;if(t.type==="pointerdown"){t.preventDefault();try{this.setPointerCapture(t.pointerId)}catch{}this.#f(e,t.clientX,t.clientY)}else t.type==="pointermove"?this.#r(e,t.clientX,t.clientY):this.#t.delete(e);this.#o()};#f(t,e,o,a=0){let n=this.#u(e,o,".stick, .dpad, .dial, .cap");if(!n)return;let s=n.dataset.kind||"cap",i=Number(n.closest(".station").dataset.who);this.#t.set(t,{kind:s,who:i,el:n,gate:s==="stick"&&w(e,o,this.tuning,a),names:[],angle:null}),this.#r(t,e,o)}#r(t,e,o){let a=this.#t.get(t);if(!a)return;let n=y(a.who);if(a.kind==="stick")a.names=a.gate(e,o).map(s=>n+s);else if(a.kind==="dial")this.#b(a,e,o);else if(a.kind==="dpad"){let s=a.el.getBoundingClientRect();a.names=k((e-s.left)/(s.width/2)-1,(o-s.top)/(s.height/2)-1).map(i=>n+i)}else{let s=this.#u(e,o,`.station[data-who="${a.who}"] .cap`);a.names=s?[s.dataset.name]:[]}}#b(t,e,o){t.names=[t.el.dataset.name];let a=t.el.getBoundingClientRect(),n=e-(a.left+a.width/2),s=o-(a.top+a.height/2);if(Math.hypot(n,s)<a.width*A){t.angle=null;return}let i=Math.atan2(s,n),r=t.angle;if(t.angle=i,r===null||i===r)return;let d=(i-r+3*Math.PI)%(2*Math.PI)-Math.PI;this.dispatchEvent(new CustomEvent("blip-turn",{detail:{name:t.names[0],turn:d},bubbles:!0,composed:!0}))}#u(t,e,o){let a=null,n=1/0,s=this.#d;for(let i of this.shadowRoot.querySelectorAll(o)){let r=i.getBoundingClientRect();if(!r.width)continue;let d=i.classList.contains("dial"),c=d?Math.max(0,Math.hypot(t-(r.left+r.width/2),e-(r.top+r.height/2))-r.width/2):Math.hypot(Math.max(r.left-t,0,t-r.right),Math.max(r.top-e,0,e-r.bottom));c<n&&c<=(d?Math.max(r.width*C,s):s)&&(a=i,n=c)}return a}#o(t=!1){let e=new Set([...this.#t.values()].flatMap(n=>n.names)),o=performance.now(),a=[];for(let[n,s]of this.#e)e.has(n)||(!t&&o-s<$?setTimeout(()=>this.#o(),$-(o-s)):(this.#e.delete(n),a.push([n,!1])));for(let n of e)this.#e.has(n)||(this.#e.set(n,o),a.push([n,!0]));if(a.length){this.#a();for(let[n,s]of a)this.dispatchEvent(new CustomEvent("blip-input",{detail:{name:n,down:s},bubbles:!0,composed:!0}))}}#a(){let t=e=>this.#e.has(e)||this.#s.has(e);for(let e of this.shadowRoot.querySelectorAll("[data-name]"))e.setAttribute("aria-pressed",t(e.dataset.name));for(let e of this.shadowRoot.querySelectorAll(".station")){let o=y(Number(e.dataset.who)),a=i=>t(o+i)?1:0,n=a("right")-a("left"),s=a("down")-a("up");n&&s&&(n*=Math.SQRT1_2,s*=Math.SQRT1_2),e.style.setProperty("--dx",n),e.style.setProperty("--dy",s),e.style.setProperty("--turn",`${this.#c[Number(e.dataset.who)]}rad`)}}};customElements.get("blip-deck")||customElements.define("blip-deck",b);})();
