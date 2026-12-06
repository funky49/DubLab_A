# DubLab — Project Plan

Offline-capable **Jamaican dub siren teaching PWA** for electronics students. Front-end controls map to a real **555 + PE2399/PT2399** topology (not FV-1 / DS01e internals). Live: [funky49.github.io/DubLab_A](https://funky49.github.io/DubLab_A/) · Repo: [funky49/DubLab_A](https://github.com/funky49/DubLab_A)

---

## Product summary

| | |
| --- | --- |
| **Audience** | Electronics students |
| **Feel** | Dub siren (oscillator + modulated pitch + analog-style echo), not a generic synth demo |
| **UX inspiration** | [BeniDub DS01E](https://benidub.com/products/ds01e-dub-siren/) — modes, pitch, rate, trigger, echo controls |
| **Circuit fidelity** | Classic chips: dual NE555/TLC555 + PT2399/PE2399 family |
| **Curriculum spine** | [sound-system.fr DIY dub siren](https://www.sound-system.fr/en/how-to-make-a-diy-dub-siren-step-by-step-tutorial/) (NJD-style dual 555 + optional PT2399) |
| **Schematic refs** | [Instructables 555 v1](https://www.instructables.com/Dub-Siren-555-Timer/), [Instructables V3](https://www.instructables.com/Dub-Siren-V3-555-Project) |
| **Power rail** | **+5 V** (USB 5 V / 3×AA / regulated 5 V) — not 9 V |
| **Suite** | DubLab · SoundSeer · BassLab · VocodeLab (same creator, sound-related) |

---

## Brainstormed ideas (from discussion)

Captured in Project preferences / context; not all are shipped.

- Teach a **real breadboardable** 555 + PT2399 circuit, while borrowing DS01e UX language.
- Prefer sound-system.fr for student-facing build narrative and default values; use Instructables V3 where it improves teachability; keep v1 as historical baseline.
- **Progressive unlock**: start bare 555 square; earn LFO, then op-amp / wave shaping, then LPF/HPF; PT2399 as a later upgrade.
- **Build mode** (place unlocked parts) + **Play mode** (perform only what you built).
- Unlock via **quiz and/or Build check**.
- Live **signal-flow** animation + **breadboard** layout / BOM / wiring for school curriculum.
- Views: Circuit / Knobs / Both / Schematic (Reason-Tab style).
- Sticky top visualizer aligned with BassLab / SoundSeer (WAVE / BARS / SPEC).
- Passable **LED + series resistor** as a Level 0 teaching part (burn without R).
- Related-suite idea: **SoundSeer listening / spectrogram** complementary to viewing DubLab output (future, not in this app).
- Related repos noted in discussion: BassLab `funky49/basslab1.6ff`, SoundSeer `funky49/SS_RF1`.

---

## Core requirements

1. **Working sound + GUI** — pitch, rate, depth, modes, trigger, volume mapped to 555 / pin-5 / output concepts.
2. **Offline PWA** — installable, no account/store for v1; modern Google Pixel first.
3. **Live signal-flow** — show chip path as controls change.
4. **Breadboard curriculum** — layout, BOM, wiring steps aligned with the simulated circuit.
5. **Progressive Build → Play loop** — unlocks + placed board persist in `localStorage`.
6. **Curriculum clarity over boutique clone accuracy** — teaching character, not bit-exact chip noise.

### Control → chip mapping (teaching model)

| Control | Maps to |
| --- | --- |
| Pitch | Audio NE555 timing pot (`R2`) |
| Rate / Depth / Mode | LFO NE555 → Audio pin 5 (CV) |
| Trigger / Latch / Hold | Output gate & LFO pause |
| Wave (SQR / TRI / SAW) | Op-amp integrator shaper (Level 2) |
| HPF / LPF | Passive RC filters (Level 3) |
| Echo Time / Feedback / Wet / Tone / Cut | PT2399 path (Level 4 stub when placed) |
| Volume | Output attenuator |

Teaching breadboard values (sound-system.fr): audio `R1 4.7k`, `R2 10k`, `C1 100n` → ~583 Hz–3.06 kHz; LFO `100 µF` → ~0.58–3.06 Hz. App knobs span a wider band; schematic shows both.

---

## Target platforms

| Priority | Platform |
| --- | --- |
| **1** | Android web / PWA (modern Pixel, portrait ~412×915) |
| **OK** | Desktop Chrome for development / GitHub Pages |
| **Out of v1 scope** | iOS polish, native stores, accounts |

Offline-only is acceptable. Delivery order: **sound + GUI → signal flow → breadboard curriculum → progressive unlock**.

---

## Shipped vs unfinished

### Shipped (v1–v7 in `main`, app version `0.7.0`)

| Milestone | Status |
| --- | --- |
| Sound + GUI (dual-555 model, modes, trigger) | Done |
| Signal-flow view | Done |
| Breadboard curriculum (Build tab + offline markdown) | Done |
| Progressive unlock (Build / quiz; L0–L3) | Done |
| LED + series resistor (burnt without R; +5 V math) | Done |
| Views: Circuit / Knobs / Both / Schematic | Done |
| Top visualizer WAVE / BARS / SPEC | Done |
| +5 V rail across LED, schematic, quiz, curriculum | Done |
| GitHub Pages deploy (`/DubLab_A/`) | Done |

### Unfinished / future

| Item | Notes |
| --- | --- |
| **PT2399 echo unlock path** | Tier 4 locked stub — engine path exists when placed, but no quiz/build unlock yet |
| **Real-device Pixel verification** | Headless Chromium Pixel viewport only; physical device audio / 60 fps touch unverified |
| **SoundSeer listening / spectrogram** | Complementary suite idea — not DubLab scope |
| **Bit-exact PT2399 / chip noise** | Digital `DelayNode` teaching model by design |
| **iOS polish** | Explicitly out of early scope |

---

## Prioritized next steps

1. **Unlock curriculum for PT2399** — quiz and/or Build check for Tier 4; keep teaching honesty about DelayNode vs chip.
2. **Real Pixel pass** — install PWA, audio unlock gesture, visualizer fps, schematic pinch-zoom / scroll.
3. **Harden offline cache** — ensure hashed Vite assets + curriculum stay reliable after SW updates.
4. **Suite cohesion (optional)** — shared visualizer accent / band palette with BassLab & SoundSeer; explore SoundSeer “listen to DubLab” later as a separate product link, not a DubLab feature dump.

---

## Constraints (do not regress)

- Offline-capable; persist unlocks + board in `localStorage`.
- Teach **555 + PT2399**, not FV-1 / DS01e DSP internals.
- **+5 V** rail language everywhere student-facing.
- Play sound reflects **placed parts only**.
- No accounts required for core loop.
