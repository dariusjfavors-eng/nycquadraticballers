// ============================================================
// NYC QUADRATIC BALLERS — app.js
// Global namespace: window.QBApp
// All modules are plain objects assigned as properties of QBApp.
// No DOM dependencies in this file until uiController is added.
// ============================================================

'use strict';

window.QBApp = window.QBApp || {};


// ============================================================
// MODULE: quadraticModel
//
// Pure math layer. Converts between quadratic forms and computes
// all derived features from a standard-form coefficient vector.
//
// Contract:
//   - All converters return a canonical [a, b, c] array.
//   - computeFeatures([a, b, c]) is the single source of truth
//     for every feature the app displays or validates.
//   - String builders return Unicode-safe display strings,
//     never LaTeX. They use U+2212 (−) and U+00B2 (²).
//   - No DOM contact. No side effects.
// ============================================================

QBApp.quadraticModel = (() => {

  // ── Internal helpers ──────────────────────────────────────────

  /**
   * Eliminates floating-point noise at a given precision.
   * round(1.9999999999999998) → 2
   * Default of 10 places preserves enough precision for all
   * Algebra I values while killing IEEE 754 artifacts.
   */
  function round(val, places = 10) {
    const f = Math.pow(10, places);
    return Math.round(val * f) / f;
  }

  /**
   * Formats a number for human-readable display.
   * Integers remain integers; decimals show ≤ 2 places,
   * trailing zeros stripped.
   *   fmt(3)       → "3"
   *   fmt(-1.5)    → "-1.5"
   *   fmt(0.3333)  → "0.33"
   */
  function fmt(n) {
    const r = round(n, 4);
    if (Number.isInteger(r)) return String(r);
    return parseFloat(r.toFixed(2)).toString();
  }

  /**
   * Formats the leading coefficient a for display.
   * Suppresses "1" (shows nothing), converts -1 to "−",
   * and uses U+2212 for all negative values.
   *   leadingA(1)   → ""
   *   leadingA(-1)  → "−"
   *   leadingA(2)   → "2"
   *   leadingA(-3)  → "−3"
   */
  function leadingA(a) {
    if (a === 1)  return '';
    if (a === -1) return '\u2212';
    if (a < 0)   return `\u2212${fmt(Math.abs(a))}`;
    return fmt(a);
  }

  /**
   * Builds a single linear factor string for one root r.
   * Used by toFactoredString.
   *   factorStr(3)  → "(x − 3)"
   *   factorStr(-2) → "(x + 2)"
   *   factorStr(0)  → "x"        ← no parens needed
   */
  function factorStr(r) {
    if (r === 0) return 'x';
    if (r > 0)   return `(x \u2212 ${fmt(r)})`;
    return `(x + ${fmt(Math.abs(r))})`;
  }


  // ── Form converters → canonical [a, b, c] ────────────────────

  /**
   * fromFactored(a, r1, r2)
   *
   * Expands y = a(x − r1)(x − r2) into standard form.
   *   a(x − r1)(x − r2)
   *   = a[x² − (r1 + r2)x + r1·r2]
   *   → b = −a(r1 + r2)
   *   → c =  a·r1·r2
   *
   * Example: fromFactored(1, -2, 3) → [1, -1, -6]
   *   checks: y = (x+2)(x−3) = x² − x − 6  ✓
   */
  function fromFactored(a, r1, r2) {
    if (a === 0) throw new RangeError('quadraticModel.fromFactored: a cannot be 0');
    return [
      a,
      round(-a * (r1 + r2)),
      round(a * r1 * r2),
    ];
  }

  /**
   * fromVertex(a, h, k)
   *
   * Expands y = a(x − h)² + k into standard form.
   *   a(x − h)² + k
   *   = a[x² − 2hx + h²] + k
   *   → b = −2ah
   *   → c =  ah² + k
   *
   * Example: fromVertex(1, 3, -4) → [1, -6, 5]
   *   checks: (x−3)²−4 = x²−6x+9−4 = x²−6x+5  ✓
   */
  function fromVertex(a, h, k) {
    if (a === 0) throw new RangeError('quadraticModel.fromVertex: a cannot be 0');
    return [
      a,
      round(-2 * a * h),
      round(a * h * h + k),
    ];
  }

  /**
   * fromStandard(a, b, c)
   *
   * Validates and passes through an already-standard coefficient
   * vector. Exists so all entry points share one interface.
   */
  function fromStandard(a, b, c) {
    if (a === 0) throw new RangeError('quadraticModel.fromStandard: a cannot be 0');
    return [a, b, c];
  }


  // ── Feature computation ───────────────────────────────────────

  /**
   * computeFeatures([a, b, c])
   *
   * The single mathematical source of truth for the entire app.
   * Takes a standard-form coefficient vector and returns every
   * feature the app displays, validates, or annotates on the graph.
   *
   * Derived quantities:
   *   discriminant = b² − 4ac
   *   axis         = −b / (2a)          [axis of symmetry x-value]
   *   vertex.x     = axis
   *   vertex.y     = c − b²/(4a)        [= f(axis)]
   *   roots        = (−b ± √disc) / 2a  [sorted ascending]
   *   yIntercept   = c                  [= f(0)]
   *
   * Returns:
   * {
   *   a, b, c,           — coefficients (echoed for convenience)
   *   discriminant,      — Number
   *   hasRealRoots,      — Boolean
   *   isRepeatedRoot,    — Boolean (disc === 0)
   *   roots,             — Number[] sorted ascending; [] if no real roots
   *   yIntercept,        — Number (= c)
   *   vertex,            — { x: Number, y: Number }
   *   axis,              — Number (= vertex.x)
   *   openingDirection,  — 'up' | 'down'
   * }
   */
  function computeFeatures([a, b, c]) {
    const disc = round(b * b - 4 * a * c);

    const hasRealRoots   = disc >= 0;
    const isRepeatedRoot = disc === 0;

    let roots = [];
    if (hasRealRoots) {
      // Math.max guards against −0 and tiny negatives from rounding
      const sq = Math.sqrt(Math.max(disc, 0));
      const r1 = round((-b + sq) / (2 * a));
      const r2 = round((-b - sq) / (2 * a));
      roots = isRepeatedRoot ? [r1] : [r1, r2].sort((x, y) => x - y);
    }

    const axis    = round(-b / (2 * a));
    const vertexY = round(c - (b * b) / (4 * a));

    return {
      a, b, c,
      discriminant:     disc,
      hasRealRoots,
      isRepeatedRoot,
      roots,                             // Number[]. Sorted ascending. [] if disc < 0.
      yIntercept:       c,               // The y-value when x = 0. Always equals c.
      vertex:           { x: axis, y: vertexY },
      axis,                              // x-coordinate of axis of symmetry.
      openingDirection: a > 0 ? 'up' : 'down',
    };
  }


  // ── Human-readable string builders ───────────────────────────
  //
  // All three builders follow the same sign-display rules:
  //   - Leading coefficient: suppress "1", show "−" for -1
  //   - Inner terms: use " + " / " − " between terms
  //   - Zero terms: omitted entirely (except the ax² leading term)
  //   - Negative subexpressions: parens where needed for clarity
  //
  // These strings are display-only. They are not parsed back.

  /**
   * toStandardString([a, b, c])
   * Produces: y = ax² + bx + c
   *
   * Examples:
   *   [1, -1, -6]  → "y = x² − x − 6"
   *   [2, 0, -8]   → "y = 2x² − 8"
   *   [-1, 4, 0]   → "y = −x² + 4x"
   */
  function toStandardString([a, b, c]) {
    const parts = [];

    // ax² — always present
    parts.push(`${leadingA(a)}x\u00B2`);

    // bx — omit when b = 0
    if (b !== 0) {
      const sign = b > 0 ? ' + ' : ' \u2212 ';
      // Suppress coefficient 1: "x" not "1x"
      const coef = Math.abs(b) === 1 ? '' : fmt(Math.abs(b));
      parts.push(`${sign}${coef}x`);
    }

    // c — omit when c = 0 (ax² is never zero, so the string is still valid)
    if (c !== 0) {
      const sign = c > 0 ? ' + ' : ' \u2212 ';
      parts.push(`${sign}${fmt(Math.abs(c))}`);
    }

    return `y = ${parts.join('')}`;
  }

  /**
   * toVertexString([a, b, c])
   * Produces: y = a(x − h)² + k
   *
   * Special cases:
   *   h = 0  → "(x)²" simplifies to "x²"
   *   k = 0  → trailing term omitted
   *
   * Examples:
   *   [1, -1, -6]  → "y = (x − 0.5)² − 6.25"
   *   [1, -6, 5]   → "y = (x − 3)² − 4"
   *   [1, 4, 4]    → "y = (x + 2)²"
   *   [-2, 0, 3]   → "y = −2x² + 3"
   */
  function toVertexString([a, b, c]) {
    const h = round(-b / (2 * a));
    const k = round(c - (b * b) / (4 * a));

    // Build the squared part: (x − h)² or x² when h = 0
    let squaredPart;
    if (h === 0) {
      squaredPart = `x\u00B2`;                              // y = a·x²
    } else if (h > 0) {
      squaredPart = `(x \u2212 ${fmt(h)})\u00B2`;          // y = a(x − h)²
    } else {
      squaredPart = `(x + ${fmt(Math.abs(h))})\u00B2`;     // y = a(x + |h|)²
    }

    // Build the + k trailing part
    let trailing = '';
    if (k > 0) trailing = ` + ${fmt(k)}`;
    if (k < 0) trailing = ` \u2212 ${fmt(Math.abs(k))}`;

    return `y = ${leadingA(a)}${squaredPart}${trailing}`;
  }

  /**
   * toFactoredString([a, b, c])
   * Produces: y = a(x − r1)(x − r2)  or  y = a(x − r)²  for repeated root.
   * Returns null when the discriminant is negative (no real factorization).
   *
   * Examples:
   *   [1, -1, -6]  → "y = (x + 2)(x − 3)"
   *   [2, -10, 12] → "y = 2(x − 2)(x − 3)"
   *   [1, -4, 4]   → "y = (x − 2)²"
   *   [1, 0, 1]    → null  (complex roots only)
   */
  function toFactoredString([a, b, c]) {
    const features = computeFeatures([a, b, c]);
    if (!features.hasRealRoots) return null;

    const aStr = leadingA(a);

    if (features.isRepeatedRoot) {
      const r = features.roots[0];
      return `y = ${aStr}${factorStr(r)}\u00B2`;
    }

    const [r1, r2] = features.roots;
    return `y = ${aStr}${factorStr(r1)}${factorStr(r2)}`;
  }


  // ── Public API ────────────────────────────────────────────────

  return {
    fromFactored,
    fromVertex,
    fromStandard,
    computeFeatures,
    toFactoredString,
    toVertexString,
    toStandardString,
  };

})();


// ============================================================
// MODULE: validationEngine
//
// Answer-checking layer. Determines whether a student answer is
// correct, and when it is not, identifies the most likely
// pedagogical misconception driving the error.
//
// Design rules:
//   - Never uses simple string matching as primary correctness
//     strategy. Numeric answers use epsilon comparison.
//   - Every misconception has instructionally useful copy that
//     names what the student likely did and points to the concept.
//   - No DOM contact. No side effects. No state mutation.
//
// Depends on: nothing (self-contained)
// Consumed by: feedbackEngine, uiController (future modules)
// ============================================================

