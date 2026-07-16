(function (root, factory) {
  const pack = factory();
  root.BayesI18N = root.BayesI18N || {};
  root.BayesI18N.es = pack;
  if (typeof module === 'object' && module.exports) module.exports = pack;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Descripción estándar del escenario enfermedad/prueba (frecuencias en %).
  function disease(p, V) {
    return `Una enfermedad afecta al <strong>${V.pct(p.pr)} %</strong> de la población. `
      + `Una prueba detecta al <strong>${V.pct(p.se)} %</strong> de los enfermos (sensibilidad) `
      + `y da positivo en el <strong>${V.pct(p.fp)} %</strong> de las personas sanas (falsos positivos).`;
  }

  function weather(p, V) {
    return `Llueve el <strong>${V.pct(p.pr)} %</strong> de los días. La predicción anuncia lluvia en el <strong>${V.pct(p.se)} %</strong> de los días lluviosos y también en el <strong>${V.pct(p.fp)} %</strong> de los días sin lluvia.`;
  }

  function spam(p, V) {
    return `El <strong>${V.pct(p.pr)} %</strong> de los mensajes es correo no deseado. El filtro marca el <strong>${V.pct(p.se)} %</strong> del correo no deseado y también el <strong>${V.pct(p.fp)} %</strong> de los mensajes legítimos.`;
  }

  function alarm(p, V) {
    return `Hay una intrusión en el <strong>${V.pct(p.pr)} %</strong> de las noches. La alarma se activa en el <strong>${V.pct(p.se)} %</strong> de las noches con intrusión y en el <strong>${V.pct(p.fp)} %</strong> de las noches sin intrusión.`;
  }

  function fraud(p, V) {
    return `El <strong>${V.pct(p.pr)} %</strong> de las operaciones es fraudulento. El sistema señala el <strong>${V.pct(p.se)} %</strong> de los fraudes y también el <strong>${V.pct(p.fp)} %</strong> de las operaciones legítimas.`;
  }

  function classifier(p, V) {
    return `Una especie protegida aparece en el <strong>${V.pct(p.pr)} %</strong> de las imágenes de una cámara. Una IA la identifica en el <strong>${V.pct(p.se)} %</strong> de las imágenes donde aparece y también señala erróneamente el <strong>${V.pct(p.fp)} %</strong> de las imágenes donde no aparece.`;
  }

  return {
    code: 'es',
    name: 'Español',
    dir: 'ltr',
    dateLocale: 'es-ES',

    ui: {
      appName: 'BayesLab',
      subject: 'Matemáticas · 2.º de Bachillerato',
      tagline: 'Entiende y practica el teorema de Bayes a tu ritmo',
      skipLink: 'Saltar al contenido',
      langLabel: 'Idioma',
      backHome: 'Volver al inicio',
      footerContent: 'Contenido',
      footerCode: 'Código',
      footerMethod: 'Metodología: recursos adaptativos bayesianos',

      homeLead: 'Cuatro caminos que se conectan entre sí: repasa la teoría, comprueba si tienes la base necesaria, mide tu nivel actual del teorema de Bayes y practica justo lo que más te conviene.',

      cardTheoryTitle: 'Teoría',
      cardTheoryDesc: 'De la probabilidad básica al teorema de Bayes. Explicaciones cortas con ejemplos para ponerte al día.',
      cardTheoryAction: 'Leer la teoría',
      cardPrereqTitle: 'Conocimientos previos',
      cardPrereqDesc: 'Comprueba si dominas las bases (fracciones, probabilidad, condicionada) necesarias para entender Bayes.',
      cardPrereqAction: 'Comprobar mi base',
      cardDiagnosticTitle: 'Diagnóstico',
      cardDiagnosticDesc: 'Una sesión adaptativa corta estima tu nivel actual del teorema de Bayes y qué conviene reforzar.',
      cardDiagnosticAction: 'Empezar diagnóstico',
      cardPracticeTitle: 'Práctica guiada',
      cardPracticeDesc: 'Ejercicios con pistas y explicaciones, ajustados a tus respuestas recientes. Sin límite y a tu ritmo.',
      cardPracticeAction: 'Practicar',

      privacyTitle: 'Privacidad por diseño.',
      privacyBody: 'Todo funciona en este navegador y tu progreso se guarda solo aquí, para que puedas continuar otro día. No se pide tu nombre ni se envía ninguna respuesta a Internet.',
      clearData: 'Borrar datos guardados',

      howTitle: '¿Cómo decide el siguiente ejercicio?',
      howBody1: 'El recurso no sigue una lista fija. Trata cada respuesta como evidencia parcial, actualiza una distribución de probabilidades (¡usa Bayes contigo!) y busca una actividad informativa y adecuada a tu nivel actual.',
      howBody2: 'Una pista reduce el peso del acierto. En la práctica, la evidencia antigua pierde peso poco a poco para que el mapa refleje tu estado reciente.',

      // Sesión
      exercise: 'Ejercicio',
      hintButton: 'Necesito una pista',
      hintLabel: 'Pista',
      checkAnswer: 'Comprobar respuesta',
      chooseAnswerError: 'Elige una opción antes de comprobar.',
      next: 'Siguiente ejercicio',
      seeResult: 'Ver mi orientación',
      finishPractice: 'Terminar',
      reusedNote: 'Ejercicio de repaso: como ya viste su corrección, acertarlo cuenta menos en tu estimación; fallarlo cuenta igual.',
      feedbackCorrect: 'Bien razonado',
      feedbackReview: 'Vamos a revisarlo',
      hintedNote: 'La pista te ha ayudado: el acierto cuenta como evidencia parcial.',
      reusedCredit: 'Este era un ejercicio de repaso ya visto: el acierto cuenta como evidencia parcial.',
      calmNote: 'Hagamos una pausa breve. El patrón está siendo algo irregular. Respira, lee con calma y continúa cuando quieras.',

      modeDiagnostic: 'Diagnóstico',
      modePractice: 'Práctica adaptativa',
      modePracticeDirected: 'Práctica dirigida',
      modePrereq: 'Conocimientos previos',
      phaseExplore: 'Exploración inicial',
      phaseReinforce: 'Refuerzo',
      phaseCheck: 'Comprobación de base',

      mapTitle: 'Tu mapa',
      mapProvisional: 'Mapa provisional',
      mapRecent: 'Tu mapa reciente',
      mapIntro: 'Se basa en la evidencia disponible; «sin datos» no significa dificultad.',
      tracking: 'Seguimiento',

      // Resultado (alumno)
      yourNextStep: 'Tu siguiente paso',
      practiceNow: 'Practicar ahora',
      exportSummary: 'Guardar resumen local',
      provisionalNote: 'La evidencia no ha convergido del todo o el patrón ha sido irregular. Interpreta esta orientación como provisional.',
      globalEstimate: 'Estimación global',
      strengthsTitle: 'Fortalezas observadas',
      noStrengths: 'Aún no hay una fortaleza con evidencia suficiente; eso no significa que no exista.',
      spreadKicker: 'Resultado repartido',
      spreadTitle: 'La evidencia encaja con más de un nivel',
      spreadBody: 'Por eso la recomendación se centra en la tarea que conviene practicar y no en una etiqueta única.',
      hypothesesKicker: 'Ideas para comprobar juntos, no etiquetas',
      hypothesesTitle: 'Conviene mirar estas ideas',

      // Resultado prerrequisitos
      prereqResultKicker: 'Conocimientos previos',
      prereqReviewKicker: 'Qué repasar antes de Bayes',
      prereqAllOk: 'Tienes la base preparada para el teorema de Bayes',
      prereqAllOkBody: 'No se detectan carencias en los prerrequisitos con la evidencia recogida. Puedes pasar al diagnóstico o directamente a la práctica.',
      prereqReviewTitle: 'Antes de Bayes, conviene repasar',
      prereqReviewBody: 'Estas bases aparecen poco firmes. Repásalas en la teoría; después, el teorema de Bayes se entiende mucho mejor.',
      prereqUncertain: 'Sin datos suficientes para confirmar',
      goTheory: 'Ir a la teoría',
      goDiagnostic: 'Hacer el diagnóstico de Bayes',
      reviewItem: 'Repasar',

      // Vista docente
      teacherDetails: 'Información para el profesorado',
      teacherIntroBayes: 'Modelo combinado A+C: nivel ordinal global y por categorías, más factores de error independientes (prior informativo P(error)=0,25). Las probabilidades son estimaciones del recurso, no una calificación ni una calibración psicométrica empírica.',
      teacherIntroPrereq: 'Diagnóstico multifactorial (perfil C): un factor binario por prerrequisito con prior informativo P(carencia)=0,25. Se reporta presente / ausente / indeterminado por factor, con su muestra mínima de evidencia.',
      posteriorTitle: 'Distribución posterior global',
      stopLabel: 'Cierre',
      personFitLabel: 'Ajuste del patrón (lz)',
      categoryTable: 'Evidencia por categoría',
      thCategory: 'Categoría', thAttempts: 'Intentos', thReading: 'Lectura', thTheta: 'θ esperado',
      errorTable: 'Factores de error',
      thHypothesis: 'Hipótesis', thEvidence: 'Evidencia', thState: 'Estado', thProb: 'Prob.',
      prereqTable: 'Prerrequisitos',
      thPrereq: 'Prerrequisito',
      checklistTitle: 'Lista breve de revisión docente',
      checklist: [
        '¿Estos errores aparecen realmente en tu alumnado?',
        '¿Hay alguna pregunta fuera del nivel de 2.º de Bachillerato?',
        '¿Las soluciones y explicaciones son matemáticamente correctas?',
        '¿Falta algún caso importante del teorema de Bayes?',
        '¿El lenguaje es adecuado para tu grupo?',
      ],
      openValidation: 'Abrir la validación Monte Carlo del banco',

      // Estados de factor
      stPresent: 'Hipótesis a revisar',
      stAbsentConfirmed: 'Ausencia confirmada',
      stIndeterminate: 'Indeterminado',
      stNoEvidence: 'Sin evidencia suficiente',

      // Etiquetas de dominio (mapa)
      lvEmpty: 'Sin datos',
      lvEarly: 'Primer indicio',
      lvNeeds: 'Necesita refuerzo',
      lvProgress: 'En proceso',
      lvSolid: 'Sólido',
      lvStrong: 'Reto superado',

      // Confianza
      confConsistent: 'Orientación consistente',
      confProvisional: 'Orientación provisional',
      confRecent: 'Mapa reciente con evidencia suficiente',
      confBuilding: 'Mapa todavía en construcción',

      // Teoría
      theoryTitle: 'Teoría: de la probabilidad básica a Bayes',
      theoryIntro: 'Ocho apartados breves. Puedes leerlos en orden o saltar al que necesites. Los ejemplos usan porcentajes y frecuencias, como en los problemas.',
      theoryReviewHere: 'Repasar este apartado',
      relatedTo: 'Relacionado con',

      // Genéricos
      diagnostic: 'Diagnóstico',
      practice: 'Práctica',
      attempts: 'intentos',
      startNew: 'Empezar de nuevo',
      resume: 'Continuar',
      viewResults: 'Ver resultados',
      confirmRestart: '¿Volver al inicio? Tu avance hasta la última respuesta comprobada queda guardado.',
      confirmClear: 'Se borrará todo el progreso guardado en este navegador. Esta acción no se puede deshacer. ¿Continuar?',
      confirmNewDiagnostic: 'Hay un diagnóstico sin terminar. ¿Descartarlo y empezar uno nuevo?',
      savedDiagnosticUnfinished: (n) => `Diagnóstico sin terminar: ${n} ${n === 1 ? 'ejercicio respondido' : 'ejercicios respondidos'}.`,
      savedDiagnosticDone: (level, date) => `Diagnóstico completado (${date}): ${level}.`,
      savedPractice: (n) => `Práctica guardada: ${n} ${n === 1 ? 'ejercicio' : 'ejercicios'} acumulados.`,
      savedPrereqDone: (date) => `Base comprobada (${date}).`,
      resultStats: (n) => `${n} ${n === 1 ? 'ejercicio' : 'ejercicios'} · las pistas y repasos cuentan como evidencia parcial`,

      nextStepTitle: (nextStep) => `Tu siguiente paso: ${nextStep}`,
      nextStepGather: 'Tu siguiente paso: reunir algo más de evidencia',
      recWeak: (name, nextStep) => `Empieza por «${name}». Haz dos o tres ejercicios centrados en ${nextStep} y después vuelve a un problema completo para comprobar que lo trasladas.`,
      recNone: 'Sigue practicando hasta tener al menos dos ejercicios de cada bloque; entonces la orientación será más firme.',
      stopReasons: {
        confianza: 'Confianza alcanzada tras cumplir el mínimo.',
        maximo: 'Máximo práctico alcanzado.',
        banco_agotado: 'Banco útil agotado.',
        alumno: 'Práctica finalizada por el alumno.',
      },
    },

    levels: {
      inicial: 'Inicial',
      desarrollo: 'En desarrollo',
      consolidado: 'Consolidado',
      avanzado: 'Avanzado',
    },

    categories: {
      representacion: {
        name: 'Organizar los datos', short: 'Representación',
        desc: 'Traducir un enunciado a una tabla de contingencia o a un árbol de probabilidades.',
        nextStep: 'organizar los datos en una tabla o un árbol antes de calcular',
      },
      probabilidad_total: {
        name: 'Probabilidad total', short: 'Prob. total',
        desc: 'Calcular P(E) sumando la probabilidad de todas las ramas que llevan a E.',
        nextStep: 'calcular P(E) sumando todas las ramas (el denominador de Bayes)',
      },
      formula_bayes: {
        name: 'Fórmula de Bayes', short: 'Fórmula',
        desc: 'Obtener la probabilidad a posteriori P(H|E) con el denominador completo.',
        nextStep: 'aplicar la fórmula de Bayes con el denominador completo',
      },
      interpretacion: {
        name: 'Interpretar el resultado', short: 'Interpretación',
        desc: 'Entender los falsos positivos, la tasa base y la diferencia entre P(H|E) y P(E|H).',
        nextStep: 'interpretar la probabilidad a posteriori y el papel de la tasa base',
      },
    },

    prereqs: {
      fracciones: { name: 'Fracciones y porcentajes', theory: 'th_fracciones', review: 'operar con fracciones y porcentajes' },
      prob_simple: { name: 'Probabilidad simple', theory: 'th_prob_simple', review: 'la regla de Laplace y la escala de 0 a 1' },
      complementario: { name: 'Complementario', theory: 'th_complementario', review: 'la probabilidad del suceso contrario' },
      condicionada: { name: 'Probabilidad condicionada', theory: 'th_condicionada', review: 'el significado de P(A|B)' },
      prob_total: { name: 'Tablas y árboles', theory: 'th_representacion', review: 'leer tablas de contingencia y árboles' },
    },

    // Factores de error del teorema de Bayes: mensaje docente, mensaje al alumno
    // (hipótesis a comprobar) y reparación tras un fallo hacia el distractor.
    factors: {
      invierte_condicional: {
        teacher: 'Confunde P(H|E) con P(E|H) (invierte la condicional).',
        student: 'Comprobemos si estás confundiendo «probabilidad de estar enfermo dado el positivo» con «probabilidad de dar positivo dado que estás enfermo».',
        repair: 'P(H|E) y P(E|H) no son lo mismo. Fíjate en qué dato se conoce (la condición va después de la barra) y cuál se busca.',
      },
      olvida_base: {
        teacher: 'Ignora la probabilidad base (tasa base): responde con la sensibilidad.',
        student: 'Comprobemos el papel de la probabilidad previa: aunque el test sea muy fiable, si la enfermedad es rara, muchos positivos son falsos.',
        repair: 'La fiabilidad del test no es la respuesta. Hay que combinarla con la probabilidad previa (cuántos enfermos hay de partida).',
      },
      denominador_incompleto: {
        teacher: 'Calcula mal el denominador: usa solo la rama de H y olvida P(E|no H).',
        student: 'Comprobemos el denominador: P(E) suma TODAS las ramas que llevan a E, también la de los sanos que dan positivo.',
        repair: 'El denominador es P(E) completo: P(H)·P(E|H) + P(no H)·P(E|no H). Faltaba la rama de los falsos positivos.',
      },
      suma_ramas: {
        teacher: 'Suma probabilidades de una rama en vez de multiplicarlas.',
        student: 'Comprobemos cuándo se multiplica y cuándo se suma en un árbol de probabilidades.',
        repair: 'Al recorrer una rama (dos pasos seguidos) se MULTIPLICAN las probabilidades; solo se suman ramas distintas que llevan al mismo suceso.',
      },
    },

    // -------------------------------------------------------------------------
    // Teoría
    // -------------------------------------------------------------------------
    theory: [
      {
        id: 'th_prob_simple', title: 'Probabilidad básica', related: ['prob_simple'],
        html: `
          <p>La probabilidad de un suceso mide cómo de posible es, en una escala de <strong>0</strong> (imposible) a <strong>1</strong> (seguro). También se expresa en porcentaje.</p>
          <p><strong>Regla de Laplace</strong> (cuando todos los casos son igual de posibles):</p>
          <p>\\( P(A) = \\dfrac{\\text{casos favorables}}{\\text{casos posibles}} \\)</p>
          <p>Ejemplo: en una urna con 3 bolas rojas y 5 azules, \\( P(\\text{roja}) = \\dfrac{3}{8} = 0{,}375 = 37{,}5\\,\\% \\). El error habitual es dividir favorables entre <em>desfavorables</em> (3/5): recuerda que el denominador es el <em>total</em>.</p>
        `,
      },
      {
        id: 'th_fracciones', title: 'Fracciones y porcentajes', related: ['fracciones'],
        html: `
          <p>Una probabilidad se maneja igual como fracción, decimal o porcentaje:</p>
          <p>\\( \\dfrac{1}{4} = 0{,}25 = 25\\,\\% \\qquad \\dfrac{3}{5} = 0{,}6 = 60\\,\\% \\)</p>
          <p>Para pasar de fracción a porcentaje, divide y multiplica por 100. Para calcular el porcentaje de una cantidad, multiplica por la fracción: el 30 % de 200 es \\( 0{,}30 \\cdot 200 = 60 \\).</p>
          <p>En los problemas de Bayes conviertes constantemente porcentajes en frecuencias («el 2 % de 1000 personas son 20»). Dominar esta conversión evita la mayoría de los errores de cálculo.</p>
        `,
      },
      {
        id: 'th_complementario', title: 'Suceso contrario', related: ['complementario'],
        html: `
          <p>El <strong>suceso contrario</strong> \\( \\overline{A} \\) ocurre cuando NO ocurre \\( A \\). Sus probabilidades suman 1:</p>
          <p>\\( P(\\overline{A}) = 1 - P(A) \\)</p>
          <p>Si \\( P(\\text{lluvia}) = 0{,}3 \\), entonces \\( P(\\text{no lluvia}) = 0{,}7 \\). Cuando los sucesos son varios y excluyentes que cubren todos los casos, todas sus probabilidades suman 1.</p>
          <p>Esto es clave en Bayes: si un test detecta al 95 % de los enfermos, se le escapa el 5 %; y si da positivo en el 8 % de los sanos, acierta (negativo) en el 92 % restante.</p>
        `,
      },
      {
        id: 'th_condicionada', title: 'Probabilidad condicionada', related: ['condicionada'],
        html: `
          <p>\\( P(A\\,|\\,B) \\) se lee «probabilidad de \\( A \\) <em>sabiendo que</em> ha ocurrido \\( B \\)». Se calcula restringiéndose a los casos en que ocurre \\( B \\):</p>
          <p>\\( P(A\\,|\\,B) = \\dfrac{P(A \\cap B)}{P(B)} \\)</p>
          <div class="theory-example">
            <p><strong>Ejemplo con números.</strong> En una clase, 12 de los 30 estudiantes practican deporte y 9 de esos 12 aprueban Matemáticas. Si elegimos a alguien que practica deporte, el grupo de referencia ya no son los 30 estudiantes, sino solo los 12 deportistas:</p>
            <p>\\( P(\\text{aprueba}|\\text{deporte}) = \\dfrac{9}{12} = 0{,}75 = 75\\,\\% \\)</p>
            <p>En cambio, \\(P(\\text{aprueba y deporte})=9/30=30\\,\\%\\). Dividir entre 30 respondería a otra pregunta.</p>
          </div>
          <p><strong>El orden importa muchísimo.</strong> \\( P(A|B) \\) y \\( P(B|A) \\) suelen ser muy distintas. «La probabilidad de que llueva si está nublado» no es «la probabilidad de que esté nublado si llueve».</p>
          <p>De aquí sale la regla del producto: \\( P(A \\cap B) = P(B)\\cdot P(A|B) \\). Recorrer dos pasos de un árbol es multiplicar.</p>
        `,
      },
      {
        id: 'th_representacion', title: 'Tablas y árboles', related: ['prob_total', 'representacion'],
        html: `
          <p>Casi todo problema de Bayes se resuelve organizando los datos. Dos herramientas:</p>
          <p><strong>Tabla de contingencia:</strong> cruza dos características (por ejemplo, enfermo/sano y test +/−). Cada casilla es una frecuencia; los márgenes son los totales.</p>
          <p><strong>Árbol de probabilidades:</strong> primero se ramifica por la causa (enfermo/sano) y luego por el resultado (test +/−). En cada rama se <em>multiplican</em> las probabilidades de los dos pasos.</p>
          <div class="theory-example">
            <p><strong>Ejemplo con 100 personas.</strong> Hay 10 enfermas y 90 sanas. El test da positivo al 80 % de las enfermas y al 20 % de las sanas.</p>
            <div class="table-scroll">
              <table class="mini-table theory-table">
                <caption>Tabla de contingencia (frecuencias)</caption>
                <thead><tr><th></th><th>Positivo</th><th>Negativo</th><th>Total</th></tr></thead>
                <tbody>
                  <tr><th>Enferma</th><td>8</td><td>2</td><td>10</td></tr>
                  <tr><th>Sana</th><td>18</td><td>72</td><td>90</td></tr>
                  <tr><th>Total</th><td>26</td><td>74</td><td>100</td></tr>
                </tbody>
              </table>
            </div>
            <div class="probability-tree" role="img" aria-label="Árbol: enferma 0,10 conduce a positivo 0,80 y negativo 0,20; sana 0,90 conduce a positivo 0,20 y negativo 0,80">
              <div class="tree-root">Persona</div>
              <div class="tree-branch"><strong>Enferma · 0,10</strong><span>→ Positivo · 0,80 ⇒ \\(0{,}10\\cdot0{,}80=0{,}08\\)</span><span>→ Negativo · 0,20 ⇒ \\(0{,}10\\cdot0{,}20=0{,}02\\)</span></div>
              <div class="tree-branch"><strong>Sana · 0,90</strong><span>→ Positivo · 0,20 ⇒ \\(0{,}90\\cdot0{,}20=0{,}18\\)</span><span>→ Negativo · 0,80 ⇒ \\(0{,}90\\cdot0{,}80=0{,}72\\)</span></div>
            </div>
            <p>La tabla muestra cantidades; el árbol, probabilidades. Ambos contienen la misma información: por ejemplo, la rama «enferma y positivo» es \\(8/100=0{,}08\\).</p>
          </div>
          <p>Pasar el enunciado a una de estas dos representaciones convierte un problema confuso en una cuenta ordenada. Con frecuencias naturales («de 1000 personas…») casi se resuelve solo.</p>
        `,
      },
      {
        id: 'th_prob_total', title: 'Teorema de la probabilidad total', related: ['probabilidad_total'],
        html: `
          <p>Si un suceso \\( E \\) puede llegar por varias causas excluyentes \\( H_1, H_2, \\dots \\) que cubren todos los casos, su probabilidad total es la <strong>suma de todas las ramas</strong>:</p>
          <p>\\( P(E) = P(H_1)\\,P(E|H_1) + P(H_2)\\,P(E|H_2) + \\dots \\)</p>
          <p>Con dos causas (enfermo / sano):</p>
          <p>\\( P(+) = P(\\text{enf})\\,P(+|\\text{enf}) + P(\\text{sano})\\,P(+|\\text{sano}) \\)</p>
          <div class="theory-example">
            <p><strong>Ejemplo.</strong> En el caso anterior, un positivo puede proceder de una persona enferma o de una sana. Sumamos las dos ramas positivas:</p>
            <p>\\( P(+) = 0{,}10\\cdot0{,}80 + 0{,}90\\cdot0{,}20 = 0{,}08+0{,}18=0{,}26 \\)</p>
            <p>Por tanto, el test da positivo al 26 % de las personas: 26 de cada 100, tal como muestra la columna «Positivo» de la tabla.</p>
          </div>
          <p>Este valor es exactamente el <strong>denominador</strong> del teorema de Bayes. El error más común es olvidar la segunda rama (los falsos positivos de los sanos).</p>
        `,
      },
      {
        id: 'th_bayes', title: 'El teorema de Bayes', related: ['formula_bayes'],
        html: `
          <p>Bayes «da la vuelta» a la condicional: de \\( P(E|H) \\) (lo que sabemos del test) a \\( P(H|E) \\) (lo que queremos saber del paciente):</p>
          <p>\\( P(H|E) = \\dfrac{P(H)\\,P(E|H)}{P(E)} = \\dfrac{P(H)\\,P(E|H)}{P(H)\\,P(E|H) + P(\\overline H)\\,P(E|\\overline H)} \\)</p>
          <div class="theory-example">
            <p><strong>Ejemplo.</strong> Retomamos la tabla: hay 26 positivos, pero solo 8 corresponden a personas enfermas. Bayes obtiene esa misma proporción usando las probabilidades del árbol:</p>
            <p>\\( P(\\text{enf}|+) = \\dfrac{0{,}10\\cdot0{,}80}{0{,}10\\cdot0{,}80+0{,}90\\cdot0{,}20} = \\dfrac{0{,}08}{0{,}26} = \\dfrac{8}{26} \\approx 0{,}308 \\)</p>
            <p>Por tanto, si el resultado es positivo, la probabilidad de estar enfermo es aproximadamente el <strong>30,8 %</strong>, no el 80 %. El 80 % era \\(P(+|\\text{enf})\\), la condicional en el sentido contrario.</p>
          </div>
        `,
      },
      {
        id: 'th_interpretacion', title: 'Interpretar el resultado', related: ['interpretacion'],
        html: `
          <p>Dos ideas que conviene tener siempre presentes:</p>
          <p><strong>La tasa base manda.</strong> Un test muy bueno sobre una enfermedad rara produce muchos falsos positivos, porque hay muchísimas más personas sanas que enfermas. Ignorar la probabilidad previa lleva a sobreestimar el riesgo.</p>
          <p><strong>P(H|E) no es P(E|H).</strong> «El 90 % de los enfermos dan positivo» no significa «el 90 % de los positivos están enfermos». Confundirlas es la <em>falacia de la condicional transpuesta</em>.</p>
          <p>Una segunda evidencia (repetir el test) actualiza de nuevo: el posterior de la primera vez se convierte en el prior de la segunda. Así la probabilidad sí puede subir mucho tras dos positivos.</p>
        `,
      },
    ],

    // -------------------------------------------------------------------------
    // Textos del banco: strings[id](p, v, V) -> { prompt, hint, explanation, options? }
    // El orden de las opciones textuales debe coincidir con correct/trap del banco.
    // -------------------------------------------------------------------------
    bank: {
      // --- Prerrequisitos ---
      pf01: (p, v, V) => ({
        prompt: `¿Cuánto es el <strong>${p.pctA} %</strong> de <strong>${p.N}</strong>?`,
        hint: 'Multiplica la cantidad por el porcentaje escrito como decimal (por ejemplo, 30 % = 0,30).',
        explanation: `El ${p.pctA} % de ${p.N} es \\( ${V.numTex(p.pctA / 100)} \\cdot ${p.N} = ${v.answer} \\).`,
      }),
      pf02: (p, v, V) => ({
        prompt: `Expresa \\( ${V.fracTex(p.a, p.b)} \\) como porcentaje.`,
        hint: 'Divide el numerador entre el denominador y multiplica por 100.',
        explanation: `\\( ${V.fracTex(p.a, p.b)} = ${V.numTex(p.a / p.b)} = ${V.num(v.answer)}\\,\\% \\). No se concatenan las cifras: 3/4 no es 34 %.`,
      }),
      pf03: (p, v, V) => ({
        prompt: `En una bolsa, <strong>${p.num1} de cada ${p.den}</strong> bolas son rojas. ¿Qué fracción <em>no</em> son rojas?`,
        hint: 'Las que no son rojas son el resto respecto del total.',
        explanation: `Del total ${p.den}, no son rojas \\( ${p.den} - ${p.num1} = ${v.rest} \\), es decir, \\( ${V.fracTex(v.rest, p.den)} \\).`,
      }),
      ps01: (p, v, V) => ({
        prompt: `Una urna tiene <strong>${p.a} bolas rojas</strong> y <strong>${p.b} azules</strong>. Sacas una al azar. ¿Cuánto vale \\( P(\\text{roja}) \\)?`,
        hint: 'Regla de Laplace: favorables entre el total (rojas + azules).',
        explanation: `\\( P(\\text{roja}) = \\dfrac{${p.a}}{${p.a}+${p.b}} = \\dfrac{${p.a}}{${v.total}} = ${V.num(v.answer)} \\). El denominador es el total, no las azules.`,
      }),
      ps02: (p, v, V) => ({
        prompt: '¿Cuál de estos valores <strong>no puede</strong> ser una probabilidad?',
        options: [`${V.num(p.valid)}`, '0', `${V.num(p.impossible)}`, '1'],
        hint: 'Una probabilidad siempre está entre 0 y 1 (ambos incluidos).',
        explanation: `\\( ${V.numTex(p.impossible)} \\) es mayor que 1, así que no puede ser una probabilidad. 0 y 1 sí son válidos (imposible y seguro).`,
      }),
      pc01: (p, v, V) => ({
        prompt: `Si \\( P(A) = ${V.num(p.pa)} \\), ¿cuánto vale \\( P(\\overline{A}) \\) (el suceso contrario)?`,
        hint: 'El contrario cumple P(A) + P(no A) = 1.',
        explanation: `\\( P(\\overline{A}) = 1 - ${V.numTex(p.pa)} = ${V.num(v.answer)} \\).`,
      }),
      pc02: (p, v, V) => ({
        prompt: `Un semáforo está en verde con probabilidad \\( ${V.num(p.a)} \\) y en ámbar con \\( ${V.num(p.b)} \\). Si solo puede estar en verde, ámbar o rojo, ¿cuál es \\( P(\\text{rojo}) \\)?`,
        hint: 'Los tres estados cubren todos los casos, así que sus probabilidades suman 1.',
        explanation: `\\( P(\\text{rojo}) = 1 - ${V.numTex(p.a)} - ${V.numTex(p.b)} = ${V.num(v.answer)} \\).`,
      }),
      cd01: (p, v, V) => ({
        prompt: `En un grupo de <strong>${p.total}</strong> personas, <strong>${v.nb}</strong> usan gafas y, de esas, <strong>${p.ab}</strong> son zurdas. Si eliges a alguien que usa gafas, ¿cuál es \\( P(\\text{zurda} \\mid \\text{gafas}) \\)?`,
        hint: 'Condicionar a «usa gafas» significa mirar solo dentro de ese grupo.',
        explanation: `\\( P(\\text{zurda}\\mid\\text{gafas}) = \\dfrac{${p.ab}}{${v.nb}} = ${V.num(v.answer)} \\). Dividir entre el total (${p.total}) daría \\( P(\\text{zurda y gafas}) \\), que es otra cosa.`,
      }),
      cd02: (p, v, V) => ({
        prompt: `De <strong>${v.na}</strong> personas que hacen deporte, <strong>${p.ab}</strong> duermen bien. ¿Cuál es \\( P(\\text{duerme bien} \\mid \\text{hace deporte}) \\)?`,
        hint: 'La condición «hace deporte» es el grupo de referencia: el denominador.',
        explanation: `\\( P(\\text{duerme bien}\\mid\\text{deporte}) = \\dfrac{${p.ab}}{${v.na}} = ${V.num(v.answer)} \\). Cuidado con invertir la condición.`,
      }),
      pt01: (p, v, V) => ({
        prompt: `La máquina A fabrica el <strong>${V.pct(p.w1)} %</strong> de las piezas y falla el <strong>${V.pct(p.c1)} %</strong>; la B fabrica el resto y falla el <strong>${V.pct(p.c2)} %</strong>. ¿Cuál es \\( P(\\text{pieza defectuosa}) \\)?`,
        hint: 'Suma las dos ramas, cada una ponderada por cuántas piezas fabrica su máquina.',
        explanation: `\\( P(\\text{def}) = ${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)} + ${V.numTex(v.w2)}\\cdot${V.numTex(p.c2)} = ${V.num(v.answer)} \\). Sumar solo ${V.pct(p.c1)} % + ${V.pct(p.c2)} % ignoraría cuántas piezas hace cada máquina.`,
      }),
      pt02: (p, v, V) => ({
        prompt: `Observa la tabla. ¿Cuál es la probabilidad de que una persona elegida al azar presente el rasgo <strong>E</strong>?
          <table class="mini-table"><thead><tr><th></th><th>E</th><th>no E</th></tr></thead>
          <tbody><tr><th>Grupo A</th><td>${p.ae}</td><td>${p.aNe}</td></tr>
          <tr><th>Grupo B</th><td>${p.be}</td><td>${p.bNe}</td></tr></tbody></table>`,
        hint: 'Suma toda la columna E y divide entre el total de personas.',
        explanation: `Con E hay \\( ${p.ae}+${p.be}=${v.ne} \\) de \\( ${v.total} \\): \\( P(E) = \\dfrac{${v.ne}}{${v.total}} = ${V.num(v.answer)} \\).`,
      }),

      ps03: (p, v, V) => ({
        prompt: `Un dado de 6 caras tiene <strong>${p.k}</strong> ${p.k === 1 ? 'cara pintada' : 'caras pintadas'} de rojo. Lo lanzas. ¿Cuál es \\( P(\\text{sale roja}) \\)?`,
        hint: 'Regla de Laplace: caras rojas entre el total de caras (6).',
        explanation: `\\( P(\\text{roja}) = \\dfrac{${p.k}}{6} = ${V.num(v.answer)} \\). El denominador es el total de caras, no las que no son rojas.`,
      }),
      pc03: (p, v, V) => ({
        prompt: `En una diana, la probabilidad de dar en la zona roja es \\( ${V.num(p.x)} \\). ¿Cuál es la probabilidad de <strong>no</strong> dar en rojo?`,
        hint: 'Dar en rojo y no dar en rojo son sucesos contrarios: suman 1.',
        explanation: `\\( P(\\text{no rojo}) = 1 - ${V.numTex(p.x)} = ${V.num(v.answer)} \\).`,
      }),
      cd03: (p, v, V) => ({
        prompt: `En una clase de <strong>${p.total}</strong> alumnos, <strong>${p.nb}</strong> estudian idiomas y, de esos, <strong>${p.ab}</strong> tocan un instrumento. Si eliges a alguien que estudia idiomas, ¿cuál es \\( P(\\text{instrumento} \\mid \\text{idiomas}) \\)?`,
        hint: 'Condicionar a «estudia idiomas» significa mirar solo dentro de ese grupo.',
        explanation: `\\( P(\\text{instrumento}\\mid\\text{idiomas}) = \\dfrac{${p.ab}}{${p.nb}} = ${V.num(v.answer)} \\). Dividir entre el total (${p.total}) daría la probabilidad conjunta, no la condicionada.`,
      }),
      pt03p: (p, v, V) => ({
        prompt: `Eliges la caja A con probabilidad \\( ${V.num(p.w1)} \\) y la caja B con la probabilidad restante. La caja A da premio con probabilidad \\( ${V.num(p.c1)} \\) y la B con \\( ${V.num(p.c2)} \\). Después sacas una bola. ¿Cuál es \\( P(\\text{premio}) \\)?`,
        hint: 'Probabilidad total: suma cada rama (caja × premio de esa caja).',
        explanation: `\\( P(\\text{premio}) = ${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)} + ${V.numTex(v.w2)}\\cdot${V.numTex(p.c2)} = ${V.num(v.answer)} \\). No se suman ${V.pct(p.c1)} % + ${V.pct(p.c2)} % sin ponderar.`,
      }),

      // --- Bayes: representación ---
      rp01: (p, v, V) => ({
        prompt: `${disease(p, V)}<br>¿Qué proporción de la población está <strong>enferma y da positivo</strong>?`,
        hint: 'Es una sola rama del árbol: primero enfermo, luego positivo. Se multiplican.',
        explanation: `\\( P(\\text{enf} \\cap +) = P(\\text{enf})\\cdot P(+|\\text{enf}) = ${V.numTex(p.pr)}\\cdot${V.numTex(p.se)} = ${V.num(v.answer)} \\). Recorrer una rama es multiplicar, no sumar.`,
      }),
      rp02: (p, v, V) => ({
        prompt: `${weather(p, V)}<br>¿Qué proporción de los días <strong>llueve pero la predicción no anuncia lluvia</strong>?`,
        hint: 'Rama: primero día lluvioso y después predicción sin lluvia. La segunda probabilidad es el complementario.',
        explanation: `\\( P(\\text{lluvia} \\cap \\text{no anuncia}) = ${V.numTex(p.pr)}\\cdot(1-${V.numTex(p.se)}) = ${V.numTex(p.pr)}\\cdot${V.numTex(1 - p.se)} = ${V.num(v.answer)} \\).`,
      }),
      rp03: (p, v, V) => ({
        prompt: `Una tabla recoge ${p.total} personas según tengan la condición <strong>H</strong> y según el resultado <strong>E</strong>:
          <table class="mini-table"><thead><tr><th></th><th>E</th><th>no E</th></tr></thead>
          <tbody><tr><th>H</th><td>${p.he}</td><td>${p.hNe}</td></tr>
          <tr><th>no H</th><td>${p.nhe}</td><td>${p.total - p.he - p.hNe - p.nhe}</td></tr></tbody></table>
          De las personas con <strong>E</strong>, ¿qué proporción tiene <strong>H</strong>? Es decir, \\( P(H|E) \\).`,
        hint: 'Mira solo la columna E. ¿Qué fracción de esa columna está en la fila H?',
        explanation: `Con E hay \\( ${p.he}+${p.nhe}=${v.ne} \\), y de ellas \\( ${p.he} \\) tienen H: \\( P(H|E) = \\dfrac{${p.he}}{${v.ne}} = ${V.num(v.answer)} \\). Dividir por la fila H (${v.nh}) daría \\( P(E|H) \\).`,
      }),
      rp04: (p, v, V) => ({
        prompt: `${spam(p, V)}<br>¿Qué proporción de todos los mensajes es <strong>legítima pero acaba marcada como correo no deseado</strong>?`,
        hint: 'Rama de los mensajes legítimos: P(legítimo) por P(marcado | legítimo).',
        explanation: `\\( P(\\text{legítimo} \\cap \\text{marcado}) = (1-${V.numTex(p.pr)})\\cdot${V.numTex(p.fp)} = ${V.numTex(1 - p.pr)}\\cdot${V.numTex(p.fp)} = ${V.num(v.answer)} \\).`,
      }),
      rp05: (p, v, V) => ({
        prompt: `En un taller, la máquina A fabrica el <strong>${V.pct(p.w1)} %</strong> de las piezas y la máquina B el resto. Salen defectuosas el <strong>${V.pct(p.c1)} %</strong> de las piezas de A y el <strong>${V.pct(p.c2)} %</strong> de las de B. Elegida una pieza al azar, ¿cuál es la probabilidad de que sea <strong>de B y defectuosa</strong>?`,
        hint: 'Es una rama del árbol: primero B, luego defectuosa. Las probabilidades de una rama se multiplican.',
        explanation: `\\( P(B \\cap D) = P(B)\\cdot P(D|B) = ${V.numTex(v.w2)}\\cdot${V.numTex(p.c2)} = ${V.num(v.answer)} \\). Sumar \\( ${V.numTex(v.w2)} + ${V.numTex(p.c2)} \\) mezcla dos probabilidades que no se refieren al mismo experimento.`,
      }),

      // --- Bayes: probabilidad total ---
      tp01: (p, v, V) => ({
        prompt: `${alarm(p, V)}<br>¿Cuál es la probabilidad total de que la alarma <strong>se active una noche cualquiera</strong>?`,
        hint: 'Suma las dos ramas que activan la alarma: con intrusión y sin intrusión.',
        explanation: `\\( P(\\text{alarma}) = ${V.numTex(p.pr)}\\cdot${V.numTex(p.se)} + ${V.numTex(1 - p.pr)}\\cdot${V.numTex(p.fp)} = ${V.num(v.answer)} \\). Hay que incluir tanto las alarmas verdaderas como las falsas.`,
      }),
      tp02: (p, v, V) => ({
        prompt: `${disease(p, V)}<br>Calcula \\( P(+) \\), la probabilidad total de dar positivo.`,
        hint: 'Cada verosimilitud va ponderada por su probabilidad previa antes de sumar.',
        explanation: `\\( P(+) = ${V.numTex(p.pr)}\\cdot${V.numTex(p.se)} + ${V.numTex(1 - p.pr)}\\cdot${V.numTex(p.fp)} = ${V.num(v.answer)} \\). Sumar ${V.pct(p.se)} % + ${V.pct(p.fp)} % (sin ponderar) no tiene sentido.`,
      }),
      tp03: (p, v, V) => ({
        prompt: `Eliges la urna A con probabilidad \\( ${V.num(p.w1)} \\) y la urna B con la probabilidad restante. La urna A da premio con probabilidad \\( ${V.num(p.c1)} \\) y la B con \\( ${V.num(p.c2)} \\). Después sacas una bola. ¿Cuál es \\( P(\\text{premio}) \\)?`,
        hint: 'Probabilidad total: suma cada rama (urna × premio de esa urna).',
        explanation: `\\( P(\\text{premio}) = ${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)} + ${V.numTex(v.w2)}\\cdot${V.numTex(p.c2)} = ${V.num(v.answer)} \\).`,
      }),
      tp04: (p, v, V) => ({
        prompt: `${fraud(p, V)}<br>Calcula la probabilidad total de que una operación sea <strong>señalada por el sistema</strong>.`,
        hint: 'Suma las operaciones fraudulentas señaladas y las legítimas señaladas por error.',
        explanation: `\\( P(\\text{señalada}) = ${V.numTex(p.pr)}\\cdot${V.numTex(p.se)} + ${V.numTex(1 - p.pr)}\\cdot${V.numTex(p.fp)} = ${V.num(v.answer)} \\). Las operaciones legítimas pueden aportar muchas alertas porque son mucho más numerosas.`,
      }),
      tp05: (p, v, V) => ({
        prompt: `Una tienda recibe artículos de tres proveedores: el <strong>${V.pct(p.w1)} %</strong> del primero, el <strong>${V.pct(p.w2)} %</strong> del segundo y el resto del tercero. Presentan defectos el <strong>${V.pct(p.c1)} %</strong>, el <strong>${V.pct(p.c2)} %</strong> y el <strong>${V.pct(p.c3)} %</strong> de sus artículos, respectivamente. ¿Cuál es la probabilidad de que un artículo elegido al azar sea <strong>defectuoso</strong>?`,
        hint: 'Probabilidad total con tres ramas: suma cada proveedor multiplicado por su tasa de defectos.',
        explanation: `\\( P(D) = ${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)} + ${V.numTex(p.w2)}\\cdot${V.numTex(p.c2)} + ${V.numTex(v.w3)}\\cdot${V.numTex(p.c3)} = ${V.num(v.answer)} \\). Quedarse con una sola rama olvida los defectos de los otros proveedores.`,
      }),

      // --- Bayes: fórmula ---
      bf01: (p, v, V) => ({
        prompt: `${disease(p, V)}<br>Si una persona <strong>da positivo</strong>, ¿cuál es la probabilidad de que <strong>esté enferma</strong>, \\( P(\\text{enf}|+) \\)?`,
        hint: 'Numerador: la rama de los enfermos positivos. Denominador: todos los positivos.',
        explanation: `\\( P(\\text{enf}|+) = \\dfrac{${V.numTex(p.pr)}\\cdot${V.numTex(p.se)}}{${V.numTex(p.pr)}\\cdot${V.numTex(p.se)} + ${V.numTex(1 - p.pr)}\\cdot${V.numTex(p.fp)}} = ${V.num(v.answer)} \\). La sensibilidad (${V.pct(p.se)} %) no es la respuesta.`,
      }),
      bf02: (p, v, V) => ({
        prompt: `${spam(p, V)}<br>Si un mensaje ha sido marcado, calcula \\( P(\\text{correo no deseado}|\\text{marcado}) \\) con Bayes.`,
        hint: 'El denominador incluye todos los mensajes marcados: correo no deseado y mensajes legítimos.',
        explanation: `\\( P(\\text{no deseado}|\\text{marcado}) = \\dfrac{${V.numTex(v.num)}}{${V.numTex(V.totalProbability(p.pr, p.se, p.fp))}} = ${V.num(v.answer)} \\). Usar solo el numerador olvidaría los mensajes legítimos marcados por error.`,
      }),
      bf03: (p, v, V) => ({
        prompt: `${weather(p, V)}<br>Si la predicción anuncia lluvia, ¿cuál es \\( P(\\text{lluvia}|\\text{anuncia lluvia}) \\)?`,
        hint: 'Te piden la probabilidad de lluvia dada la predicción, no la probabilidad de que la predicción acierte cuando llueve.',
        explanation: `\\( P(\\text{lluvia}|\\text{anuncia}) = \\dfrac{${V.numTex(p.pr)}\\cdot${V.numTex(p.se)}}{${V.numTex(V.totalProbability(p.pr, p.se, p.fp))}} = ${V.num(v.answer)} \\), distinta de \\( P(\\text{anuncia}|\\text{lluvia}) = ${V.pct(p.se)}\\,\\% \\).`,
      }),
      bf04: (p, v, V) => ({
        prompt: `En una competición participan <strong>${p.total}</strong> deportistas y <strong>${p.ill}</strong> han usado una sustancia prohibida. El control detecta al <strong>${V.pct(p.se)} %</strong> de quienes la han usado y da positivo en el <strong>${V.pct(p.fp)} %</strong> de quienes no la han usado. Si un control da positivo, ¿cuál es la probabilidad de que el deportista haya usado la sustancia?`,
        hint: 'Cuenta positivos verdaderos y positivos de deportistas limpios. Después divide los verdaderos entre todos los positivos.',
        explanation: `Positivos verdaderos: \\( ${v.truePos} \\); positivos de deportistas limpios: \\( ${v.falsePos} \\). La probabilidad pedida es \\( \\dfrac{${v.truePos}}{${v.truePos}+${v.falsePos}} = ${V.num(v.answer)} \\).`,
      }),
      bf05: (p, v, V) => ({
        prompt: `La máquina A fabrica el <strong>${V.pct(p.w1)} %</strong> de las piezas y la B el resto. Salen defectuosas el <strong>${V.pct(p.c1)} %</strong> de las piezas de A y el <strong>${V.pct(p.c2)} %</strong> de las de B. Si una pieza elegida al azar <strong>resulta defectuosa</strong>, ¿cuál es la probabilidad de que la haya fabricado <strong>A</strong>?`,
        hint: 'Te piden P(A | defectuosa), no P(defectuosa | A). Bayes: rama defectuosa de A entre todas las ramas defectuosas.',
        explanation: `\\( P(A|D) = \\dfrac{${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)}}{${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)} + ${V.numTex(v.w2)}\\cdot${V.numTex(p.c2)}} = ${V.num(v.answer)} \\), muy distinta de \\( P(D|A) = ${V.pct(p.c1)}\\,\\% \\).`,
      }),

      // --- Bayes: interpretación (conceptuales) ---
      in01: (p, v, V) => ({
        prompt: `${disease(p, V)}<br>Una persona da <strong>positivo</strong>. ¿Qué afirmación es la más correcta?`,
        options: [
          `Casi seguro que está enferma, porque el test acierta el ${V.pct(p.se)} %.`,
          'Todavía es bastante probable que sea un falso positivo, porque la enfermedad es muy rara.',
          'Es imposible decir nada sin repetir el test.',
          'La probabilidad de estar enferma coincide exactamente con la sensibilidad del test.',
        ],
        hint: 'Piensa en cuánta gente sana hay comparada con la enferma.',
        explanation: 'Como la enfermedad es rara, hay muchísimos más sanos y sus falsos positivos pueden tener mucho peso. Por eso un positivo aislado no permite identificar la probabilidad de estar enfermo con la sensibilidad del test.',
      }),
      in02: (p, v, V) => ({
        prompt: `Un test tiene una sensibilidad del <strong>${V.pct(p.se)} %</strong>: \\( P(+|\\text{enf}) = ${V.pct(p.se)}\\,\\% \\). ¿Qué significa exactamente?`,
        options: [
          `Que el ${V.pct(p.se)} % de quienes dan positivo están enfermos.`,
          `Que el ${V.pct(p.se)} % de la población está enferma.`,
          `Que el ${V.pct(p.se)} % de los enfermos dan positivo en el test.`,
          `Que el test se equivoca el ${V.pct(p.se)} % de las veces.`,
        ],
        hint: 'La condición (después de la barra) es «estar enfermo». Se parte de los enfermos.',
        explanation: `\\( P(+|\\text{enf}) \\) parte de los enfermos y mide cuántos dan positivo. Decir que «el ${V.pct(p.se)} % de los positivos están enfermos» es \\( P(\\text{enf}|+) \\): la condicional invertida.`,
      }),
      in03: (p, v, V) => ({
        prompt: `${classifier(p, V)}<br>Si la IA señala una imagen, ¿cuál es realmente \\( P(\\text{especie presente}|\\text{señalada}) \\)?`,
        hint: 'Aplica Bayes: combina la frecuencia previa de la especie con el comportamiento de la IA.',
        explanation: `\\( P(\\text{especie}|\\text{señalada}) = ${V.num(v.answer)} \\), distinta del ${V.pct(p.se)} % de detección. La baja frecuencia inicial de la especie influye mucho en el resultado.`,
      }),
      in04: (p, v, V) => ({
        prompt: `${disease(p, V)}<br>Tras un primer positivo, \\( P(\\text{enf}) \\) sube a \\( ${V.num(v.post1)} \\). Repites un test independiente y <strong>vuelve a dar positivo</strong>. ¿Cuál es ahora la probabilidad de estar enfermo?`,
        hint: 'El posterior anterior se convierte en la nueva probabilidad previa. Aplica Bayes otra vez.',
        explanation: `Con prior \\( ${V.num(v.post1)} \\): \\( P(\\text{enf}|++) = ${V.num(v.answer)} \\). Dos evidencias independientes se acumulan, por eso ahora sí sube mucho.`,
      }),
      in05: (p, v, V) => ({
        prompt: `${fraud(p, V)}<br>Con estos datos, \\( P(\\text{fraude}|\\text{señalada}) \\approx ${V.pct(v.post)}\\,\\% \\). Si el fraude fuera <strong>mucho más frecuente</strong> y el sistema no cambiara, ¿qué pasaría con esa probabilidad?`,
        options: [
          'No cambiaría, porque el funcionamiento del sistema es el mismo.',
          'Aumentaría, porque la probabilidad previa pesa en el resultado.',
          'Disminuiría, porque habría más falsos positivos.',
          'Pasaría a ser exactamente el porcentaje de fraudes detectados.',
        ],
        hint: 'Bayes combina el comportamiento del sistema con la frecuencia previa del fraude.',
        explanation: 'El posterior depende del detector y de la probabilidad previa: con más operaciones fraudulentas, las alertas verdaderas pesan más frente a las falsas y \\( P(\\text{fraude}|\\text{señalada}) \\) aumenta.',
      }),
    },
  };
});
