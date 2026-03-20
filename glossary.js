'use strict';

// ============================================================
// QBApp.glossary
//
// Bilingual math glossary (English / Spanish) for every key
// term used in NYC Quadratic Ballers.
//
// Structure:
//   QBApp.glossary[lang][termKey] = { term, definition }
//
// termKey values match the keys used in scenario.vocabulary
// so the UI can look up translations without hardcoding strings.
//
// Spanish definitions are written at a middle/high-school ELL
// level: plain language, no assumed prior vocabulary, concrete
// examples grounded in the basketball context of the app.
// ============================================================

window.QBApp = window.QBApp || {};

QBApp.glossary = {

  en: {
    parabola: {
      term: 'Parabola',
      definition:
        'The U-shaped (or ∩-shaped) curve traced by a quadratic function. ' +
        'Every shot arc and bounce pass in this app follows a parabolic path.',
    },
    standardForm: {
      term: 'Standard Form',
      definition:
        'y = ax² + bx + c. The coefficients a, b, and c completely describe ' +
        'the parabola. a controls width and direction; c is the y-intercept.',
    },
    vertexForm: {
      term: 'Vertex Form',
      definition:
        'y = a(x − h)² + k. The vertex is at (h, k), readable directly ' +
        'from the equation without any calculation.',
    },
    factoredForm: {
      term: 'Factored Form',
      definition:
        'y = a(x − r₁)(x − r₂). The roots r₁ and r₂ are where the parabola ' +
        'crosses the x-axis — the takeoff and landing points of a shot arc.',
    },
    vertex: {
      term: 'Vertex',
      definition:
        'The turning point of the parabola. It is the maximum (highest point) ' +
        'when a < 0, and the minimum (lowest point) when a > 0. ' +
        'For a shot arc, the vertex is the peak height of the ball.',
    },
    axisOfSymmetry: {
      term: 'Axis of Symmetry',
      definition:
        'The vertical line x = −b/(2a) that passes through the vertex and ' +
        'divides the parabola into two mirror-image halves.',
    },
    xIntercept: {
      term: 'x-Intercept (Root / Zero)',
      definition:
        'A point where the parabola touches or crosses the x-axis (y = 0). ' +
        'On a shot arc, the positive root is where the ball hits the floor.',
    },
    yIntercept: {
      term: 'y-Intercept',
      definition:
        'The point where the parabola crosses the y-axis (x = 0). ' +
        'Its value always equals c in standard form. ' +
        'For a shot arc, it represents the release height of the ball.',
    },
    opensUp: {
      term: 'Opens Up',
      definition:
        'A parabola opens upward when a > 0. It has a minimum vertex and ' +
        'extends to +∞ in both directions. Bounce passes follow this shape.',
    },
    opensDown: {
      term: 'Opens Down',
      definition:
        'A parabola opens downward when a < 0. It has a maximum vertex and ' +
        'extends to −∞ in both directions. Shot arcs follow this shape.',
    },
    maximum: {
      term: 'Maximum',
      definition:
        'The highest y-value on the parabola. Only exists when a < 0 ' +
        '(opens down). Located at the vertex. For a shot arc, it is the ' +
        'peak height of the ball.',
    },
    minimum: {
      term: 'Minimum',
      definition:
        'The lowest y-value on the parabola. Only exists when a > 0 ' +
        '(opens up). Located at the vertex. For a bounce pass, it is the ' +
        'lowest point of the ball\'s arc.',
    },
    discriminant: {
      term: 'Discriminant',
      definition:
        'The value b² − 4ac from the quadratic formula. ' +
        'Positive → two real roots (ball lands). ' +
        'Zero → one repeated root (ball grazes the floor). ' +
        'Negative → no real roots (ball never reaches the floor in the model).',
    },
  },

  es: {
    parabola: {
      term: 'Parábola',
      definition:
        'La curva en forma de U (o ∩) que describe una función cuadrática. ' +
        'En esta aplicación, el arco de un tiro y el bote de un pase siguen ' +
        'la forma de una parábola. Piénsalo como el camino que recorre la ' +
        'pelota en el aire.',
    },
    standardForm: {
      term: 'Forma Estándar',
      definition:
        'y = ax² + bx + c. Los números a, b y c describen completamente la ' +
        'parábola. El coeficiente a controla si la curva abre hacia arriba o ' +
        'hacia abajo, y qué tan ancha es. El número c es el valor de y cuando ' +
        'x = 0 (la altura de salida en un tiro).',
    },
    vertexForm: {
      term: 'Forma en Vértice',
      definition:
        'y = a(x − h)² + k. El vértice de la parábola está en el punto (h, k), ' +
        'y puedes leerlo directamente de la ecuación sin hacer cálculos. ' +
        'Es muy útil para encontrar la altura máxima o mínima de la pelota.',
    },
    factoredForm: {
      term: 'Forma Factorizada',
      definition:
        'y = a(x − r₁)(x − r₂). Los números r₁ y r₂ son las raíces: los ' +
        'puntos donde la parábola cruza el eje x. En el contexto de un tiro, ' +
        'representan el punto de lanzamiento y el punto donde cae la pelota.',
    },
    vertex: {
      term: 'Vértice',
      definition:
        'El punto de giro de la parábola — el punto más alto o más bajo de ' +
        'la curva. Si la parábola abre hacia abajo (a < 0), el vértice es el ' +
        'punto más alto (máximo). Si abre hacia arriba (a > 0), es el punto ' +
        'más bajo (mínimo). En un arco de tiro, el vértice es la altura ' +
        'máxima que alcanza la pelota.',
    },
    axisOfSymmetry: {
      term: 'Eje de Simetría',
      definition:
        'La línea vertical x = −b/(2a) que pasa por el vértice y divide la ' +
        'parábola en dos mitades exactamente iguales, como un espejo. Si ' +
        'doblaras la gráfica por esa línea, las dos mitades coincidirían ' +
        'perfectamente.',
    },
    xIntercept: {
      term: 'Intercepción en x (Raíz / Cero)',
      definition:
        'El punto donde la parábola toca o cruza el eje x, es decir, cuando ' +
        'y = 0. En el arco de un tiro, la raíz positiva es el lugar donde ' +
        'la pelota toca el suelo. Una parábola puede tener cero, una o dos ' +
        'raíces reales.',
    },
    yIntercept: {
      term: 'Intercepción en y',
      definition:
        'El punto donde la parábola cruza el eje y, es decir, cuando x = 0. ' +
        'Su valor siempre es igual al coeficiente c en la forma estándar. ' +
        'En el contexto de un tiro de baloncesto, representa la altura desde ' +
        'la cual se suelta la pelota.',
    },
    opensUp: {
      term: 'Abre Hacia Arriba',
      definition:
        'Una parábola abre hacia arriba cuando el coeficiente a es mayor que ' +
        'cero (a > 0). Tiene la forma de una U. Su vértice es el punto más ' +
        'bajo (mínimo). Los pases de bote siguen esta forma.',
    },
    opensDown: {
      term: 'Abre Hacia Abajo',
      definition:
        'Una parábola abre hacia abajo cuando el coeficiente a es menor que ' +
        'cero (a < 0). Tiene la forma de una ∩. Su vértice es el punto más ' +
        'alto (máximo). Los arcos de tiro siguen esta forma.',
    },
    maximum: {
      term: 'Máximo',
      definition:
        'El valor más alto de y en la parábola. Solo existe cuando a < 0 ' +
        '(la parábola abre hacia abajo). Se encuentra en el vértice. En un ' +
        'tiro de baloncesto, el máximo es la altura más alta que alcanza la ' +
        'pelota en su trayectoria.',
    },
    minimum: {
      term: 'Mínimo',
      definition:
        'El valor más bajo de y en la parábola. Solo existe cuando a > 0 ' +
        '(la parábola abre hacia arriba). Se encuentra en el vértice. En un ' +
        'pase de bote, el mínimo es el punto más bajo del arco de la pelota.',
    },
    discriminant: {
      term: 'Discriminante',
      definition:
        'El valor b² − 4ac que aparece dentro de la raíz cuadrada en la ' +
        'fórmula cuadrática. Determina cuántas raíces reales tiene la ' +
        'ecuación:\n' +
        '  • Positivo (> 0): dos raíces reales — la pelota toca el suelo en ' +
        'dos puntos.\n' +
        '  • Cero (= 0): una raíz repetida — la pelota roza el suelo en un ' +
        'solo punto.\n' +
        '  • Negativo (< 0): sin raíces reales — en el modelo, la pelota ' +
        'nunca llega al suelo.',
    },
  },

};

Object.freeze(QBApp.glossary.en);
Object.freeze(QBApp.glossary.es);
Object.freeze(QBApp.glossary);