QBApp.validationEngine = (() => {

  // Numeric tolerance for floating-point comparison.
  // 0.005 permits rounding to 2 decimal places without false negatives.
  const EPSILON = 0.005;


  // ── Internal helpers ──────────────────────────────────────────

  /**
   * Parses raw student input into a float.
   * Handles:
   *   - Both hyphen-minus (-) and Unicode minus (−) as negation
   *   - Comma-as-decimal separator (some international keyboards)
   *   - Leading/trailing whitespace
   *   - Numeric types passed directly
   * Returns null if the value cannot be interpreted as a number.
   */
  function parseNum(raw) {
    if (typeof raw === 'number') return isNaN(raw) ? null : raw;
    if (typeof raw !== 'string') return null;
    const cleaned = raw
      .trim()
      .replace(/\u2212/g, '-')   // Unicode minus → ASCII hyphen-minus
      .replace(/,(?=\d)/g, '.'); // Comma-decimal → period (e.g., "1,5" → "1.5")
    const val = parseFloat(cleaned);
    return isNaN(val) ? null : val;
  }

  /** Returns true if two numbers are within EPSILON of each other. */
  function close(a, b) {
    return Math.abs(a - b) <= EPSILON;
  }


  // ── Misconception feedback copy ───────────────────────────────
  //
  // Each key is a stable identifier used internally.
  // Each value is a student-facing string that:
  //   1. Names what the student most likely did wrong
  //   2. Explains the underlying concept
  //   3. Points toward the correct procedure
  //
  // Do not use these keys for branching logic — they are copy only.

  const MISCONCEPTION_COPY = {

    // ── Factored form errors ──────────────────────────────────

    SIGN_REVERSAL_FACTORED:
      'It looks like you reversed the sign of a root. In factored form, the root is the ' +
      'value that makes each factor equal zero: if the factor is (x \u2212 3), set ' +
      'x \u2212 3 = 0 and solve to get x = 3 \u2014 not \u22123. The minus sign inside ' +
      'the factor is part of the formula, not part of the root.',

    // ── Standard form errors ──────────────────────────────────

    C_AS_X_INTERCEPT:
      'The constant c in y = ax\u00B2 + bx + c is the y-intercept, not an x-intercept. ' +
      'It tells you where the parabola crosses the y-axis (when x = 0). To find the ' +
      'x-intercepts (roots), set y = 0 and solve \u2014 that usually requires factoring ' +
      'or the quadratic formula.',

    // ── Vertex form errors ────────────────────────────────────

    H_SIGN_ERROR:
      'In vertex form y = a(x \u2212 h)\u00B2 + k, the vertex x-coordinate is h \u2014 ' +
      'not \u2212h. The subtraction sign is baked into the formula. So (x \u2212 3)\u00B2 ' +
      'gives vertex x = 3, and (x + 2)\u00B2 \u2014 which is really (x \u2212 (\u22122))\u00B2 ' +
      '\u2014 gives vertex x = \u22122. When you see a plus sign inside the parentheses, ' +
      'the h value is negative.',

    // ── Intercept confusion errors ────────────────────────────

    CONFUSED_X_FOR_Y_INTERCEPT:
      'It looks like you found an x-intercept (where the parabola crosses the x-axis), ' +
      'but the question asked for the y-intercept (where it crosses the y-axis). ' +
      'To find the y-intercept, substitute x = 0 into the equation \u2014 the result ' +
      'is always the constant term c in standard form.',

    CONFUSED_Y_FOR_X_INTERCEPT:
      'The y-intercept is a y-value \u2014 the output of the function when x = 0. ' +
      'You may be thinking of the x-intercepts (roots), which are x-values where y = 0. ' +
      'These are two completely different features of the graph.',

    // ── Vertex vs. y-intercept confusion ─────────────────────

    VERTEX_Y_AS_Y_INTERCEPT:
      'The vertex y-coordinate and the y-intercept are almost always different values. ' +
      'The vertex is the turning point of the parabola. The y-intercept is specifically ' +
      'where x = 0, which in standard form equals c. Substitute x = 0 into your equation ' +
      'to find the y-intercept.',

    Y_INTERCEPT_AS_VERTEX_Y:
      'The y-intercept (at x = 0) is not the same as the vertex y-coordinate. The vertex ' +
      'y-value is found by substituting the axis of symmetry x = \u2212b/(2a) back into ' +
      'the equation. In standard form that gives y = c \u2212 b\u00B2/(4a).',

    // ── Vertex x confusion ────────────────────────────────────

    VERTEX_X_AS_ROOT:
      'The vertex x-coordinate is the axis of symmetry, not a root. It sits at the ' +
      'midpoint between the two roots. Roots are where the parabola crosses the x-axis ' +
      '(where y = 0). The vertex is the turning point \u2014 these are different features.',

    // ── Opening direction and min/max errors ──────────────────

    DOWN_AS_MINIMUM:
      'When the leading coefficient a is negative, the parabola opens downward, so the ' +
      'vertex is a maximum \u2014 the highest point on the graph. A minimum (lowest point) ' +
      'only exists when a > 0 and the parabola opens upward.',

    UP_AS_MAXIMUM:
      'When a is positive, the parabola opens upward, so the vertex is a minimum \u2014 ' +
      'the lowest point on the graph. A maximum (highest point) only exists when a < 0 ' +
      'and the parabola opens downward.',

    OPENS_WRONG_DIRECTION:
      'The opening direction depends entirely on the sign of a. If a > 0, the parabola ' +
      'opens upward (U-shape). If a < 0, it opens downward (∩-shape). Look at the ' +
      'leading coefficient and ask: is it positive or negative?',

    // ── Axis of symmetry errors ───────────────────────────────

    AXIS_IS_Y_VALUE:
      'The axis of symmetry is a vertical line with equation x = \u2212b/(2a). It is an ' +
      'x-value (a horizontal position on the number line), not a y-value. It passes ' +
      'through the vertex and divides the parabola into two mirror-image halves.',

    AXIS_SIGN_ERROR:
      'Check the sign of your axis of symmetry. The formula is x = \u2212b/(2a). ' +
      'Notice the negative sign out front: if b is positive, the axis is at a negative x; ' +
      'if b is negative, the axis is at a positive x.',

  };

  /**
   * Generic fallback feedback when no specific misconception is detected.
   * Gives the student the relevant formula without further diagnosis.
   */
  const GENERIC_FEEDBACK = {
    root:
      'Set y = 0 and solve. Try factoring, completing the square, or the quadratic formula: ' +
      'x = (\u2212b \u00B1 \u221Ab\u00B2\u22124ac) / (2a).',
    yIntercept:
      'Substitute x = 0 into the equation. The result is the y-intercept. ' +
      'In standard form this is always the constant term c.',
    vertex_x:
      'The vertex x-coordinate is x = \u2212b / (2a). Check your values of a and b ' +
      'and watch the sign \u2014 the formula has a negative out front.',
    vertex_y:
      'Once you have the vertex x-coordinate, substitute it back into the original ' +
      'equation to find the vertex y-coordinate.',
    axis:
      'The axis of symmetry is x = \u2212b / (2a) \u2014 the same x-value as the vertex.',
    openingDirection:
      'The opening direction depends on the sign of a: a > 0 \u2192 opens up; a < 0 \u2192 opens down.',
    discriminant:
      'The discriminant is b\u00B2 \u2212 4ac. Substitute your values of a, b, and c carefully.',
  };


  // ── Misconception detector ────────────────────────────────────

  /**
   * detectMisconception(studentAnswer, features, featureType)
   *
   * Runs targeted pedagogical hypotheses against the student's raw
   * answer and the correct feature object. Returns a misconception
   * key from MISCONCEPTION_COPY, or null if no specific pattern
   * is identified.
   *
   * Each hypothesis is a concrete claim about what the student
   * likely computed incorrectly. When multiple hypotheses could
   * apply, the most specific (smallest distance to the actual
   * error) is returned first.
   *
   * @param {string|number} studentAnswer — Raw student input
   * @param {Object}        features      — From quadraticModel.computeFeatures
   * @param {string}        featureType   — 'root' | 'yIntercept' | 'vertex_x' |
   *                                        'vertex_y' | 'axis' | 'openingDirection' |
   *                                        'discriminant'
   * @returns {string|null}
   */
  function detectMisconception(studentAnswer, features, featureType) {
    const val = parseNum(studentAnswer);
    const { roots, yIntercept, vertex, axis, openingDirection, hasRealRoots } = features;

    switch (featureType) {

      case 'root': {
        if (val === null) return null;

        // Hypothesis: sign reversal — student read the factor directly as the root.
        // e.g., factor is (x − 3), student entered −3 instead of 3.
        // Detects when val ≈ −r for some known root r, and val is not itself a root.
        const isSignFlip = hasRealRoots &&
          roots.some(r => close(val, -r) && !close(val, r));
        if (isSignFlip) return 'SIGN_REVERSAL_FACTORED';

        // Hypothesis: student treated c (the constant term) as an x-intercept.
        // Catches answers like "the y-intercept is also a root" misreading.
        const isYIntAsRoot = close(val, yIntercept) &&
          !(hasRealRoots && roots.some(r => close(val, r)));
        if (isYIntAsRoot) return 'C_AS_X_INTERCEPT';

        // Hypothesis: student confused vertex.x (axis of symmetry) with a root.
        const isVertexXAsRoot = close(val, vertex.x) &&
          !(hasRealRoots && roots.some(r => close(val, r)));
        if (isVertexXAsRoot) return 'VERTEX_X_AS_ROOT';

        return null;
      }

      case 'yIntercept': {
        if (val === null) return null;

        // Hypothesis: student gave a root instead of the y-intercept.
        // Both are special input-output pairs, but roots are x-values (outputs = 0),
        // while the y-intercept is a y-value (input = 0).
        const isRootForYInt = hasRealRoots &&
          roots.some(r => close(val, r)) &&
          !close(val, yIntercept);
        if (isRootForYInt) return 'CONFUSED_X_FOR_Y_INTERCEPT';

        // Hypothesis: student gave vertex.y instead of the y-intercept.
        // A common confusion: both are "special y-values" on the graph.
        if (close(val, vertex.y) && !close(val, yIntercept)) {
          return 'VERTEX_Y_AS_Y_INTERCEPT';
        }

        return null;
      }

      case 'vertex_x': {
        if (val === null) return null;

        // Hypothesis: h-sign error in vertex form.
        // Student read vertex x as −h instead of h.
        // Only fires when vertex.x ≠ 0 (otherwise negating it gives the same value).
        if (!close(vertex.x, 0) && close(val, -vertex.x)) {
          return 'H_SIGN_ERROR';
        }

        // Hypothesis: student confused the y-intercept location (x = 0) with the vertex.
        // Fires when student entered 0 and the vertex is not actually at x = 0.
        if (close(val, 0) && !close(vertex.x, 0)) {
          return 'CONFUSED_Y_FOR_X_INTERCEPT';
        }

        return null;
      }

      case 'vertex_y': {
        if (val === null) return null;

        // Hypothesis: student gave the y-intercept instead of vertex y.
        // Both are y-values, but from different x-inputs.
        if (close(val, yIntercept) && !close(val, vertex.y)) {
          return 'Y_INTERCEPT_AS_VERTEX_Y';
        }

        return null;
      }

      case 'axis': {
        if (val === null) return null;

        // Hypothesis: student gave a y-value instead of an x-value for the axis.
        // The axis is x = −b/(2a) — an x-value — but vertex.y is the most
        // tempting incorrect y-value to enter.
        if (close(val, vertex.y) && !close(val, axis)) {
          return 'AXIS_IS_Y_VALUE';
        }

        // Hypothesis: sign error — student forgot the leading negative in −b/(2a).
        if (!close(axis, 0) && close(val, -axis)) {
          return 'AXIS_SIGN_ERROR';
        }

        return null;
      }

      case 'openingDirection': {
        // Normalize the student's text answer to lowercase for comparison.
        const norm = (typeof studentAnswer === 'string')
          ? studentAnswer.trim().toLowerCase()
          : '';

        // Hypothesis: parabola opens down, but student said "up" or "minimum."
        // "minimum" implies up because students learn "minimum → opens up."
        if (openingDirection === 'down' && (norm === 'up' || norm === 'minimum')) {
          return 'DOWN_AS_MINIMUM';
        }

        // Hypothesis: parabola opens up, but student said "down" or "maximum."
        if (openingDirection === 'up' && (norm === 'down' || norm === 'maximum')) {
          return 'UP_AS_MAXIMUM';
        }

        // Generic wrong direction (no embedded min/max confusion).
        if (
          (openingDirection === 'up'   && norm === 'down') ||
          (openingDirection === 'down' && norm === 'up')
        ) {
          return 'OPENS_WRONG_DIRECTION';
        }

        return null;
      }

      // 'discriminant' — no specific misconceptions defined yet; falls through to generic.
      default:
        return null;
    }
  }


  // ── Public API ────────────────────────────────────────────────

  /**
   * validateFeature(studentAnswer, correctValue, featureType, features)
   *
   * Primary validation function. Checks whether a student's answer
   * matches the correct value for a single quadratic feature.
   *
   * Correctness strategy by featureType:
   *   Numeric types  → epsilon comparison (|student − correct| ≤ EPSILON)
   *   openingDirection → case-insensitive string match ('up' | 'down')
   *
   * On failure, runs detectMisconception to generate targeted copy.
   * The features argument is optional — passing null skips misconception
   * detection and returns generic feedback.
   *
   * @param {string|number} studentAnswer  — Raw student input
   * @param {number|string} correctValue   — Ground truth for this feature
   * @param {string}        featureType    — One of the feature type keys
   * @param {Object|null}   features       — quadraticModel.computeFeatures output
   * @returns {{ correct: boolean, misconception: string|null, feedback: string }}
   */
  function validateFeature(studentAnswer, correctValue, featureType, features = null) {
    let correct = false;

    if (featureType === 'openingDirection') {
      const norm = (typeof studentAnswer === 'string')
        ? studentAnswer.trim().toLowerCase()
        : '';
      correct = norm === correctValue.toLowerCase();
    } else {
      const val = parseNum(studentAnswer);
      if (val !== null) correct = close(val, correctValue);
    }

    if (correct) {
      return { correct: true, misconception: null, feedback: 'Correct!' };
    }

    // Not correct — run misconception diagnostics if features are available.
    const misconception = features
      ? detectMisconception(studentAnswer, features, featureType)
      : null;

    const feedback = misconception
      ? MISCONCEPTION_COPY[misconception]
      : (GENERIC_FEEDBACK[featureType] ?? 'Not quite. Check your work and try again.');

    return { correct: false, misconception, feedback };
  }

  /**
   * validateEquivalentForm(studentCoeffs, correctCoeffs)
   *
   * Checks whether two [a, b, c] coefficient vectors represent the
   * same quadratic (within epsilon). Used in Convert and Build modes
   * where students enter a full equation, not a single feature.
   *
   * On failure, reports exactly which coefficient is wrong and
   * explains what that coefficient controls, so students know
   * where their algebra broke down.
   *
   * @param {Array}   studentCoeffs — [a, b, c] from student input (may contain strings)
   * @param {number[]} correctCoeffs — [a, b, c] ground truth
   * @returns {{ correct: boolean, misconception: string|null, feedback: string }}
   */
  function validateEquivalentForm(studentCoeffs, correctCoeffs) {
    // Guard: must receive a 3-element array.
    if (!Array.isArray(studentCoeffs) || studentCoeffs.length !== 3) {
      return {
        correct:      false,
        misconception: null,
        feedback:     'Enter all three coefficients (a, b, and c) to check your equation.',
      };
    }

    // Parse each entry — student fields are often strings from input elements.
    const parsed = studentCoeffs.map(parseNum);
    if (parsed.some(v => v === null)) {
      return {
        correct:      false,
        misconception: null,
        feedback:     'One or more fields couldn\u2019t be read as a number. Check for typos.',
      };
    }

    const [sa, sb, sc] = parsed;
    const [ca, cb, cc] = correctCoeffs;

    const aOk = close(sa, ca);
    const bOk = close(sb, cb);
    const cOk = close(sc, cc);

    if (aOk && bOk && cOk) {
      return {
        correct:      true,
        misconception: null,
        feedback:     'Correct! Your equation is equivalent.',
      };
    }

    // Report the first wrong coefficient. Ordered a → b → c because:
    //   - a error is most impactful (wrong direction/scale)
    //   - b error usually means an algebra mistake in expansion
    //   - c error often means a y-intercept misread
    if (!aOk) {
      return {
        correct:      false,
        misconception: 'WRONG_A',
        feedback:
          `Your a-value (you entered ${sa}) isn\u2019t right. The a coefficient controls ` +
          `the parabola\u2019s direction (sign of a) and vertical stretch (magnitude of a). ` +
          `Check how you read or computed it from the equation or graph.`,
      };
    }

    if (!bOk) {
      return {
        correct:      false,
        misconception: 'WRONG_B',
        feedback:
          `Your b-value (you entered ${sb}) isn\u2019t right. In standard form, ` +
          `b comes from collecting the x-terms after expanding. If you started from ` +
          `factored or vertex form, recheck your distribution step.`,
      };
    }

    // Only c is wrong.
    return {
      correct:      false,
      misconception: 'WRONG_C',
      feedback:
        `Your c-value (you entered ${sc}) isn\u2019t right. The constant c equals ` +
        `the y-intercept \u2014 the y-value when x = 0. Double-check your expansion ` +
        `or read c directly from the graph at x = 0.`,
    };
  }

  return {
    validateFeature,
    detectMisconception,
    validateEquivalentForm,
  };

})();


