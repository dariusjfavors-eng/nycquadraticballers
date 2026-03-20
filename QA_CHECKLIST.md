# NYC Quadratic Ballers — QA & Deployment Checklist

## 1. Math Correctness Edge Cases

### Repeated Root (discriminant = 0)
- [ ] Scenario L04-C uses `h = x² − 4x + 5` (discriminant = −4, no real roots).
      Verify: `validationEngine.validateFeature(student, −4, 'discriminant')` passes correctly.
- [ ] For a quadratic like `h = x² − 4x + 4` (discriminant = 0, root x = 2):
      `quadraticModel.computeFeatures` must return `roots: [2]` (length 1, not 2).
      `graphRenderer.drawXIntercepts([2])` must draw a single tangent point, not two markers.
      `animateBallArc` pause logic uses `pausePts` — single root pauses once at x = 2.

### No Real Roots (discriminant < 0)
- [ ] `computeFeatures` returns `hasRealRoots: false`, `roots: []`.
- [ ] `drawXIntercepts([])` is a safe no-op (no SVG elements drawn).
- [ ] `feedbackEngine._triggerAnimation`: `animateBallArc` on a no-roots parabola still
      runs — it will only pause at the vertex (no root pause points). Verify no crash.
- [ ] Scenario prompt that asks for "roots" on a no-real-roots curve must be excluded
      from the question pool, OR the correct answer for discriminant must reflect < 0.
      Audit all scenarios with `discriminant < 0` to confirm `inputs` ask for
      `validateAs: 'discriminant'`, not `validateAs: 'root'`.

### Non-Unit Leading Coefficient (|a| ≠ 1)
- [ ] `a = −2`: vertex formula `−b/(2a)` still gives the correct x.
      Test: `computeFeatures(−2, 12, 0)` → vertex.x = 3, vertex.y = 18. ✓ (L07-C)
- [ ] `a = 2`: `computeFeatures(2, −4, −6)` → vertex.x = 1, vertex.y = −8. ✓ (L08-C)
- [ ] `validateEquivalentForm`: student enters `[−1, 4, 5]`; correct is `[−1, 4, 5]`.
      Tolerance is ±0.01 per coefficient. Verify no floating-point false negatives for
      coefficients expressed as decimals (e.g. student types `0.5` for `1/2`).

### Axis of Symmetry Sign
- [ ] `axis = −b/(2a)`. For `b = 0`, axis = 0. Verify `drawAxisOfSymmetry(0)` renders
      the axis on the y-axis, not off-screen.
- [ ] For negative axis values (e.g. `a=1, b=4, c=−12` → axis = −2):
      verify the SVG x-coordinate maps correctly via `toSVGX(−2)`.

### Vertex Y-Value Precision
- [ ] `vertex.y = c − b²/(4a)`. For `a=−1, b=6, c=7`: vertex.y = 7 − 36/4 = 7 − 9 = −2.
      Wait — recheck: `−(36)/(4×(−1)) = −36/(−4) = 9`. So vertex.y = 7 + 9 = 16.
      The formula in `computeFeatures` is `c − (b*b)/(4*a)`. For a=−1:
      `7 − (36/(4×(−1))) = 7 − (36/(−4)) = 7 + 9 = 16`. ✓
- [ ] Verify `round()` function in `quadraticModel` (rounds to 4 decimal places) does
      not introduce errors for scenarios where the exact answer is an integer.

---

## 2. Accessibility

### Keyboard Navigation
- [ ] Tab order: Header buttons → Submit/Next → Support toggle → Hint reveal →
      Input fields. Verify no focus traps.
- [ ] Enter key in any answer `<input>` triggers Submit (wired in `QBApp.init`).
      Verify it does NOT double-fire if focus is on the Submit button itself.
- [ ] After a correct answer, focus moves automatically to the Next button
      (`dom.nextBtn.focus()` in `uiController.showFeedback`). Verify this works
      in Firefox and Chrome.
- [ ] Settings button (gear icon) opens a `window.confirm` dialog. Verify the
      dialog is keyboard-operable and focus returns to the settings button on dismiss.

