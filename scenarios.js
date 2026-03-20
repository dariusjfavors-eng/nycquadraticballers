// ============================================================
// NYC QUADRATIC BALLERS — scenarios.js
//
// 36 scenarios: 3 per level across 12 levels.
// Every quadratic is mathematically correct.
// Basketball context is load-bearing — features map directly
// to game events (release height, peak, landing, bounce point).
//
// Full scenario contract:
// {
//   id:       string              — unique key
//   mode:     'learn'|'spot'|'convert'|'build'|'regents'
//   phase:    1|2|3              — Phase 1=Lv1-4, 2=Lv5-8, 3=Lv9-12
//   level:    1-12
//   title:    string
//   skill:    string             — header label in UI
//   story:    string             — basketball narrative (math-grounded)
//   prompt:   string             — question text
//   coeffs:   [a, b, c]         — standard-form ground truth
//   forms: {
//     standard: string,          — y = ax² + bx + c display string
//     vertex?:  string,
//     factored?: string,
//   },
//   correctFeatures: {           — from quadraticModel.computeFeatures
//     roots?:            number[]
//     yIntercept:        number
//     vertex:            {x, y}
//     axis:              number
//     openingDirection:  'up'|'down'
//     discriminant:      number
//   },
//   targetSkill:  string         — primary featureType for progressionEngine
//   inputs: Array<{
//     id:           string
//     label:        string
//     type:         'number'|'text'|'select'
//     validateAs:   featureType string | 'equivalentForm'
//     correctValue: number|string
//     formPart?:    'a'|'b'|'c'  — only for validateAs:'equivalentForm'
//     options?:     Array<{value, label}>
//     placeholder?: string
//   }>,
//   hints: { plain: string, steps: string[] },
//   vocabulary: Array<{term, def}>,
//   workedExample: {title, steps[]} | null,
// }
//
// validateAs key reference (maps to validationEngine.validateFeature):
//   'yIntercept'       — the y-value at x = 0
//   'root'             — one x-intercept (one input per root)
//   'vertex_x'         — vertex x-coordinate
//   'vertex_y'         — vertex y-coordinate
//   'axis'             — axis of symmetry x-value
//   'openingDirection' — 'up' or 'down'
//   'discriminant'     — b² − 4ac
//   'equivalentForm'   — coefficient entry; formPart identifies a/b/c
// ============================================================

'use strict';