// ============================================================
// MODULE: graphRenderer
//
// SVG graphing layer. Owns the <svg> element entirely.
// No other module may touch the SVG canvas.
//
// Coordinate system:
//   Math coords: x increases right, y increases UP (standard)
//   SVG coords:  x increases right, y increases DOWN (flipped)
//   toSVGX / toSVGY handle all conversion internally.
//
// DOM contract:
//   Every drawn element gets a stable id or data-feature attribute
//   so other modules can query, highlight, or animate it without
//   needing a direct reference into this module's private state.
//
// Accessibility:
//   The <svg> has role="img" with <title> and <desc>.
//   Each feature group has an aria-label and an inner <desc>.
//
// Dependencies: QBApp.quadraticModel (used by animateBallArc)
// No framework. No external library. Zero network calls.
// ============================================================

QBApp.graphRenderer = (() => {

  // ── Constants ────────────────────────────────────────────────

  const SVG_NS = 'http://www.w3.org/2000/svg';

  // x-samples used to build the parabola polyline.
  // 200 gives visually smooth curves for all Algebra I quadratics.
  const CURVE_SAMPLES = 200;

  // Ball radius in SVG pixels.
  const BALL_R = 11;

  // The ball triggers a pause when within this fraction of the
  // domain width from a significant point (root or vertex).
  const PAUSE_THRESH_FRAC = 0.025;

  // Auto-pause duration (ms) when no pauseCallback is supplied.
  const AUTO_PAUSE_MS = 1600;


  // ── Color palettes ───────────────────────────────────────────
  //
  // Two palettes: normal (dark theme) and highContrast.
  // Active palette is stored in `P` after init().

  const PALETTE = {
    normal: {
      bg:           '#111827',   // dark navy canvas
      grid:         '#1e2a3a',   // subtle grid lines
      axis:         '#4b5563',   // medium-gray axes
      axisLabel:    '#6b7280',   // tick-mark labels
      curve:        '#f59e0b',   // amber — the basketball gold
      vertex:       '#ef4444',   // red vertex marker
      roots:        '#22c55e',   // green root markers
      yIntercept:   '#3b82f6',   // blue y-intercept marker
      axisOfSym:    '#a855f7',   // purple dashed axis line
      label:        '#f3f4f6',   // near-white label text
      labelBg:      'rgba(10,15,28,0.82)',
      ball:         '#f97316',   // orange basketball
      ballStroke:   '#7c2d12',
    },
    highContrast: {
      bg:           '#000000',
      grid:         '#1a1a1a',
      axis:         '#ffffff',
      axisLabel:    '#ffffff',
      curve:        '#ffffff',
      vertex:       '#ffff00',   // yellow
      roots:        '#00ff00',   // lime
      yIntercept:   '#00ffff',   // cyan
      axisOfSym:    '#ff00ff',   // magenta
      label:        '#ffffff',
      labelBg:      'rgba(0,0,0,0.90)',
      ball:         '#ffffff',
      ballStroke:   '#000000',
    },
  };


  // ── Default options ──────────────────────────────────────────

  const DEFAULTS = {
    width:          500,
    height:         450,
    xMin:          -6,
    xMax:           6,
    yMin:          -10,
    yMax:           10,
    step:           1,           // grid-line spacing in math units
    highContrast:   false,
    reducedMotion:  false,       // true overrides OS prefers-reduced-motion
    svgId:          'qb-graph',
  };


  // ── Private state ────────────────────────────────────────────
  //
  // All mutable state lives here. init() must be called before
  // any draw* or animate* call.

  let cfg  = null;   // resolved options (DEFAULTS + caller options)
  let P    = null;   // active color palette reference
  let _svg = null;   // root <svg> element

  // Named top-level <g> layers, in z-order (index = paint order):
  //   grid → axes → curve → features → animation
  const _layers = {};

  // Feature sub-groups inside _layers.features.
  // Keys: 'axis' | 'roots' | 'yIntercept' | 'vertex'
  // Each value is a <g data-feature="..."> element.
  const _feats = {};

  let _ballEl      = null;   // the animated <circle> element
  let _cancelAnim  = null;   // cancels any running animation


  // ── Coordinate transforms ────────────────────────────────────
  //
  // Math uses standard Cartesian (y up).
  // SVG origin is top-left (y down). We flip y in toSVGY.

  function toSVGX(mx) {
    return ((mx - cfg.xMin) / (cfg.xMax - cfg.xMin)) * cfg.width;
  }

  function toSVGY(my) {
    return cfg.height - ((my - cfg.yMin) / (cfg.yMax - cfg.yMin)) * cfg.height;
  }

  // True if a math coordinate falls within the visible viewport.
  function inView(mx, my) {
    return mx >= cfg.xMin && mx <= cfg.xMax &&
           my >= cfg.yMin && my <= cfg.yMax;
  }


  // ── SVG element factory ──────────────────────────────────────

  function svgEl(tag, attrs = {}) {
    const e = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    return e;
  }

  function svgText(str, attrs = {}) {
    const e = svgEl('text', attrs);
    e.textContent = str;
    return e;
  }


  // ── Number formatting ────────────────────────────────────────
  //
  // Used only for label display strings — never for math logic.

  function fmtN(n) {
    // Values from quadraticModel are already rounded; just drop
    // trailing decimal zeros for readability.
    const r = Math.round(n * 1000) / 1000;
    return Number.isInteger(r) ? String(r) : parseFloat(r.toFixed(2)).toString();
  }


  // ── Inline label builder ─────────────────────────────────────
  //
  // Appends a background <rect> + <text> label to parentG at SVG
  // coordinates (sx, sy). dx/dy are pixel offsets from that point.
  //
  // Uses approximate character width because getBBox() requires the
  // element to be painted — we build the label before first render.

  function appendLabel(parentG, text, sx, sy, dx, dy, color) {
    const CHAR_W  = 7.2;   // monospace 12px approximate character width
    const CHAR_H  = 13;    // approximate cap height
    const PAD     = 4;

    const lx = sx + dx;
    const ly = sy + dy;
    const w  = text.length * CHAR_W + PAD * 2;
    const h  = CHAR_H + PAD * 2;

    // Background rect
    parentG.appendChild(svgEl('rect', {
      x:      (lx - w / 2).toFixed(1),
      y:      (ly - CHAR_H - PAD).toFixed(1),
      width:  w.toFixed(1),
      height: h.toFixed(1),
      rx:     3,
      fill:   P.labelBg,
    }));

    // Label text
    const t = svgEl('text', {
      x:                   lx.toFixed(1),
      y:                   ly.toFixed(1),
      'text-anchor':       'middle',
      'dominant-baseline': 'auto',
      fill:                color ?? P.label,
      'font-family':       'monospace',
      'font-size':         '12',
      'font-weight':       cfg.highContrast ? 'bold' : 'normal',
      'pointer-events':    'none',
    });
    t.textContent = text;
    parentG.appendChild(t);
  }


  // ── Style injection ──────────────────────────────────────────
  //
  // Injects <defs> containing:
  //   - A clipPath that trims the curve and grid to the canvas bounds
  //   - CSS keyframe animations for highlights and ball-pop

  function injectDefs() {
    const defs = svgEl('defs');

    // Clipping rectangle: curve + grid layers use this so out-of-
    // viewport segments are hidden without breaking the path data.
    const clip = svgEl('clipPath', { id: `${cfg.svgId}-clip` });
    clip.appendChild(svgEl('rect', {
      x: 0, y: 0, width: cfg.width, height: cfg.height,
    }));
    defs.appendChild(clip);

    // CSS animations embedded in the SVG.
    // The @media rule mirrors the JS reducedMotion check as a
    // secondary guard for OS-level preference.
    const style = document.createElementNS(SVG_NS, 'style');
    style.textContent = `
      .qb-highlight {
        animation: qbPulse 0.85s ease-in-out infinite alternate;
      }
      @keyframes qbPulse {
        from { opacity: 1;    }
        to   { opacity: 0.22; }
      }
      .qb-highlight-static {
        /* Reduced-motion fallback: static brightness boost, no animation */
        filter: brightness(1.75);
      }
      @media (prefers-reduced-motion: reduce) {
        .qb-highlight        { animation: none; filter: brightness(1.75); }
        .qb-highlight-static { filter: brightness(1.75); }
      }
      .qb-ball-pop {
        animation: qbBallPop 0.45s cubic-bezier(0.36,0.07,0.19,0.97) 1 forwards;
      }
      @keyframes qbBallPop {
        0%   { r: ${BALL_R};                         }
        40%  { r: ${(BALL_R * 1.65).toFixed(1)};     }
        100% { r: ${BALL_R};                         }
      }
      @media (prefers-reduced-motion: reduce) {
        .qb-ball-pop { animation: none; }
      }
    `;
    defs.appendChild(style);

    _svg.appendChild(defs);
  }


  // ── Grid builder ─────────────────────────────────────────────

  function buildGrid() {
    const g = _layers.grid;

    // Vertical grid lines
    for (let x = Math.ceil(cfg.xMin); x <= Math.floor(cfg.xMax); x += cfg.step) {
      g.appendChild(svgEl('line', {
        x1: toSVGX(x).toFixed(1), y1: 0,
        x2: toSVGX(x).toFixed(1), y2: cfg.height,
        stroke:         P.grid,
        'stroke-width': 1,
      }));
    }

    // Horizontal grid lines
    for (let y = Math.ceil(cfg.yMin); y <= Math.floor(cfg.yMax); y += cfg.step) {
      g.appendChild(svgEl('line', {
        x1: 0,         y1: toSVGY(y).toFixed(1),
        x2: cfg.width, y2: toSVGY(y).toFixed(1),
        stroke:         P.grid,
        'stroke-width': 1,
      }));
    }
  }


  // ── Axes builder ─────────────────────────────────────────────

  function buildAxes() {
    const g  = _layers.axes;
    const sw = cfg.highContrast ? 2 : 1.5;

    // x-axis (only drawn when y = 0 is within the y range)
    if (cfg.yMin <= 0 && cfg.yMax >= 0) {
      g.appendChild(svgEl('line', {
        x1: 0,         y1: toSVGY(0).toFixed(1),
        x2: cfg.width, y2: toSVGY(0).toFixed(1),
        stroke: P.axis, 'stroke-width': sw,
      }));
    }

    // y-axis (only drawn when x = 0 is within the x range)
    if (cfg.xMin <= 0 && cfg.xMax >= 0) {
      g.appendChild(svgEl('line', {
        x1: toSVGX(0).toFixed(1), y1: 0,
        x2: toSVGX(0).toFixed(1), y2: cfg.height,
        stroke: P.axis, 'stroke-width': sw,
      }));
    }

    // x-axis tick marks and value labels
    if (cfg.yMin <= 0 && cfg.yMax >= 0) {
      const sy = toSVGY(0);
      for (let x = Math.ceil(cfg.xMin); x <= Math.floor(cfg.xMax); x += cfg.step) {
        if (x === 0) continue;
        const sx = toSVGX(x);
        g.appendChild(svgEl('line', {
          x1: sx.toFixed(1), y1: (sy - 4).toFixed(1),
          x2: sx.toFixed(1), y2: (sy + 4).toFixed(1),
          stroke: P.axis, 'stroke-width': 1,
        }));
        g.appendChild(svgText(String(x), {
          x:                   sx.toFixed(1),
          y:                   (sy + 16).toFixed(1),
          'text-anchor':       'middle',
          'dominant-baseline': 'auto',
          fill:                P.axisLabel,
          'font-size':         '10',
          'font-family':       'monospace',
        }));
      }
    }

    // y-axis tick marks and value labels
    if (cfg.xMin <= 0 && cfg.xMax >= 0) {
      const sx = toSVGX(0);
      for (let y = Math.ceil(cfg.yMin); y <= Math.floor(cfg.yMax); y += cfg.step) {
        if (y === 0) continue;
        const sy = toSVGY(y);
        g.appendChild(svgEl('line', {
          x1: (sx - 4).toFixed(1), y1: sy.toFixed(1),
          x2: (sx + 4).toFixed(1), y2: sy.toFixed(1),
          stroke: P.axis, 'stroke-width': 1,
        }));
        g.appendChild(svgText(String(y), {
          x:                   (sx - 7).toFixed(1),
          y:                   (sy + 4).toFixed(1),
          'text-anchor':       'end',
          'dominant-baseline': 'auto',
          fill:                P.axisLabel,
          'font-size':         '10',
          'font-family':       'monospace',
        }));
      }
    }

    // Origin label (only when both axes are visible)
    if (cfg.xMin <= 0 && cfg.xMax >= 0 && cfg.yMin <= 0 && cfg.yMax >= 0) {
      g.appendChild(svgText('0', {
        x:             (toSVGX(0) - 7).toFixed(1),
        y:             (toSVGY(0) + 15).toFixed(1),
        'text-anchor': 'end',
        fill:           P.axisLabel,
        'font-size':   '10',
        'font-family': 'monospace',
      }));
    }
  }


  // ── Feature group helpers ─────────────────────────────────────

  // Removes all children from a named feature group, resetting it
  // for a redraw. The <g> element itself and its attributes persist.
  function clearFeat(name) {
    const g = _feats[name];
    if (!g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
  }

  // Prepends an accessible <desc> to a feature group.
  function appendDesc(g, text) {
    const d = document.createElementNS(SVG_NS, 'desc');
    d.textContent = text;
    g.insertBefore(d, g.firstChild);
  }

  // Draws a filled circle dot at SVG coordinates (sx, sy).
  function appendDot(parentG, sx, sy, r, fill) {
    parentG.appendChild(svgEl('circle', {
      cx:             sx.toFixed(1),
      cy:             sy.toFixed(1),
      r,
      fill,
      stroke:         P.bg,
      'stroke-width': 1.5,
    }));
  }


  // ── Public: init ─────────────────────────────────────────────

  /**
   * init(containerEl, options)
   *
   * Creates the <svg> element inside containerEl and builds all
   * static structural elements (defs, layers, grid, axes, ball).
   * Must be called before any draw* or animate* method.
   *
   * options keys (all optional — see DEFAULTS above):
   *   width, height        SVG pixel dimensions
   *   xMin, xMax           x domain in math units
   *   yMin, yMax           y range in math units
   *   step                 grid-line spacing (math units)
   *   highContrast         Boolean — enables high-contrast palette
   *   reducedMotion        Boolean — disables all rAF animations
   *   svgId                id attribute on the root <svg>
   */
  function init(containerEl, options = {}) {
    if (_cancelAnim) { _cancelAnim(); _cancelAnim = null; }

    cfg = Object.assign({}, DEFAULTS, options);

    // Secondary reduced-motion guard: honour OS preference even if
    // the app option was not explicitly set.
    const osRM = typeof window !== 'undefined' &&
                 window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    cfg.reducedMotion = cfg.reducedMotion || !!osRM;

    P = cfg.highContrast ? PALETTE.highContrast : PALETTE.normal;

    // Wipe any previous graph from the container.
    containerEl.innerHTML = '';

    // ── Root <svg> element ───────────────────────────────────────
    _svg = svgEl('svg', {
      id:                 cfg.svgId,
      width:              cfg.width,
      height:             cfg.height,
      viewBox:            `0 0 ${cfg.width} ${cfg.height}`,
      role:               'img',
      'aria-labelledby':  `${cfg.svgId}-title ${cfg.svgId}-desc`,
      'aria-live':        'polite',
    });

    // Accessible metadata
    const titleEl = svgEl('title');
    titleEl.id          = `${cfg.svgId}-title`;
    titleEl.textContent = 'Quadratic function graph';
    _svg.appendChild(titleEl);

    const descEl = svgEl('desc');
    descEl.id          = `${cfg.svgId}-desc`;
    descEl.textContent = 'Interactive SVG graph showing a parabola and its key features.';
    _svg.appendChild(descEl);

    // Clip path + CSS keyframes inside <defs>
    injectDefs();

    // Canvas background fill
    _svg.appendChild(svgEl('rect', {
      x: 0, y: 0, width: cfg.width, height: cfg.height,
      fill: P.bg,
    }));

    // ── Ordered layers ───────────────────────────────────────────
    // z-order: grid (bottom) → axes → curve → features → animation (top)
    const LAYER_IDS = ['grid', 'axes', 'curve', 'features', 'animation'];
    const CLIP_REF  = `url(#${cfg.svgId}-clip)`;
    for (const name of LAYER_IDS) {
      const g = svgEl('g', {
        id:    `${cfg.svgId}-layer-${name}`,
        class: `qb-layer qb-layer-${name}`,
      });
      // Clip curve and grid layers to the viewport bounds.
      if (name === 'grid' || name === 'curve') {
        g.setAttribute('clip-path', CLIP_REF);
      }
      _layers[name] = g;
      _svg.appendChild(g);
    }

    // ── Feature sub-groups ───────────────────────────────────────
    // Stable ids + data-feature attributes allow external modules
    // to find feature elements via querySelector without private refs.
    const FEAT_META = {
      axis:       'axis of symmetry',
      roots:      'x-intercepts',
      yIntercept: 'y-intercept',
      vertex:     'vertex',
    };
    for (const [name, label] of Object.entries(FEAT_META)) {
      const g = svgEl('g', {
        id:             `${cfg.svgId}-feat-${name}`,
        class:          'qb-feature',
        'data-feature': name,
        'aria-label':   label,
      });
      _feats[name] = g;
      _layers.features.appendChild(g);
    }

    // ── Ball element ─────────────────────────────────────────────
    // Parked off-canvas. Revealed by _showBall() only during animation.
    _ballEl = svgEl('circle', {
      id:             `${cfg.svgId}-ball`,
      r:              BALL_R,
      cx:             -200,
      cy:             -200,
      fill:           P.ball,
      stroke:         P.ballStroke,
      'stroke-width': 2,
      display:        'none',
      'aria-hidden':  'true',
    });
    _layers.animation.appendChild(_ballEl);

    containerEl.appendChild(_svg);

    // Build static elements now that the SVG is in the DOM.
    buildGrid();
    buildAxes();
  }


  // ── Public: drawParabola ─────────────────────────────────────

  /**
   * drawParabola(coeffs)
   *
   * Samples y = ax² + bx + c across the full x domain at
   * CURVE_SAMPLES intervals, builds an SVG <path> from the
   * point list, and appends it to the curve layer. The layer's
   * clipPath suppresses out-of-viewport segments cleanly.
   *
   * Replaces any previously drawn parabola.
   *
   * @param {number[]} coeffs — [a, b, c] in standard form
   */
  function drawParabola(coeffs) {
    const [a, b, c] = coeffs;
    const layer     = _layers.curve;

    const prev = layer.querySelector(`#${cfg.svgId}-parabola`);
    if (prev) prev.remove();

    const step = (cfg.xMax - cfg.xMin) / CURVE_SAMPLES;
    const pts  = [];

    for (let i = 0; i <= CURVE_SAMPLES; i++) {
      const mx = cfg.xMin + i * step;
      const my = a * mx * mx + b * mx + c;
      pts.push(`${toSVGX(mx).toFixed(2)},${toSVGY(my).toFixed(2)}`);
    }

    // Encode as M <first point> L <rest> — a polyline inside a <path>
    // so the curve element is a single selectable/styleable node.
    const d = `M ${pts[0]} L ${pts.slice(1).join(' L ')}`;

    layer.appendChild(svgEl('path', {
      id:               `${cfg.svgId}-parabola`,
      d,
      fill:             'none',
      stroke:            P.curve,
      'stroke-width':    cfg.highContrast ? 3 : 2.5,
      'stroke-linecap':  'round',
      'stroke-linejoin': 'round',
    }));
  }


  // ── Public: drawXIntercepts ──────────────────────────────────

  /**
   * drawXIntercepts(roots)
   *
   * Places a labeled dot on the x-axis at each real root.
   * Passing an empty array clears existing root markers.
   *
   * @param {number[]} roots — from computeFeatures().roots
   */
  function drawXIntercepts(roots = []) {
    clearFeat('roots');
    const g = _feats.roots;
    if (roots.length === 0) return;

    roots.forEach((r, i) => {
      if (!inView(r, 0)) return;
      const sx = toSVGX(r);
      const sy = toSVGY(0);
      appendDot(g, sx, sy, 5, P.roots);
      // Alternate labels above/below for closely spaced roots.
      const dy = i % 2 === 0 ? -20 : 22;
      appendLabel(g, `x=${fmtN(r)}`, sx, sy, 0, dy, P.roots);
    });

    appendDesc(g, `x-intercepts (roots) at x = ${roots.map(fmtN).join(', ')}`);
  }


  // ── Public: drawYIntercept ───────────────────────────────────

  /**
   * drawYIntercept(yVal)
   *
   * Places a labeled dot at (0, yVal) on the y-axis.
   *
   * @param {number} yVal — the c coefficient in standard form
   */
  function drawYIntercept(yVal) {
    clearFeat('yIntercept');
    const g = _feats.yIntercept;

    if (!inView(0, yVal)) return;

    const sx = toSVGX(0);
    const sy = toSVGY(yVal);

    appendDot(g, sx, sy, 5, P.yIntercept);
    // Offset label to the right so it clears the y-axis line.
    appendLabel(g, `y=${fmtN(yVal)}`, sx, sy, 34, 4, P.yIntercept);
    appendDesc(g, `y-intercept at y = ${yVal}`);
  }


  // ── Public: drawVertex ───────────────────────────────────────

  /**
   * drawVertex(vertex, openingDirection)
   *
   * Draws a double-ring dot at the vertex with a coordinate label.
   * Label placement adapts to opening direction: above for minima
   * (opens up), below for maxima (opens down).
   *
   * @param {{ x: number, y: number }} vertex
   * @param {'up'|'down'} [openingDirection='up']
   */
  function drawVertex(vertex, openingDirection = 'up') {
    clearFeat('vertex');
    const g = _feats.vertex;

    if (!inView(vertex.x, vertex.y)) return;

    const sx = toSVGX(vertex.x);
    const sy = toSVGY(vertex.y);

    // Outer unfilled ring
    g.appendChild(svgEl('circle', {
      cx:             sx.toFixed(1),
      cy:             sy.toFixed(1),
      r:              9,
      fill:           'none',
      stroke:          P.vertex,
      'stroke-width':  2,
    }));

    // Inner filled dot
    appendDot(g, sx, sy, 5, P.vertex);

    // Label above for minimum (up), below for maximum (down).
    const dy = openingDirection === 'down' ? 28 : -24;
    appendLabel(g, `(${fmtN(vertex.x)},${fmtN(vertex.y)})`, sx, sy, 0, dy, P.vertex);

    appendDesc(g, `Vertex at (${vertex.x}, ${vertex.y})`);
  }


  // ── Public: drawAxisOfSymmetry ───────────────────────────────

  /**
   * drawAxisOfSymmetry(axisX)
   *
   * Draws a dashed vertical line at x = axisX spanning the full
   * graph height, with a colour-matched label at the bottom edge.
   *
   * @param {number} axisX
   */
  function drawAxisOfSymmetry(axisX) {
    clearFeat('axis');
    const g = _feats.axis;

    if (axisX < cfg.xMin || axisX > cfg.xMax) return;

    const sx = toSVGX(axisX);

    g.appendChild(svgEl('line', {
      x1:               sx.toFixed(1), y1: 0,
      x2:               sx.toFixed(1), y2: cfg.height,
      stroke:            P.axisOfSym,
      'stroke-width':    cfg.highContrast ? 2 : 1.5,
      'stroke-dasharray':'7 4',
      'stroke-linecap':  'round',
    }));

    // Label flush with the bottom of the graph.
    appendLabel(g, `x=${fmtN(axisX)}`, sx, cfg.height - 10, 0, 0, P.axisOfSym);
    appendDesc(g, `Axis of symmetry at x = ${axisX}`);
  }


  // ── Public: highlightFeature ─────────────────────────────────

  /**
   * highlightFeature(featureName, on)
   *
   * Pulses (on=true) or restores (on=false) a named feature group.
   * In reducedMotion mode, applies a static brightness boost instead
   * of a CSS animation.
   *
   * @param {'axis'|'roots'|'yIntercept'|'vertex'} featureName
   * @param {boolean} on
   */
  function highlightFeature(featureName, on) {
    const g = _feats[featureName];
    if (!g) return;

    g.classList.remove('qb-highlight', 'qb-highlight-static');

    if (on) {
      g.classList.add(cfg.reducedMotion ? 'qb-highlight-static' : 'qb-highlight');
    }
  }


  // ── Public: clearHighlights ──────────────────────────────────

  /**
   * clearHighlights()
   *
   * Removes all highlight classes from all feature groups.
   */
  function clearHighlights() {
    for (const g of Object.values(_feats)) {
      g.classList.remove('qb-highlight', 'qb-highlight-static');
    }
  }


  // ── Ball helpers (private) ───────────────────────────────────

  function _showBall() {
    _ballEl.removeAttribute('display');
  }

  function _hideBall() {
    _ballEl.setAttribute('display', 'none');
  }

  // Move the ball to a math coordinate. Clamps y to the viewport
  // so the ball never exits the SVG canvas vertically.
  function _moveBall(mx, my) {
    const cy = Math.max(cfg.yMin, Math.min(cfg.yMax, my));
    _ballEl.setAttribute('cx', toSVGX(mx).toFixed(1));
    _ballEl.setAttribute('cy', toSVGY(cy).toFixed(1));
  }

  // Restarts the pop keyframe animation.
  // Removing then re-adding the class resets the animation timeline.
  function _popBall() {
    _ballEl.classList.remove('qb-ball-pop');
    void _ballEl.getBoundingClientRect(); // force style reflow
    _ballEl.classList.add('qb-ball-pop');
  }


  // ── Public: animateBallArc ───────────────────────────────────

  /**
   * animateBallArc(coeffs, duration, pauseCallback)
   *
   * Moves the ball from x = xMin to x = xMax along the parabola
   * y = ax² + bx + c. Pauses at each in-domain root and at the
   * vertex. At each pause the ball pops, then calls:
   *
   *   pauseCallback(featureName, resumeFn)
   *
   * The caller MUST eventually invoke resumeFn() to continue.
   * If pauseCallback is null, the pause auto-resumes after
   * AUTO_PAUSE_MS milliseconds.
   *
   * Elapsed time freezes while paused, so there is no jump in
   * ball position when the animation resumes.
   *
   * Reduced-motion mode: no rAF loop. Ball is placed statically at
   * the first significant point; pauseCallback fires immediately.
   *
   * Returns a cancel() function that stops the animation and hides
   * the ball. Any subsequent call to cancel() is a no-op.
   *
   * @param {number[]}       coeffs
   * @param {number}         duration      total ms (excludes pause time)
   * @param {Function|null}  pauseCallback (featureName, resumeFn) => void
   * @returns {Function}     cancel
   */
  function animateBallArc(coeffs, duration, pauseCallback) {
    if (_cancelAnim) { _cancelAnim(); _cancelAnim = null; }

    const [a, b, c] = coeffs;
    const features  = QBApp.quadraticModel.computeFeatures(coeffs);
    const xRange    = cfg.xMax - cfg.xMin;
    const thresh    = xRange * PAUSE_THRESH_FRAC;

    // Collect pause points within the visible domain, sorted left → right.
    const pausePts = [];
    if (features.hasRealRoots) {
      features.roots
        .filter(r => r >= cfg.xMin && r <= cfg.xMax)
        .forEach(r => pausePts.push({ x: r, label: 'root', done: false }));
    }
    if (features.vertex.x >= cfg.xMin && features.vertex.x <= cfg.xMax) {
      pausePts.push({ x: features.vertex.x, label: 'vertex', done: false });
    }
    pausePts.sort((p1, p2) => p1.x - p2.x);

    // ── Reduced-motion path ──────────────────────────────────────
    if (cfg.reducedMotion) {
      const target = pausePts[0] ?? { x: features.vertex.x, label: 'vertex' };
      const snapY  = a * target.x * target.x + b * target.x + c;
      _showBall();
      _moveBall(target.x, snapY);
      if (pauseCallback) pauseCallback(target.label, () => _hideBall());
      const cancel = () => _hideBall();
      _cancelAnim = cancel;
      return cancel;
    }

    // ── Full rAF animation ───────────────────────────────────────
    let elapsed   = 0;    // cumulative active ms (pauses don't count)
    let lastTs    = null; // timestamp from previous rAF frame
    let rafId     = null;
    let cancelled = false;

    // Place ball at the starting x before the first frame fires.
    _showBall();
    _moveBall(cfg.xMin, a * cfg.xMin * cfg.xMin + b * cfg.xMin + c);

    function resume() {
      if (cancelled) return;
      // Null lastTs so the next tick doesn't charge the paused wall-clock
      // time against the animation's elapsed counter.
      lastTs = null;
      rafId  = requestAnimationFrame(tick);
    }

    function tick(ts) {
      if (cancelled) return;

      if (lastTs !== null) elapsed += (ts - lastTs);
      lastTs = ts;

      const t  = Math.min(elapsed / duration, 1);
      const mx = cfg.xMin + t * xRange;
      const my = a * mx * mx + b * mx + c;
      _moveBall(mx, my);

      // Fire pause if we've entered a significant point's threshold window.
      const hit = pausePts.find(p => !p.done && Math.abs(mx - p.x) <= thresh);
      if (hit) {
        hit.done = true;
        // Snap to the exact point so the label lines up perfectly.
        const snapY = a * hit.x * hit.x + b * hit.x + c;
        _moveBall(hit.x, snapY);
        _popBall();

        // Suspend — do NOT schedule next frame. resume() will restart.
        if (pauseCallback) {
          pauseCallback(hit.label, resume);
        } else {
          setTimeout(resume, AUTO_PAUSE_MS);
        }
        return;
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(_hideBall, 700);
      }
    }

    rafId = requestAnimationFrame(tick);

    const cancel = function () {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      _hideBall();
    };
    _cancelAnim = cancel;
    return cancel;
  }


  // ── Public: animateBouncePass ────────────────────────────────

  /**
   * animateBouncePass(startX, bounceX, endX, duration)
   *
   * Animates the ball in a low bounce-pass arc — a parabola that
   * opens UPWARD with its minimum at bounceX (the floor contact
   * point). This is the pedagogical contrast to overhead scoring
   * arcs (which open downward with a maximum).
   *
   * The y-trajectory is derived from vertex form:
   *   y(x) = A(x − bounceX)² + yFloor
   * A is solved so that y(startX) = yThrow (mid-graph height),
   * producing a physically plausible symmetric arc.
   *
   * Reduced-motion mode: ball is placed statically at bounceX.
   *
   * Returns a cancel() function.
   *
   * @param {number} startX
   * @param {number} bounceX  the floor-contact x (parabola minimum)
   * @param {number} endX
   * @param {number} duration total ms
   * @returns {Function} cancel
   */
  function animateBouncePass(startX, bounceX, endX, duration) {
    if (_cancelAnim) { _cancelAnim(); _cancelAnim = null; }

    // Floor and throw heights derived from the current viewport.
    const yFloor = cfg.yMin + (cfg.yMax - cfg.yMin) * 0.07;
    const yThrow = cfg.yMin + (cfg.yMax - cfg.yMin) * 0.65;

    // Solve A: yThrow = A(startX − bounceX)² + yFloor
    const dx = startX - bounceX;
    const A  = dx !== 0 ? (yThrow - yFloor) / (dx * dx) : 1;

    // ── Reduced-motion ───────────────────────────────────────────
    if (cfg.reducedMotion) {
      _showBall();
      _moveBall(bounceX, yFloor);
      const cancel = () => _hideBall();
      _cancelAnim = cancel;
      return cancel;
    }

    // ── Full rAF animation ───────────────────────────────────────
    let elapsed   = 0;
    let lastTs    = null;
    let rafId     = null;
    let cancelled = false;

    _showBall();
    _moveBall(startX, yThrow);

    function tick(ts) {
      if (cancelled) return;
      if (lastTs !== null) elapsed += (ts - lastTs);
      lastTs = ts;

      const t  = Math.min(elapsed / duration, 1);
      // x travels linearly; y follows the bounce-arc quadratic.
      const mx = startX + t * (endX - startX);
      const my = A * (mx - bounceX) * (mx - bounceX) + yFloor;
      _moveBall(mx, my);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(_hideBall, 700);
      }
    }

    rafId = requestAnimationFrame(tick);

    const cancel = function () {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      _hideBall();
    };
    _cancelAnim = cancel;
    return cancel;
  }


  // ── Public API ───────────────────────────────────────────────

  return {
    init,
    drawParabola,
    drawXIntercepts,
    drawYIntercept,
    drawVertex,
    drawAxisOfSymmetry,
    highlightFeature,
    clearHighlights,
    animateBallArc,
    animateBouncePass,
  };

})();


