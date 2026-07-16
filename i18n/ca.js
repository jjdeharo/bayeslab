(function (root, factory) {
  const pack = factory();
  root.BayesI18N = root.BayesI18N || {};
  root.BayesI18N.ca = pack;
  if (typeof module === 'object' && module.exports) module.exports = pack;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Descripció estàndard de l'escenari malaltia/prova (freqüències en %).
  function disease(p, V) {
    return `Una malaltia afecta un <strong>${V.pct(p.pr)} %</strong> de la població. `
      + `Una prova detecta un <strong>${V.pct(p.se)} %</strong> dels malalts (sensibilitat) `
      + `i dona positiu en un <strong>${V.pct(p.fp)} %</strong> de les persones sanes (falsos positius).`;
  }

  function weather(p, V) {
    return `Plou el <strong>${V.pct(p.pr)} %</strong> dels dies. La predicció anuncia pluja en el <strong>${V.pct(p.se)} %</strong> dels dies plujosos i també en el <strong>${V.pct(p.fp)} %</strong> dels dies sense pluja.`;
  }

  function spam(p, V) {
    return `El <strong>${V.pct(p.pr)} %</strong> dels missatges és correu brossa. El filtre marca el <strong>${V.pct(p.se)} %</strong> del correu brossa i també el <strong>${V.pct(p.fp)} %</strong> dels missatges legítims.`;
  }

  function alarm(p, V) {
    return `Hi ha una intrusió en el <strong>${V.pct(p.pr)} %</strong> de les nits. L'alarma s'activa en el <strong>${V.pct(p.se)} %</strong> de les nits amb intrusió i en el <strong>${V.pct(p.fp)} %</strong> de les nits sense intrusió.`;
  }

  function fraud(p, V) {
    return `El <strong>${V.pct(p.pr)} %</strong> de les operacions és fraudulent. El sistema assenyala el <strong>${V.pct(p.se)} %</strong> dels fraus i també el <strong>${V.pct(p.fp)} %</strong> de les operacions legítimes.`;
  }

  function classifier(p, V) {
    return `Una espècie protegida apareix en el <strong>${V.pct(p.pr)} %</strong> de les imatges d'una càmera. Una IA la identifica en el <strong>${V.pct(p.se)} %</strong> de les imatges on apareix i també assenyala erròniament el <strong>${V.pct(p.fp)} %</strong> de les imatges on no apareix.`;
  }

  return {
    code: 'ca',
    name: 'Català',
    dir: 'ltr',
    dateLocale: 'ca-ES',

    ui: {
      appName: 'BayesLab',
      subject: 'Matemàtiques · 2n de Batxillerat',
      tagline: 'Entén i practica el teorema de Bayes al teu ritme',
      skipLink: 'Vés al contingut',
      langLabel: 'Idioma',
      backHome: "Torna a l'inici",
      footerContent: 'Contingut',
      footerCode: 'Codi',
      footerMethod: 'Metodologia: recursos adaptatius bayesians',

      homeLead: 'Quatre camins que es connecten entre si: repassa la teoria, comprova si tens la base necessària, mesura el teu nivell actual del teorema de Bayes i practica just allò que més et convé.',

      cardTheoryTitle: 'Teoria',
      cardTheoryDesc: 'De la probabilitat bàsica al teorema de Bayes. Explicacions curtes amb exemples per posar-te al dia.',
      cardTheoryAction: 'Llegir la teoria',
      cardPrereqTitle: 'Coneixements previs',
      cardPrereqDesc: 'Comprova si domines les bases (fraccions, probabilitat, condicionada) necessàries per entendre Bayes.',
      cardPrereqAction: 'Comprovar la meva base',
      cardDiagnosticTitle: 'Diagnòstic',
      cardDiagnosticDesc: 'Una sessió adaptativa curta estima el teu nivell actual del teorema de Bayes i què convé reforçar.',
      cardDiagnosticAction: 'Començar diagnòstic',
      cardPracticeTitle: 'Pràctica guiada',
      cardPracticeDesc: 'Exercicis amb pistes i explicacions, ajustats a les teves respostes recents. Sense límit i al teu ritme.',
      cardPracticeAction: 'Practicar',

      privacyTitle: 'Privadesa per disseny.',
      privacyBody: "Tot funciona en aquest navegador i el teu progrés es desa només aquí, perquè puguis continuar un altre dia. No es demana el teu nom ni s'envia cap resposta a Internet.",
      clearData: 'Esborrar les dades desades',

      howTitle: 'Com decideix el següent exercici?',
      howBody1: "El recurs no segueix una llista fixa. Tracta cada resposta com a evidència parcial, actualitza una distribució de probabilitats (fa servir Bayes amb tu!) i busca una activitat informativa i adequada al teu nivell actual.",
      howBody2: "Una pista redueix el pes de l'encert. A la pràctica, l'evidència antiga perd pes de mica en mica perquè el mapa reflecteixi el teu estat recent.",

      // Sessió
      exercise: 'Exercici',
      hintButton: 'Necessito una pista',
      hintLabel: 'Pista',
      checkAnswer: 'Comprovar resposta',
      chooseAnswerError: 'Tria una opció abans de comprovar.',
      next: 'Següent exercici',
      seeResult: 'Veure la meva orientació',
      finishPractice: 'Acabar',
      reusedNote: "Exercici de repàs: com que ja n'has vist la correcció, encertar-lo compta menys en la teva estimació; fallar-lo compta igual.",
      feedbackCorrect: 'Ben raonat',
      feedbackReview: 'Repassem-ho',
      hintedNote: "La pista t'ha ajudat: l'encert compta com a evidència parcial.",
      reusedCredit: "Aquest era un exercici de repàs ja vist: l'encert compta com a evidència parcial.",
      calmNote: 'Fem una pausa breu. El patró està sent una mica irregular. Respira, llegeix amb calma i continua quan vulguis.',

      modeDiagnostic: 'Diagnòstic',
      modePractice: 'Pràctica adaptativa',
      modePracticeDirected: 'Pràctica dirigida',
      modePrereq: 'Coneixements previs',
      phaseExplore: 'Exploració inicial',
      phaseReinforce: 'Reforç',
      phaseCheck: 'Comprovació de base',

      mapTitle: 'El teu mapa',
      mapProvisional: 'Mapa provisional',
      mapRecent: 'El teu mapa recent',
      mapIntro: "Es basa en l'evidència disponible; «sense dades» no vol dir dificultat.",
      tracking: 'Seguiment',

      // Resultat (alumnat)
      yourNextStep: 'El teu següent pas',
      practiceNow: 'Practicar ara',
      exportSummary: 'Desar resum local',
      provisionalNote: "L'evidència no ha convergit del tot o el patró ha estat irregular. Interpreta aquesta orientació com a provisional.",
      globalEstimate: 'Estimació global',
      strengthsTitle: 'Fortaleses observades',
      noStrengths: 'Encara no hi ha cap fortalesa amb prou evidència; això no vol dir que no existeixi.',
      spreadKicker: 'Resultat repartit',
      spreadTitle: "L'evidència encaixa amb més d'un nivell",
      spreadBody: 'Per això la recomanació se centra en la tasca que convé practicar i no en una etiqueta única.',
      hypothesesKicker: 'Idees per comprovar junts, no etiquetes',
      hypothesesTitle: 'Convé mirar aquestes idees',

      // Resultat prerequisits
      prereqResultKicker: 'Coneixements previs',
      prereqReviewKicker: 'Què repassar abans de Bayes',
      prereqAllOk: 'Tens la base preparada per al teorema de Bayes',
      prereqAllOkBody: 'No es detecten mancances en els prerequisits amb l\'evidència recollida. Pots passar al diagnòstic o directament a la pràctica.',
      prereqReviewTitle: 'Abans de Bayes, convé repassar',
      prereqReviewBody: "Aquestes bases apareixen poc fermes. Repassa-les a la teoria; després, el teorema de Bayes s'entén molt millor.",
      prereqUncertain: 'Sense prou dades per confirmar',
      goTheory: 'Anar a la teoria',
      goDiagnostic: 'Fer el diagnòstic de Bayes',
      reviewItem: 'Repassar',

      // Vista docent
      teacherDetails: 'Informació per al professorat',
      teacherIntroBayes: 'Model combinat A+C: nivell ordinal global i per categories, més factors d\'error independents (prior informatiu P(error)=0,25). Les probabilitats són estimacions del recurs, no una qualificació ni una calibració psicomètrica empírica.',
      teacherIntroPrereq: "Diagnòstic multifactorial (perfil C): un factor binari per prerequisit amb prior informatiu P(mancança)=0,25. Es reporta present / absent / indeterminat per factor, amb la seva mostra mínima d'evidència.",
      posteriorTitle: 'Distribució posterior global',
      stopLabel: 'Tancament',
      personFitLabel: 'Ajust del patró (lz)',
      categoryTable: 'Evidència per categoria',
      thCategory: 'Categoria', thAttempts: 'Intents', thReading: 'Lectura', thTheta: 'θ esperat',
      errorTable: "Factors d'error",
      thHypothesis: 'Hipòtesi', thEvidence: 'Evidència', thState: 'Estat', thProb: 'Prob.',
      prereqTable: 'Prerequisits',
      thPrereq: 'Prerequisit',
      checklistTitle: 'Llista breu de revisió docent',
      checklist: [
        'Aquests errors apareixen realment en el teu alumnat?',
        'Hi ha alguna pregunta fora del nivell de 2n de Batxillerat?',
        'Les solucions i explicacions són matemàticament correctes?',
        'Falta algun cas important del teorema de Bayes?',
        'El llenguatge és adequat per al teu grup?',
      ],
      openValidation: 'Obrir la validació Monte Carlo del banc',

      // Estats de factor
      stPresent: 'Hipòtesi a revisar',
      stAbsentConfirmed: 'Absència confirmada',
      stIndeterminate: 'Indeterminat',
      stNoEvidence: 'Sense prou evidència',

      // Etiquetes de domini (mapa)
      lvEmpty: 'Sense dades',
      lvEarly: 'Primer indici',
      lvNeeds: 'Necessita reforç',
      lvProgress: 'En procés',
      lvSolid: 'Sòlid',
      lvStrong: 'Repte superat',

      // Confiança
      confConsistent: 'Orientació consistent',
      confProvisional: 'Orientació provisional',
      confRecent: 'Mapa recent amb prou evidència',
      confBuilding: 'Mapa encara en construcció',

      // Teoria
      theoryTitle: 'Teoria: de la probabilitat bàsica a Bayes',
      theoryIntro: 'Vuit apartats breus. Els pots llegir en ordre o saltar al que necessitis. Els exemples fan servir percentatges i freqüències, com als problemes.',
      theoryReviewHere: 'Repassar aquest apartat',
      relatedTo: 'Relacionat amb',

      // Genèrics
      diagnostic: 'Diagnòstic',
      practice: 'Pràctica',
      attempts: 'intents',
      startNew: 'Començar de nou',
      resume: 'Continuar',
      viewResults: 'Veure resultats',
      confirmRestart: "Tornar a l'inici? El teu avenç fins a l'última resposta comprovada queda desat.",
      confirmClear: "S'esborrarà tot el progrés desat en aquest navegador. Aquesta acció no es pot desfer. Continuar?",
      confirmNewDiagnostic: "Hi ha un diagnòstic sense acabar. Descartar-lo i començar-ne un de nou?",
      savedDiagnosticUnfinished: (n) => `Diagnòstic sense acabar: ${n} ${n === 1 ? 'exercici respost' : 'exercicis respostos'}.`,
      savedDiagnosticDone: (level, date) => `Diagnòstic completat (${date}): ${level}.`,
      savedPractice: (n) => `Pràctica desada: ${n} ${n === 1 ? 'exercici acumulat' : 'exercicis acumulats'}.`,
      savedPrereqDone: (date) => `Base comprovada (${date}).`,
      resultStats: (n) => `${n} ${n === 1 ? 'exercici' : 'exercicis'} · les pistes i els repassos compten com a evidència parcial`,

      nextStepTitle: (nextStep) => `El teu següent pas: ${nextStep}`,
      nextStepGather: "El teu següent pas: reunir una mica més d'evidència",
      recWeak: (name, nextStep) => `Comença per «${name}». Fes dos o tres exercicis centrats a ${nextStep} i després torna a un problema complet per comprovar que ho saps aplicar.`,
      recNone: "Continua practicant fins a tenir almenys dos exercicis de cada bloc; llavors l'orientació serà més ferma.",
      stopReasons: {
        confianza: 'Confiança assolida després de complir el mínim.',
        maximo: 'Màxim pràctic assolit.',
        banco_agotado: 'Banc útil esgotat.',
        alumno: "Pràctica finalitzada per l'alumne.",
      },
    },

    levels: {
      inicial: 'Inicial',
      desarrollo: 'En desenvolupament',
      consolidado: 'Consolidat',
      avanzado: 'Avançat',
    },

    categories: {
      representacion: {
        name: 'Organitzar les dades', short: 'Representació',
        desc: 'Traduir un enunciat a una taula de contingència o a un arbre de probabilitats.',
        nextStep: 'organitzar les dades en una taula o un arbre abans de calcular',
      },
      probabilidad_total: {
        name: 'Probabilitat total', short: 'Prob. total',
        desc: 'Calcular P(E) sumant la probabilitat de totes les branques que porten a E.',
        nextStep: 'calcular P(E) sumant totes les branques (el denominador de Bayes)',
      },
      formula_bayes: {
        name: 'Fórmula de Bayes', short: 'Fórmula',
        desc: 'Obtenir la probabilitat a posteriori P(H|E) amb el denominador complet.',
        nextStep: 'aplicar la fórmula de Bayes amb el denominador complet',
      },
      interpretacion: {
        name: 'Interpretar el resultat', short: 'Interpretació',
        desc: 'Entendre els falsos positius, la taxa base i la diferència entre P(H|E) i P(E|H).',
        nextStep: 'interpretar la probabilitat a posteriori i el paper de la taxa base',
      },
    },

    prereqs: {
      fracciones: { name: 'Fraccions i percentatges', theory: 'th_fracciones', review: 'operar amb fraccions i percentatges' },
      prob_simple: { name: 'Probabilitat simple', theory: 'th_prob_simple', review: "la regla de Laplace i l'escala de 0 a 1" },
      complementario: { name: 'Complementari', theory: 'th_complementario', review: 'la probabilitat del succés contrari' },
      condicionada: { name: 'Probabilitat condicionada', theory: 'th_condicionada', review: 'el significat de P(A|B)' },
      prob_total: { name: 'Taules i arbres', theory: 'th_representacion', review: 'llegir taules de contingència i arbres' },
    },

    factors: {
      invierte_condicional: {
        teacher: 'Confon P(H|E) amb P(E|H) (inverteix la condicional).',
        student: "Comprovem si estàs confonent «probabilitat d'estar malalt donat el positiu» amb «probabilitat de donar positiu donat que estàs malalt».",
        repair: "P(H|E) i P(E|H) no són el mateix. Fixa't en quina dada es coneix (la condició va després de la barra) i quina es busca.",
      },
      olvida_base: {
        teacher: 'Ignora la probabilitat base (taxa base): respon amb la sensibilitat.',
        student: 'Comprovem el paper de la probabilitat prèvia: encara que el test sigui molt fiable, si la malaltia és rara, molts positius són falsos.',
        repair: 'La fiabilitat del test no és la resposta. Cal combinar-la amb la probabilitat prèvia (quants malalts hi ha de partida).',
      },
      denominador_incompleto: {
        teacher: 'Calcula malament el denominador: fa servir només la branca de H i oblida P(E|no H).',
        student: 'Comprovem el denominador: P(E) suma TOTES les branques que porten a E, també la dels sans que donen positiu.',
        repair: 'El denominador és P(E) complet: P(H)·P(E|H) + P(no H)·P(E|no H). Faltava la branca dels falsos positius.',
      },
      suma_ramas: {
        teacher: "Suma probabilitats d'una branca en lloc de multiplicar-les.",
        student: 'Comprovem quan es multiplica i quan se suma en un arbre de probabilitats.',
        repair: 'En recórrer una branca (dos passos seguits) es MULTIPLIQUEN les probabilitats; només se sumen branques diferents que porten al mateix succés.',
      },
    },

    // -------------------------------------------------------------------------
    // Teoria
    // -------------------------------------------------------------------------
    theory: [
      {
        id: 'th_prob_simple', title: 'Probabilitat bàsica', related: ['prob_simple'],
        html: `
          <p>La probabilitat d'un succés mesura com de possible és, en una escala de <strong>0</strong> (impossible) a <strong>1</strong> (segur). També s'expressa en percentatge.</p>
          <p><strong>Regla de Laplace</strong> (quan tots els casos són igual de possibles):</p>
          <p>\\( P(A) = \\dfrac{\\text{casos favorables}}{\\text{casos possibles}} \\)</p>
          <p>Exemple: en una urna amb 3 boles vermelles i 5 blaves, \\( P(\\text{vermella}) = \\dfrac{3}{8} = 0{,}375 = 37{,}5\\,\\% \\). L'error habitual és dividir favorables entre <em>desfavorables</em> (3/5): recorda que el denominador és el <em>total</em>.</p>
        `,
      },
      {
        id: 'th_fracciones', title: 'Fraccions i percentatges', related: ['fracciones'],
        html: `
          <p>Una probabilitat es tracta igual com a fracció, decimal o percentatge:</p>
          <p>\\( \\dfrac{1}{4} = 0{,}25 = 25\\,\\% \\qquad \\dfrac{3}{5} = 0{,}6 = 60\\,\\% \\)</p>
          <p>Per passar de fracció a percentatge, divideix i multiplica per 100. Per calcular el percentatge d'una quantitat, multiplica per la fracció: el 30 % de 200 és \\( 0{,}30 \\cdot 200 = 60 \\).</p>
          <p>En els problemes de Bayes converteixes constantment percentatges en freqüències («el 2 % de 1000 persones són 20»). Dominar aquesta conversió evita la majoria dels errors de càlcul.</p>
        `,
      },
      {
        id: 'th_complementario', title: 'Succés contrari', related: ['complementario'],
        html: `
          <p>El <strong>succés contrari</strong> \\( \\overline{A} \\) passa quan NO passa \\( A \\). Les seves probabilitats sumen 1:</p>
          <p>\\( P(\\overline{A}) = 1 - P(A) \\)</p>
          <p>Si \\( P(\\text{pluja}) = 0{,}3 \\), llavors \\( P(\\text{no pluja}) = 0{,}7 \\). Quan els successos són diversos i excloents que cobreixen tots els casos, totes les seves probabilitats sumen 1.</p>
          <p>Això és clau en Bayes: si un test detecta el 95 % dels malalts, se li escapa el 5 %; i si dona positiu en el 8 % dels sans, encerta (negatiu) en el 92 % restant.</p>
        `,
      },
      {
        id: 'th_condicionada', title: 'Probabilitat condicionada', related: ['condicionada'],
        html: `
          <p>\\( P(A\\,|\\,B) \\) es llegeix «probabilitat de \\( A \\) <em>sabent que</em> ha passat \\( B \\)». Es calcula restringint-se als casos en què passa \\( B \\):</p>
          <p>\\( P(A\\,|\\,B) = \\dfrac{P(A \\cap B)}{P(B)} \\)</p>
          <div class="theory-example">
            <p><strong>Exemple amb nombres.</strong> En una classe, 12 dels 30 estudiants practiquen esport i 9 d'aquests 12 aproven Matemàtiques. Si triem algú que practica esport, el grup de referència ja no són els 30 estudiants, sinó només els 12 esportistes:</p>
            <p>\\( P(\\text{aprova}|\\text{esport}) = \\dfrac{9}{12} = 0{,}75 = 75\\,\\% \\)</p>
            <p>En canvi, \\(P(\\text{aprova i esport})=9/30=30\\,\\%\\). Dividir entre 30 respondria una altra pregunta.</p>
          </div>
          <p><strong>L'ordre importa moltíssim.</strong> \\( P(A|B) \\) i \\( P(B|A) \\) solen ser molt diferents. «La probabilitat que plogui si està ennuvolat» no és «la probabilitat que estigui ennuvolat si plou».</p>
          <p>D'aquí surt la regla del producte: \\( P(A \\cap B) = P(B)\\cdot P(A|B) \\). Recórrer dos passos d'un arbre és multiplicar.</p>
        `,
      },
      {
        id: 'th_representacion', title: 'Taules i arbres', related: ['prob_total', 'representacion'],
        html: `
          <p>Gairebé tot problema de Bayes es resol organitzant les dades. Dues eines:</p>
          <p><strong>Taula de contingència:</strong> creua dues característiques (per exemple, malalt/sa i test +/−). Cada casella és una freqüència; els marges són els totals.</p>
          <p><strong>Arbre de probabilitats:</strong> primer es ramifica per la causa (malalt/sa) i després pel resultat (test +/−). En cada branca es <em>multipliquen</em> les probabilitats dels dos passos.</p>
          <div class="theory-example">
            <p><strong>Exemple amb 100 persones.</strong> N'hi ha 10 de malaltes i 90 de sanes. El test dona positiu al 80 % de les malaltes i al 20 % de les sanes.</p>
            <div class="table-scroll">
              <table class="mini-table theory-table">
                <caption>Taula de contingència (freqüències)</caption>
                <thead><tr><th></th><th>Positiu</th><th>Negatiu</th><th>Total</th></tr></thead>
                <tbody>
                  <tr><th>Malalta</th><td>8</td><td>2</td><td>10</td></tr>
                  <tr><th>Sana</th><td>18</td><td>72</td><td>90</td></tr>
                  <tr><th>Total</th><td>26</td><td>74</td><td>100</td></tr>
                </tbody>
              </table>
            </div>
            <div class="probability-tree" role="img" aria-label="Arbre: malalta 0,10 porta a positiu 0,80 i negatiu 0,20; sana 0,90 porta a positiu 0,20 i negatiu 0,80">
              <div class="tree-root">Persona</div>
              <div class="tree-branch"><strong>Malalta · 0,10</strong><span>→ Positiu · 0,80 ⇒ \\(0{,}10\\cdot0{,}80=0{,}08\\)</span><span>→ Negatiu · 0,20 ⇒ \\(0{,}10\\cdot0{,}20=0{,}02\\)</span></div>
              <div class="tree-branch"><strong>Sana · 0,90</strong><span>→ Positiu · 0,20 ⇒ \\(0{,}90\\cdot0{,}20=0{,}18\\)</span><span>→ Negatiu · 0,80 ⇒ \\(0{,}90\\cdot0{,}80=0{,}72\\)</span></div>
            </div>
            <p>La taula mostra quantitats; l'arbre, probabilitats. Tots dos contenen la mateixa informació: per exemple, la branca «malalta i positiu» és \\(8/100=0{,}08\\).</p>
          </div>
          <p>Passar l'enunciat a una d'aquestes dues representacions converteix un problema confús en un compte ordenat. Amb freqüències naturals («de 1000 persones…») gairebé es resol sol.</p>
        `,
      },
      {
        id: 'th_prob_total', title: 'Teorema de la probabilitat total', related: ['probabilidad_total'],
        html: `
          <p>Si un succés \\( E \\) pot arribar per diverses causes excloents \\( H_1, H_2, \\dots \\) que cobreixen tots els casos, la seva probabilitat total és la <strong>suma de totes les branques</strong>:</p>
          <p>\\( P(E) = P(H_1)\\,P(E|H_1) + P(H_2)\\,P(E|H_2) + \\dots \\)</p>
          <p>Amb dues causes (malalt / sa):</p>
          <p>\\( P(+) = P(\\text{malalt})\\,P(+|\\text{malalt}) + P(\\text{sa})\\,P(+|\\text{sa}) \\)</p>
          <div class="theory-example">
            <p><strong>Exemple.</strong> En el cas anterior, un positiu pot procedir d'una persona malalta o d'una de sana. Sumem les dues branques positives:</p>
            <p>\\( P(+) = 0{,}10\\cdot0{,}80 + 0{,}90\\cdot0{,}20 = 0{,}08+0{,}18=0{,}26 \\)</p>
            <p>Per tant, el test dona positiu al 26 % de les persones: 26 de cada 100, tal com mostra la columna «Positiu» de la taula.</p>
          </div>
          <p>Aquest valor és exactament el <strong>denominador</strong> del teorema de Bayes. L'error més comú és oblidar la segona branca (els falsos positius dels sans).</p>
        `,
      },
      {
        id: 'th_bayes', title: 'El teorema de Bayes', related: ['formula_bayes'],
        html: `
          <p>Bayes «gira» la condicional: de \\( P(E|H) \\) (el que sabem del test) a \\( P(H|E) \\) (el que volem saber del pacient):</p>
          <p>\\( P(H|E) = \\dfrac{P(H)\\,P(E|H)}{P(E)} = \\dfrac{P(H)\\,P(E|H)}{P(H)\\,P(E|H) + P(\\overline H)\\,P(E|\\overline H)} \\)</p>
          <div class="theory-example">
            <p><strong>Exemple.</strong> Reprenem la taula: hi ha 26 positius, però només 8 corresponen a persones malaltes. Bayes obté aquesta mateixa proporció fent servir les probabilitats de l'arbre:</p>
            <p>\\( P(\\text{malalt}|+) = \\dfrac{0{,}10\\cdot0{,}80}{0{,}10\\cdot0{,}80+0{,}90\\cdot0{,}20} = \\dfrac{0{,}08}{0{,}26} = \\dfrac{8}{26} \\approx 0{,}308 \\)</p>
            <p>Per tant, si el resultat és positiu, la probabilitat d'estar malalt és aproximadament el <strong>30,8 %</strong>, no el 80 %. El 80 % era \\(P(+|\\text{malalt})\\), la condicional en el sentit contrari.</p>
          </div>
        `,
      },
      {
        id: 'th_interpretacion', title: 'Interpretar el resultat', related: ['interpretacion'],
        html: `
          <p>Dues idees que convé tenir sempre presents:</p>
          <p><strong>La taxa base mana.</strong> Un test molt bo sobre una malaltia rara produeix molts falsos positius, perquè hi ha moltíssimes més persones sanes que malaltes. Ignorar la probabilitat prèvia porta a sobreestimar el risc.</p>
          <p><strong>P(H|E) no és P(E|H).</strong> «El 90 % dels malalts donen positiu» no vol dir «el 90 % dels positius estan malalts». Confondre-les és la <em>fal·làcia de la condicional transposada</em>.</p>
          <p>Una segona evidència (repetir el test) actualitza de nou: el posterior de la primera vegada es converteix en el prior de la segona. Així la probabilitat sí que pot pujar molt després de dos positius.</p>
        `,
      },
    ],

    // -------------------------------------------------------------------------
    // Textos del banc
    // -------------------------------------------------------------------------
    bank: {
      // --- Prerequisits ---
      pf01: (p, v, V) => ({
        prompt: `Quant és el <strong>${p.pctA} %</strong> de <strong>${p.N}</strong>?`,
        hint: 'Multiplica la quantitat pel percentatge escrit com a decimal (per exemple, 30 % = 0,30).',
        explanation: `El ${p.pctA} % de ${p.N} és \\( ${V.numTex(p.pctA / 100)} \\cdot ${p.N} = ${v.answer} \\).`,
      }),
      pf02: (p, v, V) => ({
        prompt: `Expressa \\( ${V.fracTex(p.a, p.b)} \\) com a percentatge.`,
        hint: 'Divideix el numerador entre el denominador i multiplica per 100.',
        explanation: `\\( ${V.fracTex(p.a, p.b)} = ${V.numTex(p.a / p.b)} = ${V.num(v.answer)}\\,\\% \\). No es concatenen les xifres: 3/4 no és 34 %.`,
      }),
      pf03: (p, v, V) => ({
        prompt: `En una bossa, <strong>${p.num1} de cada ${p.den}</strong> boles són vermelles. Quina fracció <em>no</em> són vermelles?`,
        hint: 'Les que no són vermelles són la resta respecte del total.',
        explanation: `Del total ${p.den}, no són vermelles \\( ${p.den} - ${p.num1} = ${v.rest} \\), és a dir, \\( ${V.fracTex(v.rest, p.den)} \\).`,
      }),
      ps01: (p, v, V) => ({
        prompt: `Una urna té <strong>${p.a} boles vermelles</strong> i <strong>${p.b} blaves</strong>. En treus una a l'atzar. Quant val \\( P(\\text{vermella}) \\)?`,
        hint: 'Regla de Laplace: favorables entre el total (vermelles + blaves).',
        explanation: `\\( P(\\text{vermella}) = \\dfrac{${p.a}}{${p.a}+${p.b}} = \\dfrac{${p.a}}{${v.total}} = ${V.num(v.answer)} \\). El denominador és el total, no les blaves.`,
      }),
      ps02: (p, v, V) => ({
        prompt: 'Quin d\'aquests valors <strong>no pot</strong> ser una probabilitat?',
        options: [`${V.num(p.valid)}`, '0', `${V.num(p.impossible)}`, '1'],
        hint: 'Una probabilitat sempre està entre 0 i 1 (tots dos inclosos).',
        explanation: `\\( ${V.numTex(p.impossible)} \\) és més gran que 1, així que no pot ser una probabilitat. 0 i 1 sí que són vàlids (impossible i segur).`,
      }),
      pc01: (p, v, V) => ({
        prompt: `Si \\( P(A) = ${V.num(p.pa)} \\), quant val \\( P(\\overline{A}) \\) (el succés contrari)?`,
        hint: 'El contrari compleix P(A) + P(no A) = 1.',
        explanation: `\\( P(\\overline{A}) = 1 - ${V.numTex(p.pa)} = ${V.num(v.answer)} \\).`,
      }),
      pc02: (p, v, V) => ({
        prompt: `Un semàfor està en verd amb probabilitat \\( ${V.num(p.a)} \\) i en ambre amb \\( ${V.num(p.b)} \\). Si només pot estar en verd, ambre o vermell, quina és \\( P(\\text{vermell}) \\)?`,
        hint: 'Els tres estats cobreixen tots els casos, així que les seves probabilitats sumen 1.',
        explanation: `\\( P(\\text{vermell}) = 1 - ${V.numTex(p.a)} - ${V.numTex(p.b)} = ${V.num(v.answer)} \\).`,
      }),
      cd01: (p, v, V) => ({
        prompt: `En un grup de <strong>${p.total}</strong> persones, <strong>${v.nb}</strong> porten ulleres i, d'aquestes, <strong>${p.ab}</strong> són esquerranes. Si tries algú que porta ulleres, quina és \\( P(\\text{esquerrana} \\mid \\text{ulleres}) \\)?`,
        hint: 'Condicionar a «porta ulleres» vol dir mirar només dins d\'aquest grup.',
        explanation: `\\( P(\\text{esquerrana}\\mid\\text{ulleres}) = \\dfrac{${p.ab}}{${v.nb}} = ${V.num(v.answer)} \\). Dividir entre el total (${p.total}) donaria \\( P(\\text{esquerrana i ulleres}) \\), que és una altra cosa.`,
      }),
      cd02: (p, v, V) => ({
        prompt: `De <strong>${v.na}</strong> persones que fan esport, <strong>${p.ab}</strong> dormen bé. Quina és \\( P(\\text{dorm bé} \\mid \\text{fa esport}) \\)?`,
        hint: 'La condició «fa esport» és el grup de referència: el denominador.',
        explanation: `\\( P(\\text{dorm bé}\\mid\\text{esport}) = \\dfrac{${p.ab}}{${v.na}} = ${V.num(v.answer)} \\). Compte a no invertir la condició.`,
      }),
      pt01: (p, v, V) => ({
        prompt: `La màquina A fabrica el <strong>${V.pct(p.w1)} %</strong> de les peces i falla el <strong>${V.pct(p.c1)} %</strong>; la B fabrica la resta i falla el <strong>${V.pct(p.c2)} %</strong>. Quina és \\( P(\\text{peça defectuosa}) \\)?`,
        hint: 'Suma les dues branques, cada una ponderada per quantes peces fabrica la seva màquina.',
        explanation: `\\( P(\\text{def}) = ${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)} + ${V.numTex(v.w2)}\\cdot${V.numTex(p.c2)} = ${V.num(v.answer)} \\). Sumar només ${V.pct(p.c1)} % + ${V.pct(p.c2)} % ignoraria quantes peces fa cada màquina.`,
      }),
      pt02: (p, v, V) => ({
        prompt: `Observa la taula. Quina és la probabilitat que una persona triada a l'atzar presenti el tret <strong>E</strong>?
          <table class="mini-table"><thead><tr><th></th><th>E</th><th>no E</th></tr></thead>
          <tbody><tr><th>Grup A</th><td>${p.ae}</td><td>${p.aNe}</td></tr>
          <tr><th>Grup B</th><td>${p.be}</td><td>${p.bNe}</td></tr></tbody></table>`,
        hint: 'Suma tota la columna E i divideix entre el total de persones.',
        explanation: `Amb E hi ha \\( ${p.ae}+${p.be}=${v.ne} \\) de \\( ${v.total} \\): \\( P(E) = \\dfrac{${v.ne}}{${v.total}} = ${V.num(v.answer)} \\).`,
      }),

      ps03: (p, v, V) => ({
        prompt: `Un dau de 6 cares té <strong>${p.k}</strong> ${p.k === 1 ? 'cara pintada' : 'cares pintades'} de vermell. El llences. Quina és \\( P(\\text{surt vermella}) \\)?`,
        hint: 'Regla de Laplace: cares vermelles entre el total de cares (6).',
        explanation: `\\( P(\\text{vermella}) = \\dfrac{${p.k}}{6} = ${V.num(v.answer)} \\). El denominador és el total de cares, no les que no són vermelles.`,
      }),
      pc03: (p, v, V) => ({
        prompt: `En una diana, la probabilitat de fer diana a la zona vermella és \\( ${V.num(p.x)} \\). Quina és la probabilitat de <strong>no</strong> fer-la al vermell?`,
        hint: 'Fer-la al vermell i no fer-la al vermell són successos contraris: sumen 1.',
        explanation: `\\( P(\\text{no vermell}) = 1 - ${V.numTex(p.x)} = ${V.num(v.answer)} \\).`,
      }),
      cd03: (p, v, V) => ({
        prompt: `En una classe de <strong>${p.total}</strong> alumnes, <strong>${p.nb}</strong> estudien idiomes i, d'aquests, <strong>${p.ab}</strong> toquen un instrument. Si tries algú que estudia idiomes, quina és \\( P(\\text{instrument} \\mid \\text{idiomes}) \\)?`,
        hint: 'Condicionar a «estudia idiomes» vol dir mirar només dins d\'aquest grup.',
        explanation: `\\( P(\\text{instrument}\\mid\\text{idiomes}) = \\dfrac{${p.ab}}{${p.nb}} = ${V.num(v.answer)} \\). Dividir entre el total (${p.total}) donaria la probabilitat conjunta, no la condicionada.`,
      }),
      pt03p: (p, v, V) => ({
        prompt: `Tries la caixa A amb probabilitat \\( ${V.num(p.w1)} \\) i la caixa B amb la probabilitat restant. La caixa A dona premi amb probabilitat \\( ${V.num(p.c1)} \\) i la B amb \\( ${V.num(p.c2)} \\). Després treus una bola. Quina és \\( P(\\text{premi}) \\)?`,
        hint: 'Probabilitat total: suma cada branca (caixa × premi d\'aquesta caixa).',
        explanation: `\\( P(\\text{premi}) = ${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)} + ${V.numTex(v.w2)}\\cdot${V.numTex(p.c2)} = ${V.num(v.answer)} \\). No se sumen ${V.pct(p.c1)} % + ${V.pct(p.c2)} % sense ponderar.`,
      }),

      // --- Bayes: representació ---
      rp01: (p, v, V) => ({
        prompt: `${disease(p, V)}<br>Quina proporció de la població està <strong>malalta i dona positiu</strong>?`,
        hint: 'És una sola branca de l\'arbre: primer malalt, després positiu. Es multipliquen.',
        explanation: `\\( P(\\text{malalt} \\cap +) = P(\\text{malalt})\\cdot P(+|\\text{malalt}) = ${V.numTex(p.pr)}\\cdot${V.numTex(p.se)} = ${V.num(v.answer)} \\). Recórrer una branca és multiplicar, no sumar.`,
      }),
      rp02: (p, v, V) => ({
        prompt: `${weather(p, V)}<br>Quina proporció dels dies <strong>plou però la predicció no anuncia pluja</strong>?`,
        hint: 'Branca: primer dia plujós i després predicció sense pluja. La segona probabilitat és el complementari.',
        explanation: `\\( P(\\text{pluja} \\cap \\text{no anuncia}) = ${V.numTex(p.pr)}\\cdot(1-${V.numTex(p.se)}) = ${V.numTex(p.pr)}\\cdot${V.numTex(1 - p.se)} = ${V.num(v.answer)} \\).`,
      }),
      rp03: (p, v, V) => ({
        prompt: `Una taula recull ${p.total} persones segons tinguin la condició <strong>H</strong> i segons el resultat <strong>E</strong>:
          <table class="mini-table"><thead><tr><th></th><th>E</th><th>no E</th></tr></thead>
          <tbody><tr><th>H</th><td>${p.he}</td><td>${p.hNe}</td></tr>
          <tr><th>no H</th><td>${p.nhe}</td><td>${p.total - p.he - p.hNe - p.nhe}</td></tr></tbody></table>
          De les persones amb <strong>E</strong>, quina proporció té <strong>H</strong>? És a dir, \\( P(H|E) \\).`,
        hint: 'Mira només la columna E. Quina fracció d\'aquesta columna està a la fila H?',
        explanation: `Amb E hi ha \\( ${p.he}+${p.nhe}=${v.ne} \\), i d'aquestes \\( ${p.he} \\) tenen H: \\( P(H|E) = \\dfrac{${p.he}}{${v.ne}} = ${V.num(v.answer)} \\). Dividir per la fila H (${v.nh}) donaria \\( P(E|H) \\).`,
      }),
      rp04: (p, v, V) => ({
        prompt: `${spam(p, V)}<br>Quina proporció de tots els missatges és <strong>legítima però acaba marcada com a correu brossa</strong>?`,
        hint: 'Branca dels missatges legítims: P(legítim) per P(marcat | legítim).',
        explanation: `\\( P(\\text{legítim} \\cap \\text{marcat}) = (1-${V.numTex(p.pr)})\\cdot${V.numTex(p.fp)} = ${V.numTex(1 - p.pr)}\\cdot${V.numTex(p.fp)} = ${V.num(v.answer)} \\).`,
      }),
      rp05: (p, v, V) => ({
        prompt: `En un taller, la màquina A fabrica el <strong>${V.pct(p.w1)} %</strong> de les peces i la màquina B la resta. Surten defectuoses el <strong>${V.pct(p.c1)} %</strong> de les peces d'A i el <strong>${V.pct(p.c2)} %</strong> de les de B. Triada una peça a l'atzar, quina és la probabilitat que sigui <strong>de B i defectuosa</strong>?`,
        hint: "És una branca de l'arbre: primer B, després defectuosa. Les probabilitats d'una branca es multipliquen.",
        explanation: `\\( P(B \\cap D) = P(B)\\cdot P(D|B) = ${V.numTex(v.w2)}\\cdot${V.numTex(p.c2)} = ${V.num(v.answer)} \\). Sumar \\( ${V.numTex(v.w2)} + ${V.numTex(p.c2)} \\) barreja dues probabilitats que no es refereixen al mateix experiment.`,
      }),

      // --- Bayes: probabilitat total ---
      tp01: (p, v, V) => ({
        prompt: `${alarm(p, V)}<br>Quina és la probabilitat total que l'alarma <strong>s'activi una nit qualsevol</strong>?`,
        hint: 'Suma les dues branques que activen l’alarma: amb intrusió i sense intrusió.',
        explanation: `\\( P(\\text{alarma}) = ${V.numTex(p.pr)}\\cdot${V.numTex(p.se)} + ${V.numTex(1 - p.pr)}\\cdot${V.numTex(p.fp)} = ${V.num(v.answer)} \\). Cal incloure tant les alarmes veritables com les falses.`,
      }),
      tp02: (p, v, V) => ({
        prompt: `${disease(p, V)}<br>Calcula \\( P(+) \\), la probabilitat total de donar positiu.`,
        hint: 'Cada versemblança va ponderada per la seva probabilitat prèvia abans de sumar.',
        explanation: `\\( P(+) = ${V.numTex(p.pr)}\\cdot${V.numTex(p.se)} + ${V.numTex(1 - p.pr)}\\cdot${V.numTex(p.fp)} = ${V.num(v.answer)} \\). Sumar ${V.pct(p.se)} % + ${V.pct(p.fp)} % (sense ponderar) no té sentit.`,
      }),
      tp03: (p, v, V) => ({
        prompt: `Tries l'urna A amb probabilitat \\( ${V.num(p.w1)} \\) i l'urna B amb la probabilitat restant. L'urna A dona premi amb probabilitat \\( ${V.num(p.c1)} \\) i la B amb \\( ${V.num(p.c2)} \\). Després treus una bola. Quina és \\( P(\\text{premi}) \\)?`,
        hint: 'Probabilitat total: suma cada branca (urna × premi d\'aquesta urna).',
        explanation: `\\( P(\\text{premi}) = ${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)} + ${V.numTex(v.w2)}\\cdot${V.numTex(p.c2)} = ${V.num(v.answer)} \\).`,
      }),
      tp04: (p, v, V) => ({
        prompt: `${fraud(p, V)}<br>Calcula la probabilitat total que una operació sigui <strong>assenyalada pel sistema</strong>.`,
        hint: 'Suma les operacions fraudulentes assenyalades i les legítimes assenyalades per error.',
        explanation: `\\( P(\\text{assenyalada}) = ${V.numTex(p.pr)}\\cdot${V.numTex(p.se)} + ${V.numTex(1 - p.pr)}\\cdot${V.numTex(p.fp)} = ${V.num(v.answer)} \\). Les operacions legítimes poden aportar moltes alertes perquè són molt més nombroses.`,
      }),
      tp05: (p, v, V) => ({
        prompt: `Una botiga rep articles de tres proveïdors: el <strong>${V.pct(p.w1)} %</strong> del primer, el <strong>${V.pct(p.w2)} %</strong> del segon i la resta del tercer. Presenten defectes el <strong>${V.pct(p.c1)} %</strong>, el <strong>${V.pct(p.c2)} %</strong> i el <strong>${V.pct(p.c3)} %</strong> dels seus articles, respectivament. Quina és la probabilitat que un article triat a l'atzar sigui <strong>defectuós</strong>?`,
        hint: 'Probabilitat total amb tres branques: suma cada proveïdor multiplicat per la seva taxa de defectes.',
        explanation: `\\( P(D) = ${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)} + ${V.numTex(p.w2)}\\cdot${V.numTex(p.c2)} + ${V.numTex(v.w3)}\\cdot${V.numTex(p.c3)} = ${V.num(v.answer)} \\). Quedar-se amb una sola branca oblida els defectes dels altres proveïdors.`,
      }),

      // --- Bayes: fórmula ---
      bf01: (p, v, V) => ({
        prompt: `${disease(p, V)}<br>Si una persona <strong>dona positiu</strong>, quina és la probabilitat que <strong>estigui malalta</strong>, \\( P(\\text{malalt}|+) \\)?`,
        hint: 'Numerador: la branca dels malalts positius. Denominador: tots els positius.',
        explanation: `\\( P(\\text{malalt}|+) = \\dfrac{${V.numTex(p.pr)}\\cdot${V.numTex(p.se)}}{${V.numTex(p.pr)}\\cdot${V.numTex(p.se)} + ${V.numTex(1 - p.pr)}\\cdot${V.numTex(p.fp)}} = ${V.num(v.answer)} \\). La sensibilitat (${V.pct(p.se)} %) no és la resposta.`,
      }),
      bf02: (p, v, V) => ({
        prompt: `${spam(p, V)}<br>Si un missatge ha estat marcat, calcula \\( P(\\text{correu brossa}|\\text{marcat}) \\) amb Bayes.`,
        hint: 'El denominador inclou tots els missatges marcats: correu brossa i missatges legítims.',
        explanation: `\\( P(\\text{brossa}|\\text{marcat}) = \\dfrac{${V.numTex(v.num)}}{${V.numTex(V.totalProbability(p.pr, p.se, p.fp))}} = ${V.num(v.answer)} \\). Fer servir només el numerador oblidaria els missatges legítims marcats per error.`,
      }),
      bf03: (p, v, V) => ({
        prompt: `${weather(p, V)}<br>Si la predicció anuncia pluja, quina és \\( P(\\text{pluja}|\\text{anuncia pluja}) \\)?`,
        hint: 'Et demanen la probabilitat de pluja donada la predicció, no la probabilitat que la predicció l’encerti quan plou.',
        explanation: `\\( P(\\text{pluja}|\\text{anuncia}) = \\dfrac{${V.numTex(p.pr)}\\cdot${V.numTex(p.se)}}{${V.numTex(V.totalProbability(p.pr, p.se, p.fp))}} = ${V.num(v.answer)} \\), diferent de \\( P(\\text{anuncia}|\\text{pluja}) = ${V.pct(p.se)}\\,\\% \\).`,
      }),
      bf04: (p, v, V) => ({
        prompt: `En una competició participen <strong>${p.total}</strong> esportistes i <strong>${p.ill}</strong> han fet servir una substància prohibida. El control detecta el <strong>${V.pct(p.se)} %</strong> dels qui l’han fet servir i dona positiu en el <strong>${V.pct(p.fp)} %</strong> dels qui no l’han fet servir. Si un control dona positiu, quina és la probabilitat que l’esportista hagi fet servir la substància?`,
        hint: 'Compta positius veritables i positius d’esportistes nets. Després divideix els veritables entre tots els positius.',
        explanation: `Positius veritables: \\( ${v.truePos} \\); positius d’esportistes nets: \\( ${v.falsePos} \\). La probabilitat demanada és \\( \\dfrac{${v.truePos}}{${v.truePos}+${v.falsePos}} = ${V.num(v.answer)} \\).`,
      }),
      bf05: (p, v, V) => ({
        prompt: `La màquina A fabrica el <strong>${V.pct(p.w1)} %</strong> de les peces i la B la resta. Surten defectuoses el <strong>${V.pct(p.c1)} %</strong> de les peces d'A i el <strong>${V.pct(p.c2)} %</strong> de les de B. Si una peça triada a l'atzar <strong>resulta defectuosa</strong>, quina és la probabilitat que l'hagi fabricada <strong>A</strong>?`,
        hint: "Et demanen P(A | defectuosa), no P(defectuosa | A). Bayes: branca defectuosa d'A entre totes les branques defectuoses.",
        explanation: `\\( P(A|D) = \\dfrac{${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)}}{${V.numTex(p.w1)}\\cdot${V.numTex(p.c1)} + ${V.numTex(v.w2)}\\cdot${V.numTex(p.c2)}} = ${V.num(v.answer)} \\), molt diferent de \\( P(D|A) = ${V.pct(p.c1)}\\,\\% \\).`,
      }),

      // --- Bayes: interpretació (conceptuals) ---
      in01: (p, v, V) => ({
        prompt: `${disease(p, V)}<br>Una persona dona <strong>positiu</strong>. Quina afirmació és la més correcta?`,
        options: [
          `Gairebé segur que està malalta, perquè el test encerta el ${V.pct(p.se)} %.`,
          'Encara és força probable que sigui un fals positiu, perquè la malaltia és molt rara.',
          'És impossible dir res sense repetir el test.',
          'La probabilitat d’estar malalta coincideix exactament amb la sensibilitat del test.',
        ],
        hint: 'Pensa en quanta gent sana hi ha comparada amb la malalta.',
        explanation: 'Com que la malaltia és rara, hi ha moltíssims més sans i els seus falsos positius poden tenir molt de pes. Per això un positiu aïllat no permet identificar la probabilitat d’estar malalt amb la sensibilitat del test.',
      }),
      in02: (p, v, V) => ({
        prompt: `Un test té una sensibilitat del <strong>${V.pct(p.se)} %</strong>: \\( P(+|\\text{malalt}) = ${V.pct(p.se)}\\,\\% \\). Què significa exactament?`,
        options: [
          `Que el ${V.pct(p.se)} % dels qui donen positiu estan malalts.`,
          `Que el ${V.pct(p.se)} % de la població està malalta.`,
          `Que el ${V.pct(p.se)} % dels malalts donen positiu en el test.`,
          `Que el test s'equivoca el ${V.pct(p.se)} % de les vegades.`,
        ],
        hint: 'La condició (després de la barra) és «estar malalt». Es parteix dels malalts.',
        explanation: `\\( P(+|\\text{malalt}) \\) parteix dels malalts i mesura quants donen positiu. Dir que «el ${V.pct(p.se)} % dels positius estan malalts» és \\( P(\\text{malalt}|+) \\): la condicional invertida.`,
      }),
      in03: (p, v, V) => ({
        prompt: `${classifier(p, V)}<br>Si la IA assenyala una imatge, quina és realment \\( P(\\text{espècie present}|\\text{assenyalada}) \\)?`,
        hint: 'Aplica Bayes: combina la freqüència prèvia de l’espècie amb el comportament de la IA.',
        explanation: `\\( P(\\text{espècie}|\\text{assenyalada}) = ${V.num(v.answer)} \\), diferent del ${V.pct(p.se)} % de detecció. La baixa freqüència inicial de l’espècie influeix molt en el resultat.`,
      }),
      in04: (p, v, V) => ({
        prompt: `${disease(p, V)}<br>Després d'un primer positiu, \\( P(\\text{malalt}) \\) puja a \\( ${V.num(v.post1)} \\). Repeteixes un test independent i <strong>torna a donar positiu</strong>. Quina és ara la probabilitat d'estar malalt?`,
        hint: 'El posterior anterior es converteix en la nova probabilitat prèvia. Aplica Bayes una altra vegada.',
        explanation: `Amb prior \\( ${V.num(v.post1)} \\): \\( P(\\text{malalt}|++) = ${V.num(v.answer)} \\). Dues evidències independents s'acumulen, per això ara sí que puja molt.`,
      }),
      in05: (p, v, V) => ({
        prompt: `${fraud(p, V)}<br>Amb aquestes dades, \\( P(\\text{frau}|\\text{assenyalada}) \\approx ${V.pct(v.post)}\\,\\% \\). Si el frau fos <strong>molt més freqüent</strong> i el sistema no canviés, què passaria amb aquesta probabilitat?`,
        options: [
          'No canviaria, perquè el funcionament del sistema és el mateix.',
          'Augmentaria, perquè la probabilitat prèvia pesa en el resultat.',
          'Disminuiria, perquè hi hauria més falsos positius.',
          'Passaria a ser exactament el percentatge de fraus detectats.',
        ],
        hint: 'Bayes combina el comportament del sistema amb la freqüència prèvia del frau.',
        explanation: 'El posterior depèn del detector i de la probabilitat prèvia: amb més operacions fraudulentes, les alertes veritables pesen més davant de les falses i \\( P(\\text{frau}|\\text{assenyalada}) \\) augmenta.',
      }),
    },
  };
});