### Screen Reader
- [ ] `#qb-live-region` (`aria-live="polite"`) and `#qb-feedback` (`aria-live="assertive"`)
      must not announce simultaneously. Verify `_announce()` in uiController writes
      to the polite region only; `aria-live="assertive"` on `#qb-feedback` fires
      the UI strip independently.
- [ ] After `renderTask()`, the new question text in `#qb-question` must be reachable
      without a full page refresh announcement. Verify the `<p>` is not inside a
      `role="alert"` container.
- [ ] SVG graph: `<title>` and `<desc>` inside `<svg role="img">` are read by
      NVDA/VoiceOver. Verify the text is meaningful ("Parabola graph — opens down,
      vertex at (3, 9)") and updates when `drawParabola` is called.
- [ ] Glossary panel (`#qb-glossary-panel`): if hidden with `hidden` attribute,
      it must also carry `aria-hidden="true"` to prevent AT from announcing it.
      `accessibilityController.setGlossaryVisible(false)` sets both. ✓

### Color Contrast
- [ ] Normal palette: run all text/background pairs through WCAG AA contrast checker
      (minimum 4.5:1 for body text, 3:1 for large text / UI components).
- [ ] High-contrast palette: `.qb-high-contrast` class must override `--color-*`
      custom properties in `styles.css`. Verify the override exists in CSS.
      (Note: `accessibilityController.setHighContrast(true)` adds the class;
      the CSS rule must exist — check `styles.css` for `.qb-high-contrast` selector.)
- [ ] Feedback strip colors: `.qb-feedback--correct` (green) and
      `.qb-feedback--incorrect` (red) must not rely on hue alone — verify
      an icon or text prefix distinguishes them for color-blind users.

### Reduced Motion
- [ ] `.qb-reduced-motion` added to `<html>` by `accessibilityController.setReducedMotion(true)`.
      Verify `styles.css` has `@media (prefers-reduced-motion: reduce)` AND
      `.qb-reduced-motion *` rules that set `animation-duration: 0.01ms` and
      `transition-duration: 0.01ms`.
- [ ] `feedbackEngine._triggerAnimation`: reads `accessibilityController.isReducedMotion()`
      before calling `animateBallArc`/`animateBouncePass`. Returns early if true. ✓
- [ ] `graphRenderer.animateBallArc` in reduced-motion mode: snaps ball to first
      pause point and calls `pauseCallback` immediately, no rAF loop. ✓
- [ ] OS-level reduced motion preference (`prefers-reduced-motion: reduce` matchMedia)
      is respected even if the user has not toggled the in-app setting.
      `accessibilityController.isReducedMotion()` checks both. ✓

### Focus Visibility
- [ ] All interactive elements have a visible `:focus` style (not just
      `outline: none`). Check buttons, inputs, and selects in `styles.css`.

---

## 3. Google Sites / iframe Embed

### iframe Sizing
- [ ] Target embed dimensions: 760 × 620 px minimum (accommodates graph + task card
      side by side). The CSS `qb-workspace` grid must not overflow at this width.
- [ ] Test at 600 px wide (mobile single-column fallback): graph stacks above task card.
      Verify `styles.css` breakpoint at ≤ 640 px switches to `grid-template-columns: 1fr`.
- [ ] `<meta name="viewport" content="width=device-width, initial-scale=1.0">` is
      present in `index.html`. ✓ Prevents Google Sites from scaling the iframe content.

### No CORS Issues
- [ ] All assets are local (no external CDN, no external fonts, no external images).
      Verify `styles.css` uses system font stack, not Google Fonts.
- [ ] Web Audio API: all tones are synthesised in code. No `fetch()` or `XMLHttpRequest`
      for audio files. ✓
- [ ] `localStorage` is available inside Google Sites iframes in most browsers.
      **Known exception:** Safari ITP blocks third-party localStorage. Add a try/catch
      guard around every `localStorage` call (already present in `progressionEngine`
      and `accessibilityController`). Verify the app degrades gracefully to
      in-memory state when storage is blocked — no uncaught exceptions.
- [ ] `window.confirm()` (used by settings reset) is blocked by some iframe embedders
      including Google Sites. Replace with a custom modal before production deploy.
      (Track as known issue.)

### Content Security Policy
- [ ] Google Sites injects a CSP header. Inline `<script>` tags are blocked.
      All JS is in external `.js` files loaded via `<script src="...">`. ✓
- [ ] `eval()` and `new Function()` are not used anywhere. Verify with:
      `grep -r "eval\|new Function" *.js`
- [ ] Web Audio API `AudioContext` does not require any CSP exception. ✓

---

## 4. Chromebook Performance

### Animation Jank
- [ ] `animateBallArc` and `animateBouncePass` use `requestAnimationFrame` — correct.
      Verify no `setTimeout`-based animation loops exist (they cause jank on 60 Hz
      Chromebook displays).
- [ ] SVG elements are moved by updating `cx`/`cy` attributes, not CSS `transform`.
      On low-end ARM Chromebooks, attribute mutation is faster than triggering
      style recalc. ✓
- [ ] Test on a 2018-era Chromebook (Intel Celeron, 4 GB RAM) for the full
      `animateBallArc` with 2000 ms duration. Target: no dropped frames visible
      to the naked eye. If jank occurs, reduce default duration to 1400 ms.
- [ ] CSS `@keyframes qb-ball-pop` and `qb-highlight` are GPU-composited
      (use `transform` and `opacity` only). Verify no `box-shadow` or
      `filter` in keyframes (those force raster repaints).

### Memory Leaks on Level Transitions
- [ ] `graphRenderer.init()` is called once at boot. `drawParabola`, `drawXIntercepts`,
      etc. are called on every new scenario. Verify each draw function clears its
      layer (`<g>`) children before redrawing to prevent DOM node accumulation.
- [ ] `cancelAnimationFrame` is called for the previous animation before starting a
      new one (`_cancelAnim()` at the top of `animateBallArc` and `animateBouncePass`). ✓
- [ ] `AudioContext` is a singleton (`_audioCtx` in `feedbackEngine`). Verify it is
      not recreated on every submit — only on first use. ✓
- [ ] `progressionEngine._s.misconceptionLog` grows unboundedly. Consider adding a
      max-length cap (e.g. 200 entries) to prevent excessive localStorage usage
      over a long session.
- [ ] Run Chrome DevTools Memory → Heap Snapshot before level 1 and after reaching
      level 6 (about 20 scenarios). Heap growth should be < 5 MB.

### First-Paint Performance
- [ ] Verify `DOMContentLoaded` fires before `_boot()` runs in the `file://` context.
      Since scripts are at end of `<body>`, `readyState` will be `'interactive'`
      or `'complete'` — `_boot()` runs synchronously. ✓
- [ ] `graphRenderer.init()` builds the SVG synchronously. On a Chromebook, this
      should complete in < 50 ms. If it becomes slow, defer non-critical layers
      (animation layer, features layer) to after first paint.
- [ ] No blocking `fetch()` or `XHR` calls at startup. All data is local. ✓

---

## 5. Pre-Deploy Smoke Test Sequence

Run this sequence in Chrome (file:// and localhost:8080) before each deploy:

1. Open `index.html`. Verify a Level 1 question loads with graph rendered.
2. Submit a wrong answer. Verify: brick message, miss tone, no animation.
3. Submit the correct answer. Verify: swish message, success tone, ball arc animation,
   feature highlighted, Next button appears.
4. Click Next. Verify: new scenario loads, graph redraws, feedback area clears.
5. Get 3 consecutive correct answers without hints. Verify level advances to 2,
   header badge updates, coach message appears.
6. Click "Show Me One Step" three times. Verify hints reveal one at a time,
   Study Bench opens automatically, hint tone does NOT play (no audio for hints).
7. Open Settings (gear). Confirm reset dialog. Verify level resets to 1.
8. Toggle high contrast via `QBApp.accessibilityController.setHighContrast(true)`
   in the console. Verify the palette changes.
9. Toggle reduced motion via `QBApp.accessibilityController.setReducedMotion(true)`.
   Submit a correct answer. Verify NO ball animation fires.
10. Open in an incognito window. Verify the app starts fresh at Level 1
    (no stale localStorage).