// ============================================================
// MODULE: uiController
//
// Owns all DOM interaction for the app shell defined in
// index.html. Keeps DOM manipulation out of math and logic
// modules. Has zero knowledge of quadratic math — it receives
// pre-computed features and validation results and renders them.
//
// Contract:
//   - All methods are safe to call after DOMContentLoaded.
//   - renderTask() resets all mutable state (hints, struggles).
//   - showFeedback() is the only path that increments _struggles.
//   - No module other than uiController touches the DOM IDs
//     defined in index.html.
//
// Expected scenario object shape (passed to renderTask):
// {
//   id:       string,
//   title:    string,
//   prompt:   string,         — question text displayed to student
//   skill:    string,         — shown in the header skill label
//   inputs: Array<{
//     id:          string,    — used as <input id="qb-input-{id}">
//     label:       string,    — <label> text
//     type:        'number' | 'text' | 'select',
//     options?:    Array<string | { value: string, label: string }>,
//     placeholder?: string,
//   }>,
//   hints: {
//     plain: string,          — one plain-language hint sentence
//     steps: string[],        — revealed one at a time via escalateHint
//   },
//   vocabulary: Array<{ term: string, def: string }>,
//   workedExample: {
//     title: string,
//     steps: string[],
//   } | null,
// }
//
// Expected validationResult shape (passed to showFeedback):
// {
//   correct:     boolean,
//   misconception: string | null,   — key from validationEngine
//   feedback:    string,            — instructional sentence
// }
// ============================================================