QBApp.scenarios = [

  // ════════════════════════════════════════════════════════════
  // LEVEL 1 — Learn / Support / Phase 1
  // Read features directly from standard form. No computation.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L01-A', mode: 'learn', phase: 1, level: 1,
    title: 'Release Height', skill: 'Reading Standard Form',
    story: 'MJ is at the free-throw line. His shot follows h = \u2212x\u00B2 + 8x + 9, where h is height in feet and x is horizontal distance. The constant tells you how high the ball was when it left his hands.',
    prompt: 'Using h = \u2212x\u00B2 + 8x + 9, what is the height of the ball when it leaves MJ\u2019s hands (at x = 0)?',
    coeffs: [-1, 8, 9],
    forms: {
      standard: 'h = \u2212x\u00B2 + 8x + 9',
    },
    correctFeatures: {
      roots: [-1, 9], yIntercept: 9,
      vertex: { x: 4, y: 25 }, axis: 4,
      openingDirection: 'down', discriminant: 100,
    },
    targetSkill: 'yIntercept',
    inputs: [
      { id: 'yint', label: 'Height at release (feet)', type: 'number',
        validateAs: 'yIntercept', correctValue: 9, placeholder: 'e.g. 9' },
    ],
    hints: {
      plain: 'Plug x = 0 into the equation. Everything with x in it disappears.',
      steps: [
        'Substitute x = 0: h = \u2212(0)\u00B2 + 8(0) + 9.',
        'Simplify: h = 0 + 0 + 9.',
        'h = 9. The release height equals c, the constant term.',
      ],
    },
    vocabulary: [
      { term: 'y-intercept', def: 'The output value when the input is 0. In h = ax\u00B2 + bx + c, it always equals c.' },
      { term: 'standard form', def: 'y = ax\u00B2 + bx + c. The three coefficients are a, b, and c.' },
    ],
    workedExample: {
      title: 'Example: h = \u22122x\u00B2 + 6x + 5',
      steps: [
        'Substitute x = 0: h = \u22122(0)\u00B2 + 6(0) + 5.',
        'h = 5. The y-intercept is the constant term c = 5.',
      ],
    },
  },

  {
    id: 'L01-B', mode: 'learn', phase: 1, level: 1,
    title: 'Arc Direction', skill: 'Reading Standard Form',
    story: 'LaVar Ball claims his shot follows h = \u2212x\u00B2 + 6x + 7. The sign of a tells you whether the arc goes up like a rainbow or opens downward like a frown.',
    prompt: 'In h = \u2212x\u00B2 + 6x + 7, does the parabola open up or down?',
    coeffs: [-1, 6, 7],
    forms: { standard: 'h = \u2212x\u00B2 + 6x + 7' },
    correctFeatures: {
      roots: [-1, 7], yIntercept: 7,
      vertex: { x: 3, y: 16 }, axis: 3,
      openingDirection: 'down', discriminant: 64,
    },
    targetSkill: 'openingDirection',
    inputs: [
      { id: 'dir', label: 'Opening direction', type: 'select',
        validateAs: 'openingDirection', correctValue: 'down',
        options: [
          { value: '', label: 'Select\u2026' },
          { value: 'up', label: 'Up' },
          { value: 'down', label: 'Down' },
        ],
      },
    ],
    hints: {
      plain: 'Look at the coefficient in front of x\u00B2 (called a). Its sign decides direction.',
      steps: [
        'Identify a in h = \u2212x\u00B2 + 6x + 7. Here a = \u22121.',
        'Because a < 0, the parabola opens downward.',
        'A shot arc that goes up then comes down matches this shape.',
      ],
    },
    vocabulary: [
      { term: 'leading coefficient (a)', def: 'The number multiplying x\u00B2. If a > 0: opens up. If a < 0: opens down.' },
    ],
    workedExample: {
      title: 'Example: h = 2x\u00B2 \u2212 4x + 1',
      steps: ['a = 2, which is positive.', 'The parabola opens upward.'],
    },
  },

  {
    id: 'L01-C', mode: 'learn', phase: 1, level: 1,
    title: 'Axis of Symmetry', skill: 'Reading Standard Form',
    story: 'LeBron\u2019s post-move arc follows h = \u22122x\u00B2 + 12x. The axis of symmetry tells you the horizontal position of the shot\u2019s peak \u2014 the exact midpoint of the arc.',
    prompt: 'Find the axis of symmetry for h = \u22122x\u00B2 + 12x. Use x = \u2212b \u00F7 (2a).',
    coeffs: [-2, 12, 0],
    forms: { standard: 'h = \u22122x\u00B2 + 12x' },
    correctFeatures: {
      roots: [0, 6], yIntercept: 0,
      vertex: { x: 3, y: 18 }, axis: 3,
      openingDirection: 'down', discriminant: 144,
    },
    targetSkill: 'axis',
    inputs: [
      { id: 'axis', label: 'Axis of symmetry  x =', type: 'number',
        validateAs: 'axis', correctValue: 3, placeholder: 'e.g. 3' },
    ],
    hints: {
      plain: 'Use the formula x = \u2212b / (2a). Identify a and b first.',
      steps: [
        'From h = \u22122x\u00B2 + 12x: a = \u22122, b = 12.',
        'x = \u2212b / (2a) = \u221212 / (2 \u00D7 \u22122) = \u221212 / (\u22124).',
        'x = 3. The arc peaks directly above x = 3.',
      ],
    },
    vocabulary: [
      { term: 'axis of symmetry', def: 'A vertical line x = \u2212b/(2a) that cuts the parabola into two mirror halves.' },
    ],
    workedExample: {
      title: 'Example: h = \u2212x\u00B2 + 4x',
      steps: ['a = \u22121, b = 4.', 'x = \u22124 / (2 \u00D7 \u22121) = \u22124/\u22122 = 2.'],
    },
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 2 — Learn / Support / Phase 1
  // Compute features; arithmetic required.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L02-A', mode: 'learn', phase: 1, level: 2,
    title: 'Peak of the Alley-Oop', skill: 'Finding the Vertex',
    story: 'LeBron lobs the ball on an alley-oop path modeled by h = \u2212x\u00B2 + 4x + 12. Dunk's teammate needs to meet the ball at its highest point \u2014 the vertex.',
    prompt: 'For h = \u2212x\u00B2 + 4x + 12, find the x- and y-coordinates of the vertex (the peak).',
    coeffs: [-1, 4, 12],
    forms: { standard: 'h = \u2212x\u00B2 + 4x + 12' },
    correctFeatures: {
      roots: [-2, 6], yIntercept: 12,
      vertex: { x: 2, y: 16 }, axis: 2,
      openingDirection: 'down', discriminant: 64,
    },
    targetSkill: 'vertex_y',
    inputs: [
      { id: 'vx', label: 'Vertex x-coordinate', type: 'number',
        validateAs: 'vertex_x', correctValue: 2, placeholder: 'e.g. 2' },
      { id: 'vy', label: 'Vertex y-coordinate (peak height)', type: 'number',
        validateAs: 'vertex_y', correctValue: 16, placeholder: 'e.g. 16' },
    ],
    hints: {
      plain: 'Find x = \u2212b/(2a) first, then plug that x back into the equation for y.',
      steps: [
        'a = \u22121, b = 4. Axis: x = \u22124/(2 \u00D7 \u22121) = 2.',
        'Substitute x = 2: h = \u2212(4) + 4(2) + 12 = \u22124 + 8 + 12.',
        'h = 16. The ball peaks at (2, 16).',
      ],
    },
    vocabulary: [
      { term: 'vertex', def: 'The turning point of the parabola. Highest point if a < 0; lowest if a > 0.' },
    ],
    workedExample: {
      title: 'Example: h = \u2212x\u00B2 + 6x + 1',
      steps: ['x = \u22126/(2 \u00D7 \u22121) = 3.', 'h = \u22129 + 18 + 1 = 10.', 'Vertex: (3, 10).'],
    },
  },

  {
    id: 'L02-B', mode: 'learn', phase: 1, level: 2,
    title: 'Bounce Points', skill: 'Finding Roots',
    story: 'The bounce pass LeBron throws follows h = x\u00B2 \u2212 4x \u2212 5. The ball bounces off the floor wherever h = 0. The two roots tell you exactly where it leaves the passer\u2019s hands and where it arrives at the receiver.',
    prompt: 'Find both x-intercepts (roots) of h = x\u00B2 \u2212 4x \u2212 5.',
    coeffs: [1, -4, -5],
    forms: { standard: 'h = x\u00B2 \u2212 4x \u2212 5', factored: 'h = (x \u2212 5)(x + 1)' },
    correctFeatures: {
      roots: [-1, 5], yIntercept: -5,
      vertex: { x: 2, y: -9 }, axis: 2,
      openingDirection: 'up', discriminant: 36,
    },
    targetSkill: 'root',
    inputs: [
      { id: 'r1', label: 'Smaller root', type: 'number',
        validateAs: 'root', correctValue: -1, placeholder: 'e.g. \u22121' },
      { id: 'r2', label: 'Larger root', type: 'number',
        validateAs: 'root', correctValue: 5, placeholder: 'e.g. 5' },
    ],
    hints: {
      plain: 'Factor the equation or use the quadratic formula. The roots are where y = 0.',
      steps: [
        'Find two numbers that multiply to \u22125 and add to \u22124: those are \u22125 and +1.',
        'Factor: (x \u2212 5)(x + 1) = 0.',
        'Set each factor to zero: x = 5 or x = \u22121.',
      ],
    },
    vocabulary: [
      { term: 'roots (zeros)', def: 'Values of x where the parabola crosses the x-axis (where y = 0).' },
      { term: 'zero-product property', def: 'If A \u00B7 B = 0, then A = 0 or B = 0.' },
    ],
    workedExample: {
      title: 'Example: h = x\u00B2 \u2212 3x \u2212 10',
      steps: [
        'Factor: (x \u2212 5)(x + 2) = 0.',
        'x = 5 or x = \u22122.',
      ],
    },
  },

  {
    id: 'L02-C', mode: 'learn', phase: 1, level: 2,
    title: 'Will It Clear the Rim?', skill: 'Computing the Discriminant',
    story: 'MJ\u2019s shot follows h = \u2212x\u00B2 + 6x + 7. The discriminant tells you whether the arc actually crosses h = 0 (the floor) \u2014 and confirms the shot has a real trajectory.',
    prompt: 'Calculate the discriminant of h = \u2212x\u00B2 + 6x + 7. (Discriminant = b\u00B2 \u2212 4ac)',
    coeffs: [-1, 6, 7],
    forms: { standard: 'h = \u2212x\u00B2 + 6x + 7' },
    correctFeatures: {
      roots: [-1, 7], yIntercept: 7,
      vertex: { x: 3, y: 16 }, axis: 3,
      openingDirection: 'down', discriminant: 64,
    },
    targetSkill: 'discriminant',
    inputs: [
      { id: 'disc', label: 'Discriminant value', type: 'number',
        validateAs: 'discriminant', correctValue: 64, placeholder: 'e.g. 64' },
    ],
    hints: {
      plain: 'Identify a, b, c from the equation, then calculate b\u00B2 \u2212 4ac step by step.',
      steps: [
        'a = \u22121, b = 6, c = 7.',
        'b\u00B2 = 36.   4ac = 4(\u22121)(7) = \u221228.',
        'Discriminant = 36 \u2212 (\u221228) = 36 + 28 = 64.',
      ],
    },
    vocabulary: [
      { term: 'discriminant', def: 'b\u00B2 \u2212 4ac. Positive \u2192 two real roots. Zero \u2192 one root. Negative \u2192 no real roots.' },
    ],
    workedExample: {
      title: 'Example: h = \u2212x\u00B2 + 4x + 5',
      steps: ['a=\u22121, b=4, c=5.', 'b\u00B2 \u2212 4ac = 16 \u2212 4(\u22121)(5) = 16 + 20 = 36.'],
    },
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 3 — Spot / On-Level / Phase 1
  // Identify features by reading graph + equation together.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L03-A', mode: 'spot', phase: 1, level: 3,
    title: 'Where Does the Arc Land?', skill: 'Spotting X-Intercepts',
    story: 'LeBron\u2019s game-winner follows h = \u2212x\u00B2 + 6x \u2212 5. The x-intercepts are where the ball is at floor level (h = 0) \u2014 where the arc begins and ends.',
    prompt: 'The graph of h = \u2212x\u00B2 + 6x \u2212 5 is shown. Identify both x-intercepts.',
    coeffs: [-1, 6, -5],
    forms: { standard: 'h = \u2212x\u00B2 + 6x \u2212 5', factored: 'h = \u2212(x \u2212 1)(x \u2212 5)' },
    correctFeatures: {
      roots: [1, 5], yIntercept: -5,
      vertex: { x: 3, y: 4 }, axis: 3,
      openingDirection: 'down', discriminant: 16,
    },
    targetSkill: 'root',
    inputs: [
      { id: 'r1', label: 'Smaller x-intercept', type: 'number',
        validateAs: 'root', correctValue: 1, placeholder: 'e.g. 1' },
      { id: 'r2', label: 'Larger x-intercept', type: 'number',
        validateAs: 'root', correctValue: 5, placeholder: 'e.g. 5' },
    ],
    hints: {
      plain: 'Set h = 0 and factor. Or look at where the graph touches the x-axis on the graph.',
      steps: [
        '0 = \u2212x\u00B2 + 6x \u2212 5. Multiply both sides by \u22121: x\u00B2 \u2212 6x + 5 = 0.',
        'Factor: (x \u2212 1)(x \u2212 5) = 0.',
        'x = 1 or x = 5.',
      ],
    },
    vocabulary: [
      { term: 'x-intercept', def: 'Where the graph crosses the x-axis. At these points, h = 0.' },
    ],
    workedExample: {
      title: 'Example: h = \u2212x\u00B2 + 4x \u2212 3',
      steps: ['0 = x\u00B2 \u2212 4x + 3 = (x\u22121)(x\u22123).', 'Roots: x = 1 and x = 3.'],
    },
  },

  {
    id: 'L03-B', mode: 'spot', phase: 1, level: 3,
    title: 'The Bounce Point', skill: 'Spotting the Vertex',
    story: 'A bounce pass follows h = x\u00B2 \u2212 2x \u2212 8. The vertex is the minimum of this upward parabola \u2014 the lowest point the ball reaches when it touches the floor.',
    prompt: 'Find the vertex of h = x\u00B2 \u2212 2x \u2212 8.',
    coeffs: [1, -2, -8],
    forms: { standard: 'h = x\u00B2 \u2212 2x \u2212 8', factored: 'h = (x \u2212 4)(x + 2)' },
    correctFeatures: {
      roots: [-2, 4], yIntercept: -8,
      vertex: { x: 1, y: -9 }, axis: 1,
      openingDirection: 'up', discriminant: 36,
    },
    targetSkill: 'vertex_y',
    inputs: [
      { id: 'vx', label: 'Vertex x', type: 'number',
        validateAs: 'vertex_x', correctValue: 1, placeholder: 'e.g. 1' },
      { id: 'vy', label: 'Vertex y', type: 'number',
        validateAs: 'vertex_y', correctValue: -9, placeholder: 'e.g. \u22129' },
    ],
    hints: {
      plain: 'x = \u2212b/(2a) gives the x-coordinate of the vertex.',
      steps: [
        'a = 1, b = \u22122. x = \u2212(\u22122)/(2) = 1.',
        'h(1) = 1 \u2212 2 \u2212 8 = \u22129.',
        'Vertex: (1, \u22129).',
      ],
    },
    vocabulary: [
      { term: 'minimum', def: 'The vertex when a > 0. The lowest point on the parabola.' },
    ],
    workedExample: {
      title: 'Example: h = x\u00B2 \u2212 6x + 5',
      steps: ['x = 6/2 = 3.', 'h(3) = 9 \u2212 18 + 5 = \u22124.', 'Vertex: (3, \u22124).'],
    },
  },

  {
    id: 'L03-C', mode: 'spot', phase: 1, level: 3,
    title: 'Release Height, Contested', skill: 'Spotting the Y-Intercept',
    story: 'LaVar\u2019s shot follows h = \u22123x\u00B2 + 6x + 9. A defender has his hand right at x = 0. Reading the y-intercept tells you exactly how high the ball was when it left LaVar\u2019s hand.',
    prompt: 'What is the y-intercept of h = \u22123x\u00B2 + 6x + 9?',
    coeffs: [-3, 6, 9],
    forms: { standard: 'h = \u22123x\u00B2 + 6x + 9', factored: 'h = \u22123(x \u2212 3)(x + 1)' },
    correctFeatures: {
      roots: [-1, 3], yIntercept: 9,
      vertex: { x: 1, y: 12 }, axis: 1,
      openingDirection: 'down', discriminant: 144,
    },
    targetSkill: 'yIntercept',
    inputs: [
      { id: 'yint', label: 'y-intercept', type: 'number',
        validateAs: 'yIntercept', correctValue: 9, placeholder: 'e.g. 9' },
    ],
    hints: {
      plain: 'The y-intercept is c, the constant term in ax\u00B2 + bx + c.',
      steps: [
        'In h = \u22123x\u00B2 + 6x + 9, identify c = 9.',
        'Verify: h(0) = \u22123(0) + 6(0) + 9 = 9.',
      ],
    },
    vocabulary: [
      { term: 'constant term (c)', def: 'The term with no variable. Equals the y-intercept in standard form.' },
    ],
    workedExample: null,
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 4 — Spot / On-Level / Phase 1
  // Multi-feature analysis; includes no-real-roots case.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L04-A', mode: 'spot', phase: 1, level: 4,
    title: 'Two-Point Range', skill: 'Identifying Roots from Graph',
    story: 'A shot-arc coverage map follows h = x\u00B2 + 4x \u2212 12. The two roots mark the left and right edges of the scoring zone on the court.',
    prompt: 'Identify both roots of h = x\u00B2 + 4x \u2212 12.',
    coeffs: [1, 4, -12],
    forms: { standard: 'h = x\u00B2 + 4x \u2212 12', factored: 'h = (x + 6)(x \u2212 2)' },
    correctFeatures: {
      roots: [-6, 2], yIntercept: -12,
      vertex: { x: -2, y: -16 }, axis: -2,
      openingDirection: 'up', discriminant: 64,
    },
    targetSkill: 'root',
    inputs: [
      { id: 'r1', label: 'Smaller root', type: 'number',
        validateAs: 'root', correctValue: -6, placeholder: 'e.g. \u22126' },
      { id: 'r2', label: 'Larger root', type: 'number',
        validateAs: 'root', correctValue: 2, placeholder: 'e.g. 2' },
    ],
    hints: {
      plain: 'Factor the quadratic. Find two numbers that multiply to \u221212 and add to 4.',
      steps: [
        'Need: two numbers \u00D7 = \u221212, + = 4. Those are +6 and \u22122.',
        'Factor: (x + 6)(x \u2212 2) = 0.',
        'x = \u22126 or x = 2.',
      ],
    },
    vocabulary: [
      { term: 'factoring', def: 'Rewriting ax\u00B2 + bx + c as a product of two linear factors.' },
    ],
    workedExample: null,
  },

  {
    id: 'L04-B', mode: 'spot', phase: 1, level: 4,
    title: 'MJ\u2019s Hook Shot Peak', skill: 'Identifying Vertex Y-Value',
    story: 'MJ\u2019s left-hand hook follows h = \u2212x\u00B2 + 2x + 3. You need the maximum height (vertex y-coordinate) to judge if it can clear a 4-foot defender\u2019s reach.',
    prompt: 'What is the maximum height (vertex y-value) of h = \u2212x\u00B2 + 2x + 3?',
    coeffs: [-1, 2, 3],
    forms: { standard: 'h = \u2212x\u00B2 + 2x + 3', factored: 'h = \u2212(x \u2212 3)(x + 1)' },
    correctFeatures: {
      roots: [-1, 3], yIntercept: 3,
      vertex: { x: 1, y: 4 }, axis: 1,
      openingDirection: 'down', discriminant: 16,
    },
    targetSkill: 'vertex_y',
    inputs: [
      { id: 'vy', label: 'Maximum height (vertex y)', type: 'number',
        validateAs: 'vertex_y', correctValue: 4, placeholder: 'e.g. 4' },
    ],
    hints: {
      plain: 'Find x = \u2212b/(2a), then substitute back in.',
      steps: [
        'x = \u22122/(2 \u00D7 \u22121) = 1.',
        'h(1) = \u22121 + 2 + 3 = 4.',
      ],
    },
    vocabulary: [
      { term: 'maximum', def: 'The vertex y-value when a < 0. No point on the parabola is higher.' },
    ],
    workedExample: null,
  },

  {
    id: 'L04-C', mode: 'spot', phase: 1, level: 4,
    title: 'The Shot That Won\u2019t Drop', skill: 'Discriminant and Real Roots',
    story: 'A theoretical shot model gives h = x\u00B2 \u2212 4x + 5. Before graphing, the coaching staff checks the discriminant to see if the arc ever reaches the floor.',
    prompt: 'Calculate the discriminant of h = x\u00B2 \u2212 4x + 5. Does this parabola have real roots?',
    coeffs: [1, -4, 5],
    forms: { standard: 'h = x\u00B2 \u2212 4x + 5' },
    correctFeatures: {
      roots: [], yIntercept: 5,
      vertex: { x: 2, y: 1 }, axis: 2,
      openingDirection: 'up', discriminant: -4,
    },
    targetSkill: 'discriminant',
    inputs: [
      { id: 'disc', label: 'Discriminant', type: 'number',
        validateAs: 'discriminant', correctValue: -4, placeholder: 'e.g. \u22124' },
    ],
    hints: {
      plain: 'b\u00B2 \u2212 4ac. A negative result means no real roots.',
      steps: [
        'a = 1, b = \u22124, c = 5.',
        'b\u00B2 = 16. 4ac = 4(1)(5) = 20.',
        '16 \u2212 20 = \u22124. Negative \u2192 no real x-intercepts.',
      ],
    },
    vocabulary: [
      { term: 'no real roots', def: 'When the discriminant < 0, the parabola never crosses the x-axis.' },
    ],
    workedExample: null,
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 5 — Convert / On-Level / Phase 2
  // Factored form ↔ standard form.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L05-A', mode: 'convert', phase: 2, level: 5,
    title: 'Expand the Arc Formula', skill: 'Factored \u2192 Standard',
    story: 'LeBron\u2019s scout wrote his shot arc in factored form: h = (x \u2212 3)(x + 5). To enter it into the team\u2019s analytics app, LeBron needs it in standard form ax\u00B2 + bx + c.',
    prompt: 'Expand h = (x \u2212 3)(x + 5) into standard form. Find a, b, and c.',
    coeffs: [1, 2, -15],
    forms: { standard: 'h = x\u00B2 + 2x \u2212 15', factored: 'h = (x \u2212 3)(x + 5)' },
    correctFeatures: {
      roots: [-5, 3], yIntercept: -15,
      vertex: { x: -1, y: -16 }, axis: -1,
      openingDirection: 'up', discriminant: 64,
    },
    targetSkill: 'equivalentForm',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue: 1,  placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue: 2,  placeholder: '?' },
      { id: 'c', label: 'c =', type: 'number', validateAs: 'equivalentForm', formPart: 'c', correctValue: -15, placeholder: '?' },
    ],
    hints: {
      plain: 'Use FOIL (or distribute twice). Multiply each term in the first factor by each term in the second.',
      steps: [
        '(x \u2212 3)(x + 5): F = x\u00B2, O = 5x, I = \u22123x, L = \u221215.',
        'Combine: x\u00B2 + (5x \u2212 3x) \u2212 15 = x\u00B2 + 2x \u2212 15.',
        'a = 1, b = 2, c = \u221215.',
      ],
    },
    vocabulary: [
      { term: 'FOIL', def: 'First, Outer, Inner, Last \u2014 method for multiplying two binomials.' },
    ],
    workedExample: {
      title: 'Example: (x \u2212 2)(x + 4)',
      steps: ['F=x\u00B2, O=4x, I=\u22122x, L=\u22128.', 'x\u00B2 + 2x \u2212 8. So a=1, b=2, c=\u22128.'],
    },
  },

  {
    id: 'L05-B', mode: 'convert', phase: 2, level: 5,
    title: 'Double-Speed Shot', skill: 'Factored \u2192 Standard',
    story: 'LaVar launches a shot following h = \u22122(x \u2212 1)(x + 3). The \u22122 means the arc rises twice as steeply as a regular shot. Convert to standard form for the analytics board.',
    prompt: 'Expand h = \u22122(x \u2212 1)(x + 3). Find a, b, and c.',
    coeffs: [-2, -4, 6],
    forms: { standard: 'h = \u22122x\u00B2 \u2212 4x + 6', factored: 'h = \u22122(x \u2212 1)(x + 3)' },
    correctFeatures: {
      roots: [-3, 1], yIntercept: 6,
      vertex: { x: -1, y: 8 }, axis: -1,
      openingDirection: 'down', discriminant: 64,
    },
    targetSkill: 'equivalentForm',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue: -2, placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue: -4, placeholder: '?' },
      { id: 'c', label: 'c =', type: 'number', validateAs: 'equivalentForm', formPart: 'c', correctValue:  6, placeholder: '?' },
    ],
    hints: {
      plain: 'First expand the binomials, then distribute the \u22122.',
      steps: [
        '(x \u2212 1)(x + 3) = x\u00B2 + 3x \u2212 x \u2212 3 = x\u00B2 + 2x \u2212 3.',
        'Multiply by \u22122: \u22122(x\u00B2 + 2x \u2212 3) = \u22122x\u00B2 \u2212 4x + 6.',
        'a = \u22122, b = \u22124, c = 6.',
      ],
    },
    vocabulary: [
      { term: 'distribute', def: 'Multiply a value outside parentheses by each term inside.' },
    ],
    workedExample: null,
  },

  {
    id: 'L05-C', mode: 'convert', phase: 2, level: 5,
    title: 'Find the Landing Spots', skill: 'Standard \u2192 Factored',
    story: 'The analytics board shows LeBron\u2019s shot in standard form: h = x\u00B2 + 2x \u2212 15. To find the landing x-values, the coach needs it factored.',
    prompt: 'Factor h = x\u00B2 + 2x \u2212 15 to find the two roots.',
    coeffs: [1, 2, -15],
    forms: { standard: 'h = x\u00B2 + 2x \u2212 15', factored: 'h = (x + 5)(x \u2212 3)' },
    correctFeatures: {
      roots: [-5, 3], yIntercept: -15,
      vertex: { x: -1, y: -16 }, axis: -1,
      openingDirection: 'up', discriminant: 64,
    },
    targetSkill: 'root',
    inputs: [
      { id: 'r1', label: 'Smaller root', type: 'number',
        validateAs: 'root', correctValue: -5, placeholder: 'e.g. \u22125' },
      { id: 'r2', label: 'Larger root', type: 'number',
        validateAs: 'root', correctValue: 3, placeholder: 'e.g. 3' },
    ],
    hints: {
      plain: 'Find two numbers that multiply to \u221215 and add to +2.',
      steps: [
        'Need: p \u00D7 q = \u221215 and p + q = 2. Try +5 and \u22123: (5)(\u22123) = \u221215, 5 + (\u22123) = 2 \u2713.',
        '(x + 5)(x \u2212 3) = 0.',
        'x = \u22125 or x = 3.',
      ],
    },
    vocabulary: [
      { term: 'factor pair', def: 'Two numbers whose product equals c and whose sum equals b in x\u00B2 + bx + c.' },
    ],
    workedExample: null,
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 6 — Convert / On-Level / Phase 2
  // Vertex form ↔ standard form.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L06-A', mode: 'convert', phase: 2, level: 6,
    title: 'MJ\u2019s Peaked Arc', skill: 'Vertex \u2192 Standard',
    story: 'MJ\u2019s turnaround jumper peaks at exactly x = 3, 4 units high. His shot coach wrote it as h = (x \u2212 3)\u00B2 + 4. Convert to standard form for the scoreboard display.',
    prompt: 'Expand h = (x \u2212 3)\u00B2 + 4. Find a, b, and c.',
    coeffs: [1, -6, 13],
    forms: { standard: 'h = x\u00B2 \u2212 6x + 13', vertex: 'h = (x \u2212 3)\u00B2 + 4' },
    correctFeatures: {
      roots: [], yIntercept: 13,
      vertex: { x: 3, y: 4 }, axis: 3,
      openingDirection: 'up', discriminant: -16,
    },
    targetSkill: 'equivalentForm',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue:  1, placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue: -6, placeholder: '?' },
      { id: 'c', label: 'c =', type: 'number', validateAs: 'equivalentForm', formPart: 'c', correctValue: 13, placeholder: '?' },
    ],
    hints: {
      plain: 'Expand (x \u2212 3)\u00B2 first, then add 4.',
      steps: [
        '(x \u2212 3)\u00B2 = x\u00B2 \u2212 6x + 9.',
        'x\u00B2 \u2212 6x + 9 + 4 = x\u00B2 \u2212 6x + 13.',
        'a = 1, b = \u22126, c = 13.',
      ],
    },
    vocabulary: [
      { term: 'vertex form', def: 'y = a(x \u2212 h)\u00B2 + k. The vertex is at (h, k).' },
    ],
    workedExample: {
      title: 'Example: (x \u2212 2)\u00B2 + 5',
      steps: ['(x\u22122)\u00B2 = x\u00B2\u22124x+4.', 'x\u00B2\u22124x+4+5 = x\u00B2\u22124x+9.'],
    },
  },

  {
    id: 'L06-B', mode: 'convert', phase: 2, level: 6,
    title: 'LeBron\u2019s Power Arc', skill: 'Vertex \u2192 Standard',
    story: 'LeBron\u2019s fadeaway peaks at (2, 9): vertex form h = \u2212(x \u2212 2)\u00B2 + 9. The opening direction tells you it\u2019s a real shot arc that comes down. Convert for the analytics engine.',
    prompt: 'Expand h = \u2212(x \u2212 2)\u00B2 + 9. Find a, b, and c.',
    coeffs: [-1, 4, 5],
    forms: { standard: 'h = \u2212x\u00B2 + 4x + 5', vertex: 'h = \u2212(x \u2212 2)\u00B2 + 9' },
    correctFeatures: {
      roots: [-1, 5], yIntercept: 5,
      vertex: { x: 2, y: 9 }, axis: 2,
      openingDirection: 'down', discriminant: 36,
    },
    targetSkill: 'equivalentForm',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue: -1, placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue:  4, placeholder: '?' },
      { id: 'c', label: 'c =', type: 'number', validateAs: 'equivalentForm', formPart: 'c', correctValue:  5, placeholder: '?' },
    ],
    hints: {
      plain: 'Expand \u2212(x \u2212 2)\u00B2 first: distribute the negative sign after squaring.',
      steps: [
        '(x \u2212 2)\u00B2 = x\u00B2 \u2212 4x + 4.',
        '\u2212(x\u00B2 \u2212 4x + 4) = \u2212x\u00B2 + 4x \u2212 4.',
        '\u2212x\u00B2 + 4x \u2212 4 + 9 = \u2212x\u00B2 + 4x + 5. So a=\u22121, b=4, c=5.',
      ],
    },
    vocabulary: [],
    workedExample: null,
  },

  {
    id: 'L06-C', mode: 'convert', phase: 2, level: 6,
    title: 'Complete the Square', skill: 'Standard \u2192 Vertex',
    story: 'The team stats show h = x\u00B2 \u2212 6x + 5 on the board. To find the exact peak and its location, MJ\u2019s coach converts it to vertex form by completing the square.',
    prompt: 'Rewrite h = x\u00B2 \u2212 6x + 5 in vertex form h = (x \u2212 h)\u00B2 + k. What are h and k?',
    coeffs: [1, -6, 5],
    forms: { standard: 'h = x\u00B2 \u2212 6x + 5', vertex: 'h = (x \u2212 3)\u00B2 \u2212 4', factored: 'h = (x \u2212 1)(x \u2212 5)' },
    correctFeatures: {
      roots: [1, 5], yIntercept: 5,
      vertex: { x: 3, y: -4 }, axis: 3,
      openingDirection: 'up', discriminant: 16,
    },
    targetSkill: 'vertex_y',
    inputs: [
      { id: 'h', label: 'h (vertex x-coordinate)', type: 'number',
        validateAs: 'vertex_x', correctValue: 3, placeholder: 'e.g. 3' },
      { id: 'k', label: 'k (vertex y-coordinate)', type: 'number',
        validateAs: 'vertex_y', correctValue: -4, placeholder: 'e.g. \u22124' },
    ],
    hints: {
      plain: 'Take half of b (\u22126 \u00F7 2 = \u22123), square it (9), add and subtract inside the equation.',
      steps: [
        'x\u00B2 \u2212 6x + 5. Half of \u22126 is \u22123; (\u22123)\u00B2 = 9.',
        'x\u00B2 \u2212 6x + 9 \u2212 9 + 5 = (x \u2212 3)\u00B2 \u2212 4.',
        'Vertex form: (x \u2212 3)\u00B2 \u2212 4. So h = 3, k = \u22124.',
      ],
    },
    vocabulary: [
      { term: 'completing the square', def: 'Adding and subtracting (b/2)\u00B2 to convert standard form to vertex form.' },
    ],
    workedExample: {
      title: 'Example: x\u00B2 \u2212 4x + 1',
      steps: ['Half of \u22124 = \u22122, squared = 4.', '(x\u22122)\u00B2 \u2212 4 + 1 = (x\u22122)\u00B2 \u2212 3.'],
    },
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 7 — Build / Challenge / Phase 2
  // Construct the equation from given features.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L07-A', mode: 'build', phase: 2, level: 7,
    title: 'Chart the Arc from Landing Data', skill: 'Build from Roots',
    story: 'Scouts measured where LeBron\u2019s shot left his hand (x = \u22121) and where it dropped through the basket (x = 7). With a = 1, build the standard-form equation.',
    prompt: 'Roots x = \u22121 and x = 7, leading coefficient a = 1. Write the equation in standard form.',
    coeffs: [1, -6, -7],
    forms: { standard: 'h = x\u00B2 \u2212 6x \u2212 7', factored: 'h = (x + 1)(x \u2212 7)' },
    correctFeatures: {
      roots: [-1, 7], yIntercept: -7,
      vertex: { x: 3, y: -16 }, axis: 3,
      openingDirection: 'up', discriminant: 64,
    },
    targetSkill: 'equivalentForm',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue:  1, placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue: -6, placeholder: '?' },
      { id: 'c', label: 'c =', type: 'number', validateAs: 'equivalentForm', formPart: 'c', correctValue: -7, placeholder: '?' },
    ],
    hints: {
      plain: 'Factored form is y = a(x \u2212 r1)(x \u2212 r2). Substitute roots, expand.',
      steps: [
        'y = 1 \u00D7 (x \u2212 (\u22121))(x \u2212 7) = (x + 1)(x \u2212 7).',
        'FOIL: x\u00B2 \u2212 7x + x \u2212 7 = x\u00B2 \u2212 6x \u2212 7.',
        'a = 1, b = \u22126, c = \u22127.',
      ],
    },
    vocabulary: [
      { term: 'building from roots', def: 'y = a(x \u2212 r1)(x \u2212 r2). Roots tell you the factors; a scales the parabola.' },
    ],
    workedExample: {
      title: 'Example: roots \u22122 and 5, a = 1',
      steps: ['y = (x+2)(x\u22125) = x\u00B2\u22123x\u221210.'],
    },
  },

  {
    id: 'L07-B', mode: 'build', phase: 2, level: 7,
    title: 'Design the Shot Arc', skill: 'Build from Vertex',
    story: 'MJ tells his coach: "My shot peaks at exactly (3, 9) and opens downward with a = \u22121." Build the equation so the graphics team can animate his arc.',
    prompt: 'Vertex (3, 9), a = \u22121. Write in standard form.',
    coeffs: [-1, 6, 0],
    forms: { standard: 'h = \u2212x\u00B2 + 6x', vertex: 'h = \u2212(x \u2212 3)\u00B2 + 9' },
    correctFeatures: {
      roots: [0, 6], yIntercept: 0,
      vertex: { x: 3, y: 9 }, axis: 3,
      openingDirection: 'down', discriminant: 36,
    },
    targetSkill: 'equivalentForm',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue: -1, placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue:  6, placeholder: '?' },
      { id: 'c', label: 'c =', type: 'number', validateAs: 'equivalentForm', formPart: 'c', correctValue:  0, placeholder: '?' },
    ],
    hints: {
      plain: 'Start with vertex form: h = \u2212(x \u2212 3)\u00B2 + 9. Then expand.',
      steps: [
        '(x \u2212 3)\u00B2 = x\u00B2 \u2212 6x + 9.',
        '\u2212(x\u00B2 \u2212 6x + 9) + 9 = \u2212x\u00B2 + 6x \u2212 9 + 9 = \u2212x\u00B2 + 6x.',
        'a = \u22121, b = 6, c = 0.',
      ],
    },
    vocabulary: [],
    workedExample: null,
  },

  {
    id: 'L07-C', mode: 'build', phase: 2, level: 7,
    title: 'LaVar\u2019s Half-Court Peak', skill: 'Build from Roots and Vertex',
    story: 'LaVar\u2019s half-court shot starts at the floor (x = 0), lands at the floor (x = 6), and peaks at (3, 18). Build the equation from those three facts.',
    prompt: 'Roots at x = 0 and x = 6, peak at (3, 18). Find a, then write the standard form.',
    coeffs: [-2, 12, 0],
    forms: { standard: 'h = \u22122x\u00B2 + 12x', factored: 'h = \u22122x(x \u2212 6)' },
    correctFeatures: {
      roots: [0, 6], yIntercept: 0,
      vertex: { x: 3, y: 18 }, axis: 3,
      openingDirection: 'down', discriminant: 144,
    },
    targetSkill: 'equivalentForm',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue: -2,  placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue:  12, placeholder: '?' },
      { id: 'c', label: 'c =', type: 'number', validateAs: 'equivalentForm', formPart: 'c', correctValue:  0,  placeholder: '?' },
    ],
    hints: {
      plain: 'Use h = a \u00B7 x(x \u2212 6). Plug in the vertex (3, 18) to solve for a.',
      steps: [
        'h = a \u00B7 x(x \u2212 6). At vertex x = 3: 18 = a \u00B7 3(3 \u2212 6).',
        '18 = a \u00D7 3 \u00D7 (\u22123) = \u22129a. So a = \u22122.',
        'h = \u22122x(x \u2212 6) = \u22122x\u00B2 + 12x.',
      ],
    },
    vocabulary: [
      { term: 'using a point to find a', def: 'Substitute the known (x, y) into the factored form and solve for a.' },
    ],
    workedExample: null,
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 8 — Build / Challenge / Phase 2
  // Build from richer basketball context.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L08-A', mode: 'build', phase: 2, level: 8,
    title: 'Championship Free Throw', skill: 'Build from Vertex + Y-Intercept',
    story: 'The championship replay shows MJ\u2019s free throw peaks at (4, 25) with a = \u22121. The y-intercept \u2014 his release height \u2014 should come out to 9 feet.',
    prompt: 'Vertex (4, 25), a = \u22121. Expand to standard form and verify the y-intercept.',
    coeffs: [-1, 8, 9],
    forms: { standard: 'h = \u2212x\u00B2 + 8x + 9', vertex: 'h = \u2212(x \u2212 4)\u00B2 + 25' },
    correctFeatures: {
      roots: [-1, 9], yIntercept: 9,
      vertex: { x: 4, y: 25 }, axis: 4,
      openingDirection: 'down', discriminant: 100,
    },
    targetSkill: 'equivalentForm',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue: -1, placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue:  8, placeholder: '?' },
      { id: 'c', label: 'c =', type: 'number', validateAs: 'equivalentForm', formPart: 'c', correctValue:  9, placeholder: '?' },
    ],
    hints: {
      plain: 'Expand \u2212(x \u2212 4)\u00B2 + 25.',
      steps: [
        '(x\u22124)\u00B2 = x\u00B2\u22128x+16.',
        '\u2212(x\u00B2\u22128x+16)+25 = \u2212x\u00B2+8x\u221216+25 = \u2212x\u00B2+8x+9.',
        'c = 9 confirms release height = 9. \u2713',
      ],
    },
    vocabulary: [],
    workedExample: null,
  },

  {
    id: 'L08-B', mode: 'build', phase: 2, level: 8,
    title: 'Game 7 Shot', skill: 'Build from Roots + Y-Intercept',
    story: 'LeBron\u2019s Game 7 shot leaves and returns to court level at x = \u22122 and x = 3. It was released at height h = 12. Build the full equation.',
    prompt: 'Roots x = \u22122 and x = 3, y-intercept = 12. Find a and write in standard form.',
    coeffs: [-2, 2, 12],
    forms: { standard: 'h = \u22122x\u00B2 + 2x + 12', factored: 'h = \u22122(x + 2)(x \u2212 3)' },
    correctFeatures: {
      roots: [-2, 3], yIntercept: 12,
      vertex: { x: 0.5, y: 12.5 }, axis: 0.5,
      openingDirection: 'down', discriminant: 100,
    },
    targetSkill: 'equivalentForm',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue: -2, placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue:  2, placeholder: '?' },
      { id: 'c', label: 'c =', type: 'number', validateAs: 'equivalentForm', formPart: 'c', correctValue: 12, placeholder: '?' },
    ],
    hints: {
      plain: 'h = a(x + 2)(x \u2212 3). Plug in x = 0, h = 12 to solve for a.',
      steps: [
        'h(0) = a(2)(\u22123) = \u22126a = 12. So a = \u22122.',
        'h = \u22122(x+2)(x\u22123) = \u22122(x\u00B2\u2212x\u22126) = \u22122x\u00B2+2x+12.',
        'a = \u22122, b = 2, c = 12.',
      ],
    },
    vocabulary: [],
    workedExample: null,
  },

  {
    id: 'L08-C', mode: 'build', phase: 2, level: 8,
    title: 'The Bounce-Pass Model', skill: 'Build from Vertex Form',
    story: 'MJ models a bounce pass as an upward parabola with minimum at (1, \u22128) and a = 2. The pass starts and ends above floor level; the vertex is the floor-contact point.',
    prompt: 'Vertex (1, \u22128), a = 2. Expand to standard form.',
    coeffs: [2, -4, -6],
    forms: { standard: 'h = 2x\u00B2 \u2212 4x \u2212 6', vertex: 'h = 2(x \u2212 1)\u00B2 \u2212 8' },
    correctFeatures: {
      roots: [-1, 3], yIntercept: -6,
      vertex: { x: 1, y: -8 }, axis: 1,
      openingDirection: 'up', discriminant: 64,
    },
    targetSkill: 'equivalentForm',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue:  2, placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue: -4, placeholder: '?' },
      { id: 'c', label: 'c =', type: 'number', validateAs: 'equivalentForm', formPart: 'c', correctValue: -6, placeholder: '?' },
    ],
    hints: {
      plain: 'h = 2(x \u2212 1)\u00B2 \u2212 8. Expand the squared binomial, multiply by 2, subtract 8.',
      steps: [
        '(x\u22121)\u00B2 = x\u00B2\u22122x+1.',
        '2(x\u00B2\u22122x+1) = 2x\u00B2\u22124x+2.',
        '2x\u00B2\u22124x+2\u22128 = 2x\u00B2\u22124x\u22126.',
      ],
    },
    vocabulary: [],
    workedExample: null,
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 9 — Regents / Challenge / Phase 3
  // Multi-step: find multiple features from one equation.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L09-A', mode: 'regents', phase: 3, level: 9,
    title: 'Full Shot Analysis', skill: 'Vertex and Roots',
    story: 'The Regents prep board shows MJ\u2019s championship free throw: h = \u2212x\u00B2 + 8x + 9. Find both where the ball peaks and where it hits the floor.',
    prompt: 'For h = \u2212x\u00B2 + 8x + 9: (a) Find the x-coordinate of the vertex (peak position). (b) Find the larger root (landing x-value).',
    coeffs: [-1, 8, 9],
    forms: { standard: 'h = \u2212x\u00B2 + 8x + 9', factored: 'h = \u2212(x + 1)(x \u2212 9)' },
    correctFeatures: {
      roots: [-1, 9], yIntercept: 9,
      vertex: { x: 4, y: 25 }, axis: 4,
      openingDirection: 'down', discriminant: 100,
    },
    targetSkill: 'vertex_x',
    inputs: [
      { id: 'vx', label: '(a) Vertex x-coordinate', type: 'number',
        validateAs: 'vertex_x', correctValue: 4, placeholder: 'e.g. 4' },
      { id: 'r2', label: '(b) Larger root (landing point)', type: 'number',
        validateAs: 'root', correctValue: 9, placeholder: 'e.g. 9' },
    ],
    hints: {
      plain: 'Find the vertex with x = \u2212b/(2a). Find roots by factoring or the quadratic formula.',
      steps: [
        '(a) a=\u22121, b=8. x = \u22128/(2\u00D7\u22121) = \u22128/\u22122 = 4. Peak is at x = 4.',
        '(b) \u2212x\u00B2+8x+9=0 \u2192 x\u00B2\u22128x\u22129=0 \u2192 (x\u22129)(x+1)=0.',
        'Roots: x = 9 (landing) and x = \u22121 (before release). Larger root = 9.',
      ],
    },
    vocabulary: [
      { term: 'multi-step problem', def: 'One equation, multiple questions. Solve each part separately.' },
    ],
    workedExample: null,
  },

  {
    id: 'L09-B', mode: 'regents', phase: 3, level: 9,
    title: 'LeBron\u2019s Fade-Away', skill: 'Vertex and Y-Intercept',
    story: 'LeBron\u2019s fade-away follows h = \u22122x\u00B2 + 12x. Find the peak height and the release height (y-intercept).',
    prompt: 'For h = \u22122x\u00B2 + 12x: (a) What is the maximum height (vertex y)? (b) What is the release height (y-intercept)?',
    coeffs: [-2, 12, 0],
    forms: { standard: 'h = \u22122x\u00B2 + 12x', factored: 'h = \u22122x(x \u2212 6)' },
    correctFeatures: {
      roots: [0, 6], yIntercept: 0,
      vertex: { x: 3, y: 18 }, axis: 3,
      openingDirection: 'down', discriminant: 144,
    },
    targetSkill: 'vertex_y',
    inputs: [
      { id: 'vy', label: '(a) Maximum height', type: 'number',
        validateAs: 'vertex_y', correctValue: 18, placeholder: 'e.g. 18' },
      { id: 'yi', label: '(b) Release height (y-intercept)', type: 'number',
        validateAs: 'yIntercept', correctValue: 0, placeholder: 'e.g. 0' },
    ],
    hints: {
      plain: 'Vertex y: use x = \u2212b/(2a) then substitute back. y-intercept is c.',
      steps: [
        '(a) x = \u221212/(2\u00D7\u22122) = 3. h(3) = \u22122(9)+12(3) = \u221218+36 = 18.',
        '(b) c = 0. The ball starts at floor level (or hand at ground height in the model).',
      ],
    },
    vocabulary: [],
    workedExample: null,
  },

  {
    id: 'L09-C', mode: 'regents', phase: 3, level: 9,
    title: 'Timing the Shot Over a Defender', skill: 'Roots from Quadratic Formula',
    story: 'A shot follows h = \u22124t\u00B2 + 16t + 20, where t is time in seconds. The ball is at ground level when h = 0. Use the quadratic formula to find exactly when the ball hits the floor.',
    prompt: 'For h = \u22124t\u00B2 + 16t + 20, find both roots. (Hint: simplify first by dividing by \u22124.)',
    coeffs: [-4, 16, 20],
    forms: { standard: 'h = \u22124t\u00B2 + 16t + 20' },
    correctFeatures: {
      roots: [-1, 5], yIntercept: 20,
      vertex: { x: 2, y: 36 }, axis: 2,
      openingDirection: 'down', discriminant: 576,
    },
    targetSkill: 'root',
    inputs: [
      { id: 'r1', label: 'Smaller root', type: 'number',
        validateAs: 'root', correctValue: -1, placeholder: 'e.g. \u22121' },
      { id: 'r2', label: 'Larger root (hits floor at t = ?)', type: 'number',
        validateAs: 'root', correctValue: 5, placeholder: 'e.g. 5' },
    ],
    hints: {
      plain: 'Divide both sides by \u22124 to get t\u00B2 \u2212 4t \u2212 5 = 0, then factor.',
      steps: [
        '\u22124t\u00B2+16t+20 = 0 \u2192 divide by \u22124: t\u00B2 \u2212 4t \u2212 5 = 0.',
        'Factor: (t \u2212 5)(t + 1) = 0.',
        't = 5 or t = \u22121. Ball lands at t = 5 seconds.',
      ],
    },
    vocabulary: [
      { term: 'quadratic formula', def: 't = (\u2212b \u00B1 \u221Ab\u00B2\u22124ac) / (2a)' },
    ],
    workedExample: null,
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 10 — Regents / Challenge / Phase 3
  // Word problems requiring real-world interpretation.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L10-A', mode: 'regents', phase: 3, level: 10,
    title: 'Optimize the Arc Midpoint', skill: 'Axis and Vertex',
    story: 'A shot modeled by h = \u2212x\u00B2 + 10x \u2212 21 starts at x = 3 and ends at x = 7. The axis of symmetry is the optimal release checkpoint.',
    prompt: 'For h = \u2212x\u00B2 + 10x \u2212 21: (a) Find the axis of symmetry. (b) Find the vertex y-value (peak height).',
    coeffs: [-1, 10, -21],
    forms: { standard: 'h = \u2212x\u00B2 + 10x \u2212 21', factored: 'h = \u2212(x \u2212 3)(x \u2212 7)' },
    correctFeatures: {
      roots: [3, 7], yIntercept: -21,
      vertex: { x: 5, y: 4 }, axis: 5,
      openingDirection: 'down', discriminant: 16,
    },
    targetSkill: 'axis',
    inputs: [
      { id: 'ax', label: '(a) Axis of symmetry  x =', type: 'number',
        validateAs: 'axis', correctValue: 5, placeholder: 'e.g. 5' },
      { id: 'vy', label: '(b) Peak height (vertex y)', type: 'number',
        validateAs: 'vertex_y', correctValue: 4, placeholder: 'e.g. 4' },
    ],
    hints: {
      plain: 'Axis = midpoint of roots. Or use \u2212b/(2a).',
      steps: [
        '(a) x = \u221210 / (2\u00D7\u22121) = 5. (Or midpoint of roots 3 and 7: (3+7)/2 = 5.)',
        '(b) h(5) = \u221225+50\u221221 = 4.',
      ],
    },
    vocabulary: [
      { term: 'axis = midpoint of roots', def: 'When roots are r1 and r2, axis = (r1 + r2) / 2.' },
    ],
    workedExample: null,
  },

  {
    id: 'L10-B', mode: 'regents', phase: 3, level: 10,
    title: 'LeBron vs. the Model', skill: 'Maximum Height',
    story: 'LeBron\u2019s contested layup follows h = \u22122x\u00B2 + 8x + 10. His coach says the defender must be taller than the maximum height to block it. Find the max.',
    prompt: 'For h = \u22122x\u00B2 + 8x + 10: What is the maximum height the ball reaches?',
    coeffs: [-2, 8, 10],
    forms: { standard: 'h = \u22122x\u00B2 + 8x + 10' },
    correctFeatures: {
      roots: [-1, 5], yIntercept: 10,
      vertex: { x: 2, y: 18 }, axis: 2,
      openingDirection: 'down', discriminant: 144,
    },
    targetSkill: 'vertex_y',
    inputs: [
      { id: 'max', label: 'Maximum height', type: 'number',
        validateAs: 'vertex_y', correctValue: 18, placeholder: 'e.g. 18' },
    ],
    hints: {
      plain: 'Maximum height is the vertex y-value. Find x first, substitute back.',
      steps: [
        'a=\u22122, b=8. x = \u22128/(2\u00D7\u22122) = 2.',
        'h(2) = \u22122(4)+8(2)+10 = \u22128+16+10 = 18.',
      ],
    },
    vocabulary: [],
    workedExample: null,
  },

  {
    id: 'L10-C', mode: 'regents', phase: 3, level: 10,
    title: 'Landing Distance Comparison', skill: 'Roots and Meaning',
    story: 'MJ\u2019s shot follows h = \u2212x\u00B2 + 4x + 12. The positive root tells you the horizontal distance to the landing point. Interpret what each root means in context.',
    prompt: 'For h = \u2212x\u00B2 + 4x + 12: Find both roots. Which root represents the landing distance (and why is the other root rejected)?',
    coeffs: [-1, 4, 12],
    forms: { standard: 'h = \u2212x\u00B2 + 4x + 12', factored: 'h = \u2212(x \u2212 6)(x + 2)' },
    correctFeatures: {
      roots: [-2, 6], yIntercept: 12,
      vertex: { x: 2, y: 16 }, axis: 2,
      openingDirection: 'down', discriminant: 64,
    },
    targetSkill: 'root',
    inputs: [
      { id: 'r1', label: 'Smaller root', type: 'number',
        validateAs: 'root', correctValue: -2, placeholder: 'e.g. \u22122' },
      { id: 'r2', label: 'Larger root (landing distance)', type: 'number',
        validateAs: 'root', correctValue: 6, placeholder: 'e.g. 6' },
    ],
    hints: {
      plain: 'Factor first. Then consider: can horizontal distance be negative in context?',
      steps: [
        '0 = \u2212x\u00B2+4x+12 \u2192 x\u00B2\u22124x\u221212 = 0 \u2192 (x\u22126)(x+2) = 0.',
        'x = 6 or x = \u22122.',
        'Negative distance (x=\u22122) has no physical meaning here. Landing is at x = 6.',
      ],
    },
    vocabulary: [
      { term: 'contextual interpretation', def: 'Checking which mathematical solution makes sense in the real-world problem.' },
    ],
    workedExample: null,
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 11 — Regents / Regents-Ready / Phase 3
  // Proof, comparison, and completing-the-square depth.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L11-A', mode: 'regents', phase: 3, level: 11,
    title: 'Precision Arc Calculation', skill: 'Quadratic Formula with Fractions',
    story: 'A precision drill models a pass arc as h = 2x\u00B2 \u2212 7x + 3. The roots are the exact release and catch positions. Use the quadratic formula.',
    prompt: 'Find both roots of h = 2x\u00B2 \u2212 7x + 3 using the quadratic formula.',
    coeffs: [2, -7, 3],
    forms: { standard: 'h = 2x\u00B2 \u2212 7x + 3', factored: 'h = (2x \u2212 1)(x \u2212 3)' },
    correctFeatures: {
      roots: [0.5, 3], yIntercept: 3,
      vertex: { x: 1.75, y: -3.125 }, axis: 1.75,
      openingDirection: 'up', discriminant: 25,
    },
    targetSkill: 'root',
    inputs: [
      { id: 'r1', label: 'Smaller root', type: 'number',
        validateAs: 'root', correctValue: 0.5, placeholder: 'e.g. 0.5' },
      { id: 'r2', label: 'Larger root', type: 'number',
        validateAs: 'root', correctValue: 3, placeholder: 'e.g. 3' },
    ],
    hints: {
      plain: 'x = (7 \u00B1 \u221Adiscriminant) / (2 \u00D7 2). Find the discriminant first.',
      steps: [
        'a=2, b=\u22127, c=3. Discriminant = 49 \u2212 24 = 25. \u221A25 = 5.',
        'x = (7 + 5)/4 = 3  or  x = (7 \u2212 5)/4 = 1/2.',
        'Roots: x = 1/2 and x = 3.',
      ],
    },
    vocabulary: [
      { term: 'quadratic formula', def: 'x = (\u2212b \u00B1 \u221Ab\u00B2\u22124ac) / (2a). Works for any quadratic.' },
    ],
    workedExample: null,
  },

  {
    id: 'L11-B', mode: 'regents', phase: 3, level: 11,
    title: 'Two Arcs Intersect', skill: 'System of Equations / Intersection',
    story: 'MJ\u2019s pass follows h\u2081 = \u2212x\u00B2 + 6x. LeBron runs a straight cut at h\u2082 = 2x. They intersect where h\u2081 = h\u2082. Find both x-values where the arcs meet.',
    prompt: 'Solve \u2212x\u00B2 + 6x = 2x. Find both x-values.',
    coeffs: [-1, 6, 0],
    forms: { standard: 'h\u2081 = \u2212x\u00B2 + 6x' },
    correctFeatures: {
      roots: [0, 6], yIntercept: 0,
      vertex: { x: 3, y: 9 }, axis: 3,
      openingDirection: 'down', discriminant: 36,
    },
    targetSkill: 'root',
    inputs: [
      { id: 'x1', label: 'Smaller x-value', type: 'number',
        validateAs: 'root', correctValue: 0, placeholder: 'e.g. 0' },
      { id: 'x2', label: 'Larger x-value', type: 'number',
        validateAs: 'root', correctValue: 4, placeholder: 'e.g. 4' },
    ],
    hints: {
      plain: 'Set the two expressions equal, move everything to one side, factor.',
      steps: [
        '\u2212x\u00B2+6x = 2x \u2192 \u2212x\u00B2+4x = 0.',
        'Factor: \u2212x(x \u2212 4) = 0.',
        'x = 0 or x = 4.',
      ],
    },
    vocabulary: [
      { term: 'intersection of functions', def: 'Points where two functions have equal output: f(x) = g(x).' },
    ],
    workedExample: null,
  },

  {
    id: 'L11-C', mode: 'regents', phase: 3, level: 11,
    title: 'Championship Vertex by Completing the Square', skill: 'Complete the Square',
    story: 'LaVar claims his shot h = x\u00B2 \u2212 10x + 21 peaks lower than MJ\u2019s. Find the vertex by completing the square to settle the argument.',
    prompt: 'Rewrite h = x\u00B2 \u2212 10x + 21 in vertex form h = (x \u2212 h)\u00B2 + k. State the vertex.',
    coeffs: [1, -10, 21],
    forms: { standard: 'h = x\u00B2 \u2212 10x + 21', vertex: 'h = (x \u2212 5)\u00B2 \u2212 4', factored: 'h = (x \u2212 3)(x \u2212 7)' },
    correctFeatures: {
      roots: [3, 7], yIntercept: 21,
      vertex: { x: 5, y: -4 }, axis: 5,
      openingDirection: 'up', discriminant: 16,
    },
    targetSkill: 'vertex_y',
    inputs: [
      { id: 'h', label: 'Vertex x (h)', type: 'number',
        validateAs: 'vertex_x', correctValue: 5, placeholder: 'e.g. 5' },
      { id: 'k', label: 'Vertex y (k)', type: 'number',
        validateAs: 'vertex_y', correctValue: -4, placeholder: 'e.g. \u22124' },
    ],
    hints: {
      plain: 'Half of \u221210 is \u22125; (\u22125)\u00B2 = 25. Add and subtract 25.',
      steps: [
        'x\u00B2\u221210x+21. Add and subtract 25: (x\u00B2\u221210x+25)\u221225+21.',
        '(x\u22125)\u00B2 \u2212 4.',
        'Vertex: (5, \u22124).',
      ],
    },
    vocabulary: [],
    workedExample: null,
  },


  // ════════════════════════════════════════════════════════════
  // LEVEL 12 — Regents / Regents-Ready / Phase 3
  // Full Regents-transfer championship problems.
  // ════════════════════════════════════════════════════════════

  {
    id: 'L12-A', mode: 'regents', phase: 3, level: 12,
    title: 'Full Championship Analysis', skill: 'All Features',
    story: 'The championship broadcast models the final shot as h = \u2212t\u00B2 + 6t + 16. Analysts need the release height, the peak, and the time it hits the floor.',
    prompt: 'For h = \u2212t\u00B2 + 6t + 16: (a) release height, (b) time of peak (vertex t), (c) time ball hits floor (positive root).',
    coeffs: [-1, 6, 16],
    forms: { standard: 'h = \u2212t\u00B2 + 6t + 16', factored: 'h = \u2212(t \u2212 8)(t + 2)' },
    correctFeatures: {
      roots: [-2, 8], yIntercept: 16,
      vertex: { x: 3, y: 25 }, axis: 3,
      openingDirection: 'down', discriminant: 100,
    },
    targetSkill: 'vertex_y',
    inputs: [
      { id: 'yi',  label: '(a) Release height (y-intercept)', type: 'number',
        validateAs: 'yIntercept', correctValue: 16, placeholder: 'e.g. 16' },
      { id: 'vt',  label: '(b) Time of peak (vertex t)', type: 'number',
        validateAs: 'vertex_x', correctValue: 3, placeholder: 'e.g. 3' },
      { id: 'rt',  label: '(c) Time ball hits floor (positive root)', type: 'number',
        validateAs: 'root', correctValue: 8, placeholder: 'e.g. 8' },
    ],
    hints: {
      plain: '(a) c = y-intercept. (b) t = \u2212b/(2a). (c) Factor and take the positive root.',
      steps: [
        '(a) c = 16.',
        '(b) t = \u22126/(2\u00D7\u22121) = 3. h(3) = \u22129+18+16 = 25.',
        '(c) \u2212t\u00B2+6t+16 = 0 \u2192 t\u00B2\u22126t\u221216 = 0 \u2192 (t\u22128)(t+2) = 0 \u2192 t = 8.',
      ],
    },
    vocabulary: [],
    workedExample: null,
  },

  {
    id: 'L12-B', mode: 'regents', phase: 3, level: 12,
    title: 'LeBron\u2019s Last Shot', skill: 'Build from Vertex + Root',
    story: 'The broadcast replay shows LeBron\u2019s game-winner peaks at (4, 25) and lands at x = 9. With a = \u22121, find the full standard-form equation and the release height.',
    prompt: 'Peak at (4, 25), a = \u22121, landing root at x = 9. Write the standard form and state the y-intercept.',
    coeffs: [-1, 8, 9],
    forms: { standard: 'h = \u2212x\u00B2 + 8x + 9', vertex: 'h = \u2212(x \u2212 4)\u00B2 + 25' },
    correctFeatures: {
      roots: [-1, 9], yIntercept: 9,
      vertex: { x: 4, y: 25 }, axis: 4,
      openingDirection: 'down', discriminant: 100,
    },
    targetSkill: 'yIntercept',
    inputs: [
      { id: 'a', label: 'a =', type: 'number', validateAs: 'equivalentForm', formPart: 'a', correctValue: -1, placeholder: '?' },
      { id: 'b', label: 'b =', type: 'number', validateAs: 'equivalentForm', formPart: 'b', correctValue:  8, placeholder: '?' },
      { id: 'c', label: 'c (release height) =', type: 'number',
        validateAs: 'yIntercept', correctValue: 9, placeholder: 'e.g. 9' },
    ],
    hints: {
      plain: 'Expand \u2212(x\u22124)\u00B2+25. Then c gives the release height.',
      steps: [
        '(x\u22124)\u00B2 = x\u00B2\u22128x+16.',
        '\u2212(x\u00B2\u22128x+16)+25 = \u2212x\u00B2+8x\u221216+25 = \u2212x\u00B2+8x+9.',
        'c = 9: LeBron released the ball at height 9.',
      ],
    },
    vocabulary: [],
    workedExample: null,
  },

  {
    id: 'L12-C', mode: 'regents', phase: 3, level: 12,
    title: 'Championship Bracket', skill: 'Compare Three Parabolas',
    story: 'All three players shoot in the championship drill. LaVar: h = \u2212x\u00B2+4x+5. MJ: h = \u2212x\u00B2+6x+7. LeBron: h = \u2212x\u00B2+8x+9. Each one peaks higher and lands farther. Identify the winner.',
    prompt: 'Find the vertex y-value (peak) for each player. Who peaks highest? Whose shot lands farthest (largest positive root)?',
    coeffs: [-1, 8, 9],
    forms: {
      standard: 'LaVar: \u2212x\u00B2+4x+5 \u2502 MJ: \u2212x\u00B2+6x+7 \u2502 LeBron: \u2212x\u00B2+8x+9',
    },
    correctFeatures: {
      roots: [-1, 9], yIntercept: 9,
      vertex: { x: 4, y: 25 }, axis: 4,
      openingDirection: 'down', discriminant: 100,
    },
    targetSkill: 'vertex_y',
    inputs: [
      { id: 'lavar_peak', label: 'LaVar\u2019s peak height', type: 'number',
        validateAs: 'vertex_y', correctValue: 9, placeholder: 'e.g. 9' },
      { id: 'mj_peak', label: 'MJ\u2019s peak height', type: 'number',
        validateAs: 'vertex_y', correctValue: 16, placeholder: 'e.g. 16' },
      { id: 'lebron_peak', label: 'LeBron\u2019s peak height', type: 'number',
        validateAs: 'vertex_y', correctValue: 25, placeholder: 'e.g. 25' },
      { id: 'lebron_land', label: 'LeBron\u2019s landing x (largest root of LeBron\u2019s equation)', type: 'number',
        validateAs: 'root', correctValue: 9, placeholder: 'e.g. 9' },
    ],
    hints: {
      plain: 'Use x = \u2212b/(2a) then substitute back for each equation.',
      steps: [
        'LaVar: x = \u22124/\u22122 = 2. h(2) = \u22124+8+5 = 9.',
        'MJ:    x = \u22126/\u22122 = 3. h(3) = \u22129+18+7 = 16.',
        'LeBron: x = \u22128/\u22122 = 4. h(4) = \u221216+32+9 = 25. Landing: (x\u22129)(x+1)=0 \u2192 x=9.',
      ],
    },
    vocabulary: [],
    workedExample: {
      title: 'Pattern: h = \u2212x\u00B2 + bx + c with a = \u22121',
      steps: [
        'Vertex x = b/2. Vertex y = b\u00B2/4 + c.',
        'LaVar b=4: vertex y = 4+5=9. MJ b=6: 9+7=16. LeBron b=8: 16+9=25.',
      ],
    },
  },

];

// Freeze to prevent accidental mutation at runtime.
Object.freeze(QBApp.scenarios);