QBApp.uiController = (() => {

  // ── DOM cache ──────────────────────────────────────────────────
  //
  // Lazily populated on first call to _getDOM().
  // Safe because all scripts load at the end of <body>, so the
  // DOM is fully built before any module code runs.

  let _dom = null;

  function _getDOM() {
    if (_dom) return _dom;
    _dom = {
      modeLabel:          document.getElementById('qb-mode-label'),
      levelIndicator:     document.getElementById('qb-level-indicator'),
      skillLabel:         document.getElementById('qb-skill-label'),
      workspace:          document.getElementById('qb-workspace'),
      question:           document.getElementById('qb-question'),
      inputs:             document.getElementById('qb-inputs'),
      feedback:           document.getElementById('qb-feedback'),
      supportPanel:       document.getElementById('qb-support-panel'),
      supportToggle:      document.getElementById('qb-support-toggle'),
      supportContent:     document.getElementById('qb-support-content'),
      hintPlain:          document.getElementById('qb-hint-plain'),
      vocab:              document.getElementById('qb-vocab'),
      progHints:          document.getElementById('qb-prog-hints'),
      hintRevealBtn:      document.getElementById('qb-hint-reveal-btn'),
      workedExample:      document.getElementById('qb-worked-example'),
      workedExampleBody:  document.getElementById('qb-worked-example-body'),
      submitBtn:          document.getElementById('qb-submit-btn'),
      nextBtn:            document.getElementById('qb-next-btn'),
      coachMsg:           document.getElementById('qb-coach-msg'),
      liveRegion:         document.getElementById('qb-live-region'),
      progHintsSection:   document.getElementById('qb-prog-hints-section'),
      vocabSection:       document.getElementById('qb-vocab-section'),
    };
    return _dom;
  }


  // ── Mutable state ──────────────────────────────────────────────

  let _currentScenario = null;   // scenario object from renderTask()
  let _struggles       = 0;      // consecutive wrong answers on current task


  // ── Private helpers ────────────────────────────────────────────

  /**
   * _announce(text)
   * Pushes text into the aria-live region so screen readers speak
   * it. The empty-then-fill pattern forces a DOM mutation event
   * even when the new text is identical to the previous value.
   */
  function _announce(text) {
    const el = _getDOM().liveRegion;
    el.textContent = '';
    // Force reflow so AT sees a genuine DOM change
    void el.offsetHeight;
    el.textContent = text;
  }

  /**
   * _empty(el)
   * Removes all child nodes from a DOM element without using
   * innerHTML (avoids XSS if any future content is user-supplied).
   */
  function _empty(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  /**
   * _buildInputGroup(def)
   * Creates a labeled input or select control for one answer field.
   * Returns a <div class="qb-input-group"> ready to appendChild.
   *
   * def: { id, label, type: 'number'|'text'|'select', options?, placeholder? }
   */
  function _buildInputGroup(def) {
    const wrap = document.createElement('div');
    wrap.className = 'qb-input-group';

    const controlId = `qb-input-${def.id}`;

    const lbl = document.createElement('label');
    lbl.setAttribute('for', controlId);
    lbl.className = 'qb-input-label';
    lbl.textContent = def.label;

    let control;

    if (def.type === 'select') {
      control = document.createElement('select');
      control.className = 'qb-select';
      (def.options || []).forEach(opt => {
        const o = document.createElement('option');
        if (typeof opt === 'object') {
          o.value       = opt.value;
          o.textContent = opt.label;
        } else {
          o.value = o.textContent = String(opt);
        }
        control.appendChild(o);
      });
    } else {
      control = document.createElement('input');
      control.type      = def.type === 'number' ? 'number' : 'text';
      control.className = 'qb-input';
      if (def.type === 'number') {
        control.setAttribute('inputmode', 'decimal');
        control.setAttribute('step', 'any');
      }
      if (def.placeholder) {
        control.placeholder = def.placeholder;
      }
    }

    control.id   = controlId;
    control.name = def.id;

    wrap.appendChild(lbl);
    wrap.appendChild(control);
    return wrap;
  }


  // ── Public: renderTask ─────────────────────────────────────────

  /**
   * renderTask(scenario, features)
   *
   * Populates every section of the task card and support panel
   * from the scenario object. Resets hint and struggle counters.
   *
   * features — result of QBApp.quadraticModel.computeFeatures()
   *            Currently unused by uiController (reserved for
   *            future graph annotation calls); callers may pass null.
   */
  function renderTask(scenario, _features) {
    const dom = _getDOM();

    // Reset state for new task
    _currentScenario = scenario;

    _struggles       = 0;

    // ── Question ────────────────────────────────────────────────
    dom.question.textContent = scenario.prompt || '';

    // ── Skill label in header ───────────────────────────────────
    if (scenario.skill) {
      dom.skillLabel.textContent = scenario.skill;
    }

    // ── Answer inputs ───────────────────────────────────────────
    _empty(dom.inputs);
    (scenario.inputs || []).forEach(def => {
      dom.inputs.appendChild(_buildInputGroup(def));
    });

    // ── Feedback — clear ────────────────────────────────────────
    dom.feedback.textContent = '';
    dom.feedback.className   = 'qb-feedback';

    // ── Plain hint ──────────────────────────────────────────────
    dom.hintPlain.textContent =
      (scenario.hints && scenario.hints.plain) || 'No hint available.';

    // ── Vocabulary ──────────────────────────────────────────────
    _empty(dom.vocab);
    (scenario.vocabulary || []).forEach(({ term, def }) => {
      const dt = document.createElement('dt');
      dt.className   = 'qb-vocab__term';
      dt.textContent = term;

      const dd = document.createElement('dd');
      dd.className   = 'qb-vocab__def';
      dd.textContent = def;

      dom.vocab.appendChild(dt);
      dom.vocab.appendChild(dd);
    });

    // ── Progressive hints — rebuild, all hidden ─────────────────
    _empty(dom.progHints);
    const steps = (scenario.hints && scenario.hints.steps) || [];
    steps.forEach((text, i) => {
      const li = document.createElement('li');
      li.className            = 'qb-prog-hint';
      li.textContent          = text;
      li.hidden               = true;
      li.setAttribute('aria-hidden', 'true');
      li.dataset.hintIndex    = String(i);
      dom.progHints.appendChild(li);
    });
    dom.hintRevealBtn.disabled = steps.length === 0;

    // ── Worked example — hide until 3rd struggle ────────────────
    dom.workedExample.hidden = true;
    dom.workedExample.setAttribute('aria-hidden', 'true');

    _empty(dom.workedExampleBody);
    const we = scenario.workedExample;
    if (we) {
      const titleEl = document.createElement('p');
      titleEl.className   = 'qb-worked-example__title';
      titleEl.textContent = we.title || '';
      dom.workedExampleBody.appendChild(titleEl);

      (we.steps || []).forEach((step, i) => {
        const p = document.createElement('p');
        p.className   = 'qb-worked-example__step';
        p.textContent = `${i + 1}. ${step}`;
        dom.workedExampleBody.appendChild(p);
      });
    }

    // ── Button visibility ───────────────────────────────────────
    dom.submitBtn.hidden = false;
    dom.submitBtn.removeAttribute('aria-hidden');
    dom.nextBtn.hidden   = true;
    dom.nextBtn.setAttribute('aria-hidden', 'true');
  }


  // ── Public: showFeedback ───────────────────────────────────────

  /**
   * showFeedback(validationResult)
   *
   * Renders correctness feedback in the feedback strip.
   * On correct: reveals Next button, hides Submit.
   * On incorrect: increments struggle count; reveals worked example
   *   on 3rd struggle and opens the support panel automatically.
   */
  function showFeedback(result) {
    const dom = _getDOM();
    const { correct, misconception, feedback } = result;

    // Build feedback strip content
    _empty(dom.feedback);

    if (misconception) {
      // Label the misconception type above the feedback text
      const tag = document.createElement('span');
      tag.className   = 'qb-feedback__misconception';
      // Convert ALL_CAPS_KEY to "Title Case Label"
      tag.textContent = misconception
        .split('_')
        .map(w => w.charAt(0) + w.slice(1).toLowerCase())
        .join(' ');
      dom.feedback.appendChild(tag);
    }

    const msg = document.createElement('span');
    msg.textContent = feedback;
    dom.feedback.appendChild(msg);

    dom.feedback.className =
      `qb-feedback qb-feedback--${correct ? 'correct' : 'incorrect'}`;

    // Announce to screen reader
    _announce(feedback);

    if (correct) {
      _struggles = 0;
      dom.nextBtn.hidden = false;
      dom.nextBtn.removeAttribute('aria-hidden');
      dom.submitBtn.hidden = true;
      dom.submitBtn.setAttribute('aria-hidden', 'true');
      // Focus the next button so keyboard users can continue without hunting
      dom.nextBtn.focus();
    } else {
      _struggles += 1;
      // Reveal worked example after 3 consecutive wrong answers
      if (_struggles >= 3 && _currentScenario && _currentScenario.workedExample) {
        dom.workedExample.hidden = false;
        dom.workedExample.setAttribute('aria-hidden', 'false');
        toggleSupportPanel(true);
        _announce(feedback + ' — A worked example is now available in the Study Bench.');
      }
    }
  }


  // ── Public: escalateHint ──────────────────────────────────────

  /**
   * escalateHint(hintLevel)
   *
   * Reveals progressive hints up to and including hintLevel (0-based).
   * Automatically opens the support panel.
   * No-ops gracefully if hintLevel is out of range.
   */
  function escalateHint(hintLevel) {
    const dom   = _getDOM();
    const items = dom.progHints.querySelectorAll('.qb-prog-hint');

    if (items.length === 0 || hintLevel >= items.length) return;

    // Reveal all hints 0 → hintLevel
    for (let i = 0; i <= hintLevel; i++) {
      const item = items[i];
      item.hidden = false;
      item.removeAttribute('aria-hidden');
    }

    // Open the panel so the student sees the revealed hint
    toggleSupportPanel(true);

    _announce(`Hint ${hintLevel + 1} of ${items.length} revealed.`);
  }


  // ── Public: toggleSupportPanel ────────────────────────────────

  /**
   * toggleSupportPanel(open)
   *
   * Opens or closes the support panel.
   * If open is omitted, toggles the current state.
   */
  function toggleSupportPanel(open) {
    const dom     = _getDOM();
    const toggle  = dom.supportToggle;
    const content = dom.supportContent;

    // Resolve target state
    const currentlyOpen = toggle.getAttribute('aria-expanded') === 'true';
    const shouldOpen    = (open !== undefined) ? Boolean(open) : !currentlyOpen;

    toggle.setAttribute('aria-expanded', String(shouldOpen));
    toggle.classList.toggle('qb-support-toggle--open', shouldOpen);
    content.hidden = !shouldOpen;
  }


  // ── Public: setMode ───────────────────────────────────────────

  /**
   * setMode(modeName)
   *
   * Updates the header mode badge and the data-mode attribute on
   * the workspace element (used by CSS for mode-specific styling).
   *
   * modeName — 'Explore' | 'Practice' | 'Challenge' | any string
   */
  function setMode(modeName) {
    const dom = _getDOM();
    dom.modeLabel.textContent   = modeName;
    dom.workspace.dataset.mode  = modeName.toLowerCase().replace(/\s+/g, '-');
  }


  // ── Public: setLevel ──────────────────────────────────────────

  /**
   * setLevel(levelNum, supportState)
   *
   * Updates the level badge and adjusts support tool visibility
   * to match the pedagogical scaffolding level.
   *
   * levelNum     — Number (1-based)
   * supportState — 'full'    : all support tools available (default)
   *              | 'partial' : vocab + plain hint only; step hints locked
   *              | 'minimal' : support panel hidden entirely
   */
  function setLevel(levelNum, supportState = 'full') {
    const dom = _getDOM();
    dom.levelIndicator.textContent = `Level ${levelNum}`;
    dom.workspace.dataset.support  = supportState;

    switch (supportState) {
      case 'minimal':
        dom.supportToggle.hidden = true;
        dom.supportToggle.setAttribute('aria-hidden', 'true');
        break;

      case 'partial':
        dom.supportToggle.hidden = false;
        dom.supportToggle.removeAttribute('aria-hidden');
        if (dom.progHintsSection) dom.progHintsSection.hidden = true;
        if (dom.vocabSection)     dom.vocabSection.hidden     = false;
        break;

      case 'full':
      default:
        dom.supportToggle.hidden = false;
        dom.supportToggle.removeAttribute('aria-hidden');
        if (dom.progHintsSection) dom.progHintsSection.hidden = false;
        if (dom.vocabSection)     dom.vocabSection.hidden     = false;
        break;
    }
  }


  // ── Wire up persistent event listeners ────────────────────────
  //
  // The support toggle and hint reveal button are wired once here.
  // Submit and Next are wired by the higher-level app controller
  // (not yet built) because their handlers depend on scenario state.

  function _wire() {
    const dom = _getDOM();

    // supportToggle is wired here because toggling the panel has no
    // side-effects outside uiController.
    // hintRevealBtn is NOT wired here — QBApp.init owns it so it can
    // also call progressionEngine.recordHintUsed() on each reveal.
    dom.supportToggle.addEventListener('click', () => {
      toggleSupportPanel();
    });
  }

  // DOM is fully built when scripts at end of <body> execute.
  // The DOMContentLoaded fallback covers edge cases (e.g., script
  // moved to <head> in future refactors).
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _wire);
  } else {
    _wire();
  }


  // ── Public API ────────────────────────────────────────────────

  return {
    renderTask,
    showFeedback,
    escalateHint,
    toggleSupportPanel,
    setMode,
    setLevel,
  };

})();


// ============================================================
// MODULE: progressionEngine
//
// Owns all learning-state decisions: which level the student
// is on, when to advance or drop, which scenario to serve next,
// and whether Regents-ready mastery has been achieved.
//
// Level-mode ladder (1-indexed):
//   Levels  1-2 → mode: 'learn'    support: 'support'
//   Levels  3-4 → mode: 'spot'     support: 'on-level'
//   Levels  5-6 → mode: 'convert'  support: 'on-level'
//   Levels  7-8 → mode: 'build'    support: 'challenge'
//   Levels 9-12 → mode: 'regents'  support: 'challenge' / 'regents-ready'
//
// Advancement rules:
//   Advance:      3 consecutive hint-free correct answers
//   Drop support: 2 consecutive wrong → support state resets to 'support'
//   Drop level:   3 consecutive wrong while already at 'support' state
//
// All state is serialised to localStorage under STORAGE_KEY.
// schemaVersion guards against loading stale persisted objects.
//
// Dependencies: QBApp.scenarios (scenarios.js, loaded after app.js)
// No DOM contact. No side effects outside localStorage.
// ============================================================

QBApp.progressionEngine = (() => {

  // ── Level-ladder lookup tables (index = level − 1) ────────────

  const LEVEL_MODE = [
    'learn', 'learn',           // 1-2
    'spot',  'spot',            // 3-4
    'convert', 'convert',       // 5-6
    'build', 'build',           // 7-8
    'regents', 'regents', 'regents', 'regents', // 9-12
  ];

  const LEVEL_SUPPORT = [
    'support',  'support',      // 1-2
    'on-level', 'on-level',     // 3-4
    'on-level', 'on-level',     // 5-6
    'challenge', 'challenge',   // 7-8
    'challenge', 'challenge',   // 9-10
    'regents-ready', 'regents-ready', // 11-12
  ];

  // Consecutive hint-free correct answers required to advance.
  const ADVANCE_STREAK      = 3;
  // Consecutive wrong answers before support state drops to 'support'.
  const DROP_SUPPORT_THRESH = 2;
  // Consecutive wrong answers while at 'support' state before level drop.
  const DROP_LEVEL_THRESH   = 3;
  // Max recently-seen scenario IDs kept in the ring buffer.
  const SEEN_CAPACITY       = 10;
  // localStorage key — version stamp prevents loading stale schemas.
  const STORAGE_KEY         = 'QBApp_progress_v2';


  // ── Default state factory ─────────────────────────────────────

  function _defaultState() {
    return {
      mode:          'learn',      // current mode string
      level:         1,            // 1–12
      support:       'support',    // 'support'|'on-level'|'challenge'|'regents-ready'
      hintsThisTask: 0,            // hint escalations on the current task (reset on evaluateAttempt)

      streak:        0,            // consecutive hint-free correct at current level
      levelAttempts: 0,            // total attempts at current level
      levelCorrect:  0,            // correct at current level
      consecWrong:   0,            // consecutive wrong (for drop logic)

      // Per-skill mastery records.
      // key: featureType string (e.g. 'yIntercept', 'root', 'vertex_x', ...)
      // value: { attempts, correct, misconceptions: string[], lastFive: boolean[] }
      skills: {},

      // Ring buffer of recently seen scenario IDs — avoids immediate repeats.
      seenIds: [],

      // Session-level statistics.
      sessionStart:     Date.now(),
      totalAttempts:    0,
      totalCorrect:     0,
      // Each entry: { ts, featureType, misconception, level, mode }
      misconceptionLog: [],

      schemaVersion: 2,
    };
  }

  let _s = _defaultState();


  // ── Private: skill tracker ────────────────────────────────────

  function _ensureSkill(ft) {
    if (!_s.skills[ft]) {
      _s.skills[ft] = { attempts: 0, correct: 0, misconceptions: [], lastFive: [] };
    }
  }

  function _recordSkill(featureType, correct, misconception) {
    _ensureSkill(featureType);
    const sk = _s.skills[featureType];
    sk.attempts++;
    if (correct) sk.correct++;
    if (misconception) sk.misconceptions.push(misconception);
    sk.lastFive.push(correct);
    if (sk.lastFive.length > 5) sk.lastFive.shift();
  }


  // ── Public: recordHintUsed ────────────────────────────────────

  /**
   * Call once each time the student reveals a hint for the current
   * task. The accumulated count is consumed on the next
   * evaluateAttempt() call and then reset to 0.
   */
  function recordHintUsed() {
    _s.hintsThisTask++;
  }


  // ── Public: evaluateAttempt ───────────────────────────────────

  /**
   * evaluateAttempt(validationResult, context)
   *
   * Consumes the result of a validationEngine call and updates all
   * internal counters. Returns an action descriptor so the caller
   * can update the UI without needing to read internal state.
   *
   * validationResult — { correct: boolean, misconception: string|null, feedback: string }
   * context          — { featureType: string, hintsUsed?: number }
   *
   * Returns:
   * {
   *   action:     'advance' | 'hold' | 'drop_support' | 'drop_level',
   *   newLevel:   number,
   *   newMode:    string,
   *   newSupport: string,
   *   coachMsg:   string,
   * }
   */
  function evaluateAttempt(validationResult, context) {
    const { correct, misconception }                = validationResult;
    const { featureType = 'unknown', hintsUsed }    = (context || {});
    const effectiveHints = (hintsUsed !== undefined) ? hintsUsed : _s.hintsThisTask;

    // Global counters
    _s.totalAttempts++;
    _s.levelAttempts++;
    _s.hintsThisTask = 0;  // consume

    if (correct) {
      _s.totalCorrect++;
      _s.levelCorrect++;
      _s.consecWrong = 0;
      // Only advance streak when no hints were used on this attempt.
      if (effectiveHints === 0) {
        _s.streak++;
      } else {
        // Partial credit: correct with hints doesn't extend streak but doesn't
        // reset it past 1, so a single remaining hint-free attempt can still
        // trigger advancement from a near-mastery state.
        _s.streak = Math.max(1, _s.streak);
      }
    } else {
      _s.streak = 0;
      _s.consecWrong++;
    }

    _recordSkill(featureType, correct, misconception || null);

    if (misconception) {
      _s.misconceptionLog.push({
        ts: Date.now(), featureType, misconception,
        level: _s.level, mode: _s.mode,
      });
    }

    return _resolveAction();
  }


  // ── Private: state machine ────────────────────────────────────

  function _resolveAction() {
    const prevLevel = _s.level;
    let action = 'hold';
    let msg    = '';

    // ── Advance ──────────────────────────────────────────────────
    if (_s.streak >= ADVANCE_STREAK) {
      if (_s.level < 12) {
        _s.level   = _s.level + 1;
        _s.mode    = LEVEL_MODE[_s.level - 1];
        _s.support = LEVEL_SUPPORT[_s.level - 1];
        action = 'advance';
        msg    = _advanceMsg(prevLevel, _s.level);
      } else {
        msg = 'Level 12 complete. You\'re Regents-ready.';
      }
      _s.streak = _s.levelAttempts = _s.levelCorrect = _s.consecWrong = 0;
      return _result(action, msg);
    }

    // ── Drop level ───────────────────────────────────────────────
    // Only fires when already at 'support' — prevents infinite drops.
    if (_s.consecWrong >= DROP_LEVEL_THRESH && _s.support === 'support' && _s.level > 1) {
      _s.level   = _s.level - 1;
      _s.mode    = LEVEL_MODE[_s.level - 1];
      _s.support = LEVEL_SUPPORT[_s.level - 1];
      action = 'drop_level';
      msg    = 'Let\'s reinforce the last skill before moving on.';
      _s.streak = _s.levelAttempts = _s.levelCorrect = _s.consecWrong = 0;
      return _result(action, msg);
    }

    // ── Drop support ─────────────────────────────────────────────
    // Drops the support state to 'support' (opens Study Bench) without
    // changing the level. Only fires when not already at 'support'.
    if (_s.consecWrong >= DROP_SUPPORT_THRESH && _s.support !== 'support') {
      _s.support = 'support';
      action = 'drop_support';
      msg    = 'Study Bench opened — check the hints and try again.';
      return _result(action, msg);
    }

    // ── Hold ─────────────────────────────────────────────────────
    const remaining = ADVANCE_STREAK - _s.streak;
    msg = remaining === 1
      ? 'One more clean answer to level up.'
      : `${remaining} more to level up.`;
    return _result('hold', msg);
  }

  function _result(action, coachMsg) {
    return { action, newLevel: _s.level, newMode: _s.mode, newSupport: _s.support, coachMsg };
  }

  function _advanceMsg(_from, to) {
    const msgs = {
      3:  'Reading skills locked. Now Spot the features on the graph.',
      5:  'Graph reading solid. Time to Convert between forms.',
      7:  'Converting clean. Now Build equations from scratch.',
      9:  'Builder skills complete. Welcome to Regents Transfer.',
      11: 'Level 10 cleared. Championship mode.',
    };
    return msgs[to] || `Level ${to} unlocked.`;
  }


  // ── Public: getNextScenario ───────────────────────────────────

  /**
   * Selects the best available scenario for the current state.
   *
   * Priority order:
   *   1. Exact mode + exact level, not recently seen
   *   2. Exact mode + exact level (allow repeat)
   *   3. Exact mode + adjacent level (±1), not recently seen
   *   4. Any scenario at current level
   *   5. Absolute fallback: first scenario in array
   */
  function getNextScenario() {
    const all = (QBApp.scenarios || []);
    if (all.length === 0) return null;

    const seen   = new Set(_s.seenIds);
    const mode   = _s.mode;
    const level  = _s.level;

    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const filter = (m, l, excl) => all.filter(s =>
      s.mode === m && s.level === l && (!excl || !seen.has(s.id))
    );

    let pool =
      filter(mode, level, true)  ||
      (filter(mode, level, true).length  === 0 && filter(mode, level, false)) ||
      all.filter(s => s.mode === mode && Math.abs(s.level - level) === 1 && !seen.has(s.id)) ||
      all.filter(s => s.level === level);

    // Re-evaluate — the short-circuit above doesn't work as expressions, fix:
    pool = filter(mode, level, true);
    if (pool.length === 0) pool = filter(mode, level, false);
    if (pool.length === 0) pool = all.filter(s => s.mode === mode && Math.abs(s.level - level) === 1 && !seen.has(s.id));
    if (pool.length === 0) pool = all.filter(s => s.level === level);
    if (pool.length === 0) pool = all;

    const sc = pick(pool);

    _s.seenIds.push(sc.id);
    if (_s.seenIds.length > SEEN_CAPACITY) _s.seenIds.shift();

    return sc;
  }


  // ── Public: checkRegentsReady ─────────────────────────────────

  /**
   * Returns true when the student satisfies all mastery conditions:
   *   - Current level ≥ 10 in regents mode
   *   - Every tracked skill has ≥ 4 of last 5 attempts correct
   *   - Fewer than 3 misconception entries in the last 10 log entries
   */
  function checkRegentsReady() {
    if (_s.level < 10 || _s.mode !== 'regents') return false;

    const recentMisc = _s.misconceptionLog.slice(-10).filter(e => e.misconception).length;
    if (recentMisc >= 3) return false;

    const skillKeys = Object.keys(_s.skills);
    if (skillKeys.length < 4) return false;  // not enough skills sampled yet

    return skillKeys.every(key => {
      const sk = _s.skills[key];
      if (sk.lastFive.length < 3) return true;  // insufficient data — don't penalise
      return sk.lastFive.filter(Boolean).length >= sk.lastFive.length - 1;
    });
  }


  // ── Public: saveProgress / loadProgress ──────────────────────

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_s));
      return true;
    } catch (_) { return false; }
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.schemaVersion !== _defaultState().schemaVersion) return false;
      _s = parsed;
      return true;
    } catch (_) { return false; }
  }

  function resetProgress() {
    _s = _defaultState();
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
  }


  // ── Public: getProgressSummary ────────────────────────────────

  /**
   * Returns a plain serialisable object for display or CSV/JSON export.
   * Safe to JSON.stringify — no functions or circular refs.
   */
  function getProgressSummary() {
    const elapsedMin = Math.round((Date.now() - _s.sessionStart) / 60000);
    const accuracy   = _s.totalAttempts > 0
      ? Math.round((_s.totalCorrect / _s.totalAttempts) * 100)
      : 0;

    // Weakest skill by accuracy (min 3 attempts to qualify)
    let hardestSkill = 'none yet';
    let worstRate    = 1.1;
    Object.entries(_s.skills).forEach(([key, sk]) => {
      if (sk.attempts >= 3) {
        const rate = sk.correct / sk.attempts;
        if (rate < worstRate) { worstRate = rate; hardestSkill = key; }
      }
    });

    // Top 3 misconception types by frequency
    const miscFreq = {};
    _s.misconceptionLog.forEach(({ misconception }) => {
      if (misconception) miscFreq[misconception] = (miscFreq[misconception] || 0) + 1;
    });
    const topMisconceptions = Object.entries(miscFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([key, count]) => ({ key, count }));

    // Skill breakdown table
    const skillBreakdown = {};
    Object.entries(_s.skills).forEach(([key, sk]) => {
      skillBreakdown[key] = {
        attempts: sk.attempts,
        correct:  sk.correct,
        accuracy: sk.attempts > 0 ? Math.round((sk.correct / sk.attempts) * 100) : 0,
      };
    });

    return {
      level:            _s.level,
      mode:             _s.mode,
      support:          _s.support,
      currentStreak:    _s.streak,
      totalAttempts:    _s.totalAttempts,
      totalCorrect:     _s.totalCorrect,
      accuracyPct:      accuracy,
      sessionMinutes:   elapsedMin,
      hardestSkill,
      topMisconceptions,
      skillBreakdown,
      regentsReady:     checkRegentsReady(),
      generatedAt:      new Date().toISOString(),
    };
  }


  // ── Public: getCurrentState ───────────────────────────────────

  /** Convenience snapshot for uiController.setLevel / setMode calls. */
  function getCurrentState() {
    return { mode: _s.mode, level: _s.level, support: _s.support };
  }


  // ── Public API ────────────────────────────────────────────────

  return {
    evaluateAttempt,
    recordHintUsed,
    getNextScenario,
    checkRegentsReady,
    saveProgress,
    loadProgress,
    resetProgress,
    getProgressSummary,
    getCurrentState,
  };

})();


// ============================================================
// MODULE: accessibilityController
//
// Owns all user-facing accessibility preferences:
//   - High-contrast mode   → .qb-high-contrast on <html>
//   - Reduced motion       → .qb-reduced-motion on <html>
//   - Audio on/off         → consulted by feedbackEngine
//   - Glossary visibility  → shows/hides #qb-glossary-panel
//   - Language             → 'en' | 'es' (used by glossary display)
//   - speakText(str)       → Web Speech API, degrades gracefully
//
// All preferences are persisted to localStorage under STORAGE_KEY.
// init() must be called once before any toggle methods; QBApp.init
// calls it during boot, before the first scenario loads.
// ============================================================

QBApp.accessibilityController = (() => {

  const STORAGE_KEY = 'QBApp_a11y_v1';

  // ── Default preferences ───────────────────────────────────────

  function _defaults() {
    return {
      highContrast:    false,
      reducedMotion:   false,   // false = follow OS matchMedia default
      audioEnabled:    true,
      glossaryVisible: false,
      language:        'en',
    };
  }

  let _p = _defaults();

  // ── Persistence ───────────────────────────────────────────────

  function _save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(_p)); } catch (_) {}
  }

  function _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      // Merge stored values over defaults so new keys always have a value
      _p = Object.assign(_defaults(), parsed);
    } catch (_) {}
  }

  // ── DOM helpers ───────────────────────────────────────────────

  function _toggleClass(cls, on) {
    document.documentElement.classList.toggle(cls, on);
  }

  // ── High-contrast mode ────────────────────────────────────────

  /**
   * setHighContrast(on)
   *
   * Adds/removes .qb-high-contrast from <html>.
   * CSS uses this class to swap --color-* custom properties to
   * a WCAG-AA compliant high-contrast palette.
   */
  function setHighContrast(on) {
    _p.highContrast = Boolean(on);
    _toggleClass('qb-high-contrast', _p.highContrast);
    _save();
  }

  // ── Reduced-motion mode ───────────────────────────────────────

  /**
   * setReducedMotion(on)
   *
   * Adds/removes .qb-reduced-motion from <html>.
   * All CSS animations and transitions key off this class.
   * feedbackEngine reads isReducedMotion() before triggering rAF
   * animations so they are suppressed without touching graphRenderer.
   */
  function setReducedMotion(on) {
    _p.reducedMotion = Boolean(on);
    _toggleClass('qb-reduced-motion', _p.reducedMotion);
    _save();
  }

  /**
   * isReducedMotion()
   *
   * Returns true if the user has opted in OR the OS preference is set.
   * This is the single source of truth for animation suppression.
   */
  function isReducedMotion() {
    return _p.reducedMotion ||
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  }

  // ── Audio toggle ──────────────────────────────────────────────

  function setAudioEnabled(on) {
    _p.audioEnabled = Boolean(on);
    _save();
  }

  function isAudioEnabled() {
    return _p.audioEnabled;
  }

  // ── Glossary visibility ───────────────────────────────────────

  /**
   * setGlossaryVisible(on)
   *
   * Shows or hides #qb-glossary-panel (if it exists in the DOM).
   * The panel is expected to be a sibling of qb-support-panel,
   * populated by the glossary module on first open.
   */
  function setGlossaryVisible(on) {
    _p.glossaryVisible = Boolean(on);
    const panel = document.getElementById('qb-glossary-panel');
    if (panel) {
      panel.hidden = !_p.glossaryVisible;
      panel.setAttribute('aria-hidden', String(!_p.glossaryVisible));
    }
    _save();
  }

  // ── Language ──────────────────────────────────────────────────

  function setLanguage(lang) {
    if (lang !== 'en' && lang !== 'es') return;
    _p.language = lang;
    document.documentElement.setAttribute('lang', lang);
    _save();
  }

  function getLanguage() { return _p.language; }

  // ── Web Speech API ────────────────────────────────────────────

  /**
   * speakText(text)
   *
   * Reads text aloud using the Web Speech API.
   * No-ops gracefully when:
   *   - The API is unavailable (older browsers, some Chromebooks)
   *   - Audio is disabled in preferences
   *   - An empty string is passed
   *
   * Cancels any in-progress utterance before speaking so rapid
   * successive calls don't queue up indefinitely.
   */
  function speakText(text) {
    if (!text || !_p.audioEnabled) return;
    const synth = window.speechSynthesis;
    if (!synth) return;

    synth.cancel();   // stop any in-progress speech

    const utt  = new SpeechSynthesisUtterance(text);
    utt.lang   = _p.language === 'es' ? 'es-US' : 'en-US';
    utt.rate   = 0.92;
    utt.pitch  = 1.0;
    synth.speak(utt);
  }

  // ── Preferences snapshot ──────────────────────────────────────

  function getPrefs() { return { ..._p }; }

  // ── Init ──────────────────────────────────────────────────────

  /**
   * init()
   *
   * Loads stored preferences and applies them to the DOM.
   * Call once during app boot before the first scenario renders.
   */
  function init() {
    _load();
    setHighContrast(_p.highContrast);

    // Apply stored reduced-motion preference; OS preference is always
    // respected via isReducedMotion() without permanently storing it.
    setReducedMotion(_p.reducedMotion);

    // Apply stored language
    document.documentElement.setAttribute('lang', _p.language);

    // Glossary panel initial state
    setGlossaryVisible(_p.glossaryVisible);
  }

  // ── Public API ────────────────────────────────────────────────

  return {
    init,
    setHighContrast,
    setReducedMotion,
    isReducedMotion,
    setAudioEnabled,
    isAudioEnabled,
    setGlossaryVisible,
    setLanguage,
    getLanguage,
    speakText,
    getPrefs,
  };

})();


// ============================================================
// MODULE: feedbackEngine
//
// Coordinates the full response to a student attempt:
//   1. Selects a basketball-flavored feedback message
//   2. Calls uiController.showFeedback() with the enhanced result
//   3. Highlights the relevant graph feature
//   4. Triggers the appropriate ball animation
//   5. Plays a Web-Audio-API tone (no external files)
//
// Public API:
//   playFeedback(validationResult, scenario, context?)
//     validationResult — { correct, misconception, feedback } from validationEngine
//     scenario         — current scenario object (for coeffs + targetSkill)
//     context          — optional { streak, hintsUsed, action }
//                        action: 'advance' | 'hold' | 'drop_support' | 'drop_level'
//
// Audio respects QBApp.accessibilityController.isAudioEnabled() and
// QBApp.accessibilityController.isReducedMotion() when those are available.
// ============================================================

QBApp.feedbackEngine = (() => {

  // ── Message banks ─────────────────────────────────────────────

  const MSG = {
    correct: {
      // No hints used — clean makes
      clean: [
        'Nothing but net.',
        'Swish.',
        'Money.',
        'Splash.',
        'Buckets.',
        'Right on the money.',
      ],
      // Used at least one hint
      withHints: [
        'Good — you used your steps.',
        'Right answer. Own it next time without the hints.',
        'You got there. Build on it.',
        'Correct. Now try to see it without the scaffold.',
      ],
      // Streak bonuses (shown when streak reaches these thresholds)
      streak2: [
        'Back-to-back. You\'re dialed in.',
        'Two straight. Stay locked.',
        'On a run.',
      ],
      streak3: [
        'Three in a row — heating up.',
        'On fire. Keep the streak alive.',
        'Can\'t miss right now.',
      ],
    },
    incorrect: {
      // Generic misses
      general: [
        'Brick. Look at the math.',
        'Airball — not quite.',
        'Off the glass.',
        'Foul shot. Reset and try again.',
        'Clank. Check your work.',
      ],
      // Misconception-specific overrides (keyed by misconception code)
      misconception: {
        SIGN_ERROR:            'Sign error — watch your negatives.',
        VERTEX_X_SIGN:         'Vertex x = −b ÷ 2a. Check the sign.',
        IGNORED_LEADING_COEFF: 'The leading coefficient a matters here.',
        ARITHMETIC:            'The setup is right — recheck the arithmetic.',
        WRONG_FORM:            'Wrong form. Re-read what the question is asking for.',
        OFF_BY_ONE:            'Close — off by one. Check your last step.',
      },
    },
    levelUp: [
      'Level up. You earned it.',
      'Next level unlocked. Run it back.',
      'Balling out. On to the next.',
      'Locked in. Level cleared.',
    ],
    dropLevel: [
      'Let\'s rebuild. Take your time.',
      'Back to basics — lock it in.',
      'Slow it down. Fundamentals first.',
    ],
  };

  // ── Message selector ──────────────────────────────────────────

  function _pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function _selectMessage(validationResult, context = {}) {
    const { correct, misconception } = validationResult;
    const { streak = 0, hintsUsed = 0, action = 'hold' } = context;

    if (!correct) {
      // Misconception-specific message takes priority
      const override = misconception && MSG.incorrect.misconception[misconception];
      return override || _pick(MSG.incorrect.general);
    }

    // Correct path — check action first for level transitions
    if (action === 'advance') return _pick(MSG.levelUp);
    if (action === 'drop_level') return _pick(MSG.dropLevel);  // shouldn't happen on correct

    // Streak bonus
    if (hintsUsed === 0 && streak >= 3) return _pick(MSG.correct.streak3);
    if (hintsUsed === 0 && streak === 2) return _pick(MSG.correct.streak2);

    // Hints used?
    if (hintsUsed > 0) return _pick(MSG.correct.withHints);

    return _pick(MSG.correct.clean);
  }

  // ── Feature highlight map ─────────────────────────────────────
  //
  // Maps scenario.targetSkill → graphRenderer feature name
  // (null means no graph feature to highlight for that skill).

  const TARGET_TO_FEATURE = {
    yIntercept:       'yIntercept',
    root:             'roots',
    vertex_x:         'vertex',
    vertex_y:         'vertex',
    axis:             'axis',
    openingDirection: null,
    discriminant:     'roots',
    equivalentForm:   null,
  };

  // ── Animation trigger ─────────────────────────────────────────

  function _triggerAnimation(scenario) {
    if (!scenario || !scenario.coeffs) return;
    const gr = QBApp.graphRenderer;
    const a11y = (typeof QBApp.accessibilityController !== 'undefined')
      ? QBApp.accessibilityController
      : null;

    if (a11y && a11y.isReducedMotion()) return;

    const features = QBApp.quadraticModel.computeFeatures(scenario.coeffs);
    const a        = scenario.coeffs[0];

    if (a < 0) {
      // Opens down → shot arc rising to a peak (vertex = maximum)
      gr.animateBallArc(scenario.coeffs, 2000, null);
    } else {
      // Opens up → bounce pass (vertex = minimum = floor contact)
      const bounceX = features.vertex.x;
      const startX  = features.hasRealRoots && features.roots.length >= 2
        ? features.roots[0]
        : bounceX - 4;
      const endX    = features.hasRealRoots && features.roots.length >= 2
        ? features.roots[1]
        : bounceX + 4;
      gr.animateBouncePass(startX, bounceX, endX, 1600);
    }
  }

  // ── Web Audio API tone generator ──────────────────────────────
  //
  // AudioContext is created lazily on the first user gesture so we
  // stay within browser autoplay policy. All tones are synthesised
  // programmatically — no external files or CDN.

  let _audioCtx = null;

  function _getAudioCtx() {
    if (_audioCtx && _audioCtx.state !== 'closed') return _audioCtx;
    const Ctor = window.AudioContext || window['webkitAudioContext'];
    if (!Ctor) return null;
    _audioCtx = new Ctor();
    return _audioCtx;
  }

  function _tone(ctx, freq, startTime, dur, gain = 0.28, type = 'sine') {
    const osc  = ctx.createOscillator();
    const amp  = ctx.createGain();
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    amp.gain.setValueAtTime(gain, startTime);
    amp.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.05);
  }

  function _playSuccess(ctx) {
    const t = ctx.currentTime;
    // C5 → E5 → G5 ascending arpeggio
    _tone(ctx, 523.25, t,        0.18);
    _tone(ctx, 659.25, t + 0.11, 0.18);
    _tone(ctx, 783.99, t + 0.22, 0.28);
  }

  function _playMiss(ctx) {
    const t = ctx.currentTime;
    // Descending two-note thud
    _tone(ctx, 233.08, t,        0.14, 0.22, 'sawtooth');
    _tone(ctx, 196.00, t + 0.13, 0.22, 0.12, 'sawtooth');
  }

  function _playLevelUp(ctx) {
    const t = ctx.currentTime;
    // Ascending triad + octave leap
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
      _tone(ctx, f, t + i * 0.10, 0.22, 0.32);
    });
  }

  function _playAudio(correct, action) {
    const a11y = (typeof QBApp.accessibilityController !== 'undefined')
      ? QBApp.accessibilityController
      : null;
    if (a11y && !a11y.isAudioEnabled()) return;

    const ctx = _getAudioCtx();
    if (!ctx) return;

    // Resume suspended context (Chrome autoplay policy)
    const play = () => {
      if (action === 'advance') { _playLevelUp(ctx); return; }
      if (correct)              { _playSuccess(ctx);  return; }
      _playMiss(ctx);
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(play).catch(() => {});
    } else {
      play();
    }
  }

  // ── Public API ────────────────────────────────────────────────

  /**
   * playFeedback(validationResult, scenario, context)
   *
   * Orchestrates the full feedback cycle for one attempt.
   * Call this instead of uiController.showFeedback() directly.
   *
   * @param {{ correct, misconception, feedback }} validationResult
   * @param {Object}  scenario  — current scenario object
   * @param {Object}  [context] — { streak, hintsUsed, action }
   */
  function playFeedback(validationResult, scenario, context = {}) {
    const { correct } = validationResult;

    // 1. Build basketball-flavored message
    const bballMsg = _selectMessage(validationResult, context);

    // 2. Show feedback in UI (override the raw validation message)
    QBApp.uiController.showFeedback({
      ...validationResult,
      feedback: bballMsg,
    });

    // 3. Graph highlighting
    QBApp.graphRenderer.clearHighlights();
    if (correct && scenario && scenario.targetSkill) {
      const feat = TARGET_TO_FEATURE[scenario.targetSkill];
      if (feat) QBApp.graphRenderer.highlightFeature(feat, true);
    }

    // 4. Ball animation (correct answers only)
    if (correct) {
      _triggerAnimation(scenario);
    }

    // 5. Audio tone
    _playAudio(correct, context.action);
  }

  return { playFeedback };

})();


// ============================================================
// MODULE: QBApp.init
//
// Main app initializer. Wires all six modules together after
// DOMContentLoaded. This is the only place that knows about
// the full data flow:
//
//   progressionEngine → getNextScenario()
//     → quadraticModel.computeFeatures(coeffs)
//     → graphRenderer  (draw parabola + features)
//     → uiController.renderTask(scenario, features)
//
//   submit button
//     → _collectAnswers() → validationEngine
//     → progressionEngine.evaluateAttempt()
//     → uiController.showFeedback()
//     → _updateCoachMsg(coachMsg)
//     → progressionEngine.saveProgress()
//
//   next button
//     → progressionEngine.getNextScenario() → cycle above
//
//   hint button
//     → uiController.escalateHint()
//     → progressionEngine.recordHintUsed()
//
// Dependencies (loaded before this script):
//   QBApp.quadraticModel, QBApp.validationEngine,
//   QBApp.graphRenderer,  QBApp.uiController,
//   QBApp.progressionEngine, QBApp.scenarios (scenarios.js)
// ============================================================

QBApp.init = (() => {

  // ── Private state ─────────────────────────────────────────────
  let _currentScenario  = null;  // scenario object currently displayed
  let _currentFeatures  = null;  // computeFeatures() result for it
  let _hintIndexShown   = -1;    // last hint index passed to escalateHint()

  // ── Helpers ───────────────────────────────────────────────────

  /**
   * Computes quadratic features from scenario.coeffs and draws the
   * full parabola graph (curve + all landmarks).
   */
  function _renderGraph(scenario) {
    const features = QBApp.quadraticModel.computeFeatures(scenario.coeffs);

    QBApp.graphRenderer.drawParabola(scenario.coeffs);

    if (features.hasRealRoots && features.roots.length) {
      QBApp.graphRenderer.drawXIntercepts(features.roots);
    }
    QBApp.graphRenderer.drawYIntercept(features.yIntercept);
    QBApp.graphRenderer.drawVertex(features.vertex, features.openingDirection);
    QBApp.graphRenderer.drawAxisOfSymmetry(features.axis);

    return features;
  }

  /**
   * Loads a scenario: compute features, update graph, render task card,
   * update header badges.
   */
  function _loadScenario(scenario) {
    if (!scenario) return;
    _currentScenario = scenario;
    _currentFeatures = _renderGraph(scenario);
    _hintIndexShown  = -1;
    QBApp.uiController.renderTask(scenario, _currentFeatures);

    const state = QBApp.progressionEngine.getCurrentState();
    QBApp.uiController.setMode(state.mode);
    QBApp.uiController.setLevel(state.level, state.support);
  }

  /**
   * Collects all input values from the DOM for the current scenario.
   * Returns an array of { def, studentValue } objects.
   */
  function _collectAnswers() {
    if (!_currentScenario) return [];
    return (_currentScenario.inputs || []).map(def => {
      const el = document.getElementById(def.id);
      const studentValue = el ? el.value.trim() : '';
      return { def, studentValue };
    });
  }

  /**
   * Validates all collected answers using validationEngine.
   * For 'equivalentForm' inputs, groups by formPart and validates
   * the three coefficients together.
   *
   * Returns a combined { correct, misconception, feedback } result.
   */
  function _validateAnswers(collected) {
    const ve = QBApp.validationEngine;
    const features = _currentFeatures;

    // Separate equivalentForm inputs from feature inputs
    const eqInputs   = collected.filter(r => r.def.validateAs === 'equivalentForm');
    const featInputs = collected.filter(r => r.def.validateAs !== 'equivalentForm');

    const results = [];

    // ── Feature-type inputs ──────────────────────────────────────
    featInputs.forEach(({ def, studentValue }) => {
      const parsed = def.type === 'number' ? parseFloat(studentValue) : studentValue;
      results.push(ve.validateFeature(parsed, def.correctValue, def.validateAs, features));
    });

    // ── equivalentForm inputs (coefficient entry) ────────────────
    if (eqInputs.length > 0) {
      // Build student and correct coefficient arrays [a, b, c]
      const studentCoeffs = [0, 0, 0];
      const correctCoeffs = [0, 0, 0];
      const partIndex = { a: 0, b: 1, c: 2 };

      eqInputs.forEach(({ def, studentValue }) => {
        const idx = partIndex[def.formPart];
        if (idx !== undefined) {
          studentCoeffs[idx] = parseFloat(studentValue);
          correctCoeffs[idx] = typeof def.correctValue === 'number'
            ? def.correctValue
            : parseFloat(def.correctValue);
        }
      });

      results.push(ve.validateEquivalentForm(studentCoeffs, correctCoeffs));
    }

    // ── Merge: all must be correct ───────────────────────────────
    const allCorrect = results.every(r => r.correct);
    if (allCorrect) {
      return { correct: true, misconception: null, feedback: 'Correct! Nice work.' };
    }

    // Return the first wrong result's feedback (most meaningful to show)
    const firstWrong = results.find(r => !r.correct);
    return firstWrong || { correct: false, misconception: null, feedback: 'Check your answer and try again.' };
  }

  /**
   * Updates the coach message div with a string.
   */
  function _updateCoachMsg(msg) {
    const el = document.getElementById('qb-coach-msg');
    if (el) el.textContent = msg || '';
  }

  /**
   * Handles a submit action: validate → evaluate → feedback → save.
   */
  function _onSubmit() {
    if (!_currentScenario) return;

    const collected        = _collectAnswers();
    const validationResult = _validateAnswers(collected);

    // Progression decision (needed before feedback so we know if level-up)
    const evalResult = QBApp.progressionEngine.evaluateAttempt(
      validationResult,
      { featureType: _currentScenario.targetSkill }
    );

    // Build context for feedbackEngine (streak, hints, action)
    const summary = QBApp.progressionEngine.getProgressSummary();
    const feedCtx = {
      streak:    summary.currentStreak,
      hintsUsed: _hintIndexShown + 1,   // -1 means none shown → 0
      action:    evalResult.action,
    };

    // feedbackEngine coordinates: message selection, uiController.showFeedback,
    // graph highlighting, ball animation, and audio tone.
    QBApp.feedbackEngine.playFeedback(validationResult, _currentScenario, feedCtx);

    // Coach message from progression engine (level-up / drop announcements)
    if (evalResult.coachMsg) _updateCoachMsg(evalResult.coachMsg);

    // Speak coach message if speech is available
    if (evalResult.coachMsg) {
      QBApp.accessibilityController.speakText(evalResult.coachMsg);
    }

    // Sync header badges if level/mode changed
    QBApp.uiController.setMode(evalResult.newMode);
    QBApp.uiController.setLevel(evalResult.newLevel, evalResult.newSupport);

    // Persist after every attempt
    QBApp.progressionEngine.saveProgress();
  }

  /**
   * Handles the Next Question button: fetch next scenario and load it.
   */
  function _onNext() {
    _updateCoachMsg('');
    const next = QBApp.progressionEngine.getNextScenario();
    _loadScenario(next);
  }

  /**
   * Handles the hint reveal button: escalate one step and tell the
   * progression engine a hint was consumed.
   */
  function _onHintReveal() {
    const steps = (_currentScenario && _currentScenario.hints && _currentScenario.hints.steps) || [];
    const next  = _hintIndexShown + 1;
    if (next >= steps.length) return;   // no more hints to reveal
    _hintIndexShown = next;
    QBApp.uiController.escalateHint(_hintIndexShown);
    QBApp.progressionEngine.recordHintUsed();
  }

  /**
   * Wires all DOM event listeners. Called once after DOMContentLoaded.
   */
  function _wireEvents() {
    const submitBtn     = document.getElementById('qb-submit-btn');
    const nextBtn       = document.getElementById('qb-next-btn');
    const hintRevealBtn = document.getElementById('qb-hint-reveal-btn');
    const supportToggle = document.getElementById('qb-support-toggle');
    const settingsBtn   = document.getElementById('qb-settings-btn');

    if (submitBtn)     submitBtn.addEventListener('click', _onSubmit);
    if (nextBtn)       nextBtn.addEventListener('click', _onNext);
    if (hintRevealBtn) hintRevealBtn.addEventListener('click', _onHintReveal);

    // Support panel toggle
    if (supportToggle) {
      supportToggle.addEventListener('click', () => {
        QBApp.uiController.toggleSupportPanel();
      });
    }

    // Settings button: surfaces a simple reset confirmation
    if (settingsBtn) {
      settingsBtn.addEventListener('click', _onSettings);
    }

    // Allow Enter key in any answer input to trigger Submit
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        const active = document.activeElement;
        const isInput = active &&
          (active.tagName === 'INPUT' || active.tagName === 'SELECT');
        if (isInput) {
          e.preventDefault();
          _onSubmit();
        }
      }
    });
  }

  /**
   * Minimal settings panel: offers progress reset.
   */
  function _onSettings() {
    const confirmed = window.confirm(
      'Reset all progress and start from Level 1?\n\nThis cannot be undone.'
    );
    if (!confirmed) return;

    QBApp.progressionEngine.resetProgress();
    _updateCoachMsg('Progress reset. Starting fresh!');

    const state = QBApp.progressionEngine.getCurrentState();
    QBApp.uiController.setMode(state.mode);
    QBApp.uiController.setLevel(state.level, state.support);

    const next = QBApp.progressionEngine.getNextScenario();
    _loadScenario(next);
  }

  // ── Entry point ───────────────────────────────────────────────

  function _boot() {
    // 1. Accessibility preferences (must come first — may add classes to <html>
    //    before any render, so CSS is correct from the first paint)
    QBApp.accessibilityController.init();

    // 2. Restore persisted progress (no-op on first visit)
    QBApp.progressionEngine.loadProgress();

    // 3. Init graph canvas
    const container = document.getElementById('qb-graph-container');
    if (container) {
      QBApp.graphRenderer.init(container);
    }

    // 4. Sync header badges from persisted state
    const state = QBApp.progressionEngine.getCurrentState();
    QBApp.uiController.setMode(state.mode);
    QBApp.uiController.setLevel(state.level, state.support);

    // 4. Wire all button/key events
    _wireEvents();

    // 5. Load first scenario
    const first = QBApp.progressionEngine.getNextScenario();
    if (first) {
      _loadScenario(first);
    } else {
      const q = document.getElementById('qb-question');
      if (q) q.textContent = 'No scenarios found. Check that scenarios.js is loaded.';
    }
  }

  // Bootstrap as soon as the DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _boot);
  } else {
    _boot();
  }

  // ── Public API (dev console helpers) ─────────────────────────
  return {
    loadScenario:       _loadScenario,
    getProgressSummary: () => QBApp.progressionEngine.getProgressSummary(),
    resetProgress:      () => { QBApp.progressionEngine.resetProgress(); _onNext(); },
  };

})();
