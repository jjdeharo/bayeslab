# BayesLab

Recurso web estático para **entender y practicar el teorema de Bayes** con nivel de 2.º de Bachillerato. Es autoexplicativo a partir de la probabilidad básica y funciona íntegramente en el navegador, sin backend y sin recoger datos personales.

Idiomas previstos: **español, catalán, gallego, euskera e inglés**. Esta versión incluye **español y catalán** completos, con la arquitectura de internacionalización lista; los demás idiomas se añaden copiando y traduciendo `i18n/es.js`.

## Uso

Abre `index.html` directamente o sirve la carpeta:

```bash
npm run serve   # http://localhost:8000
```

## Las cuatro partes (interconectadas)

1. **Teoría.** Ocho apartados breves, de la probabilidad básica al teorema de Bayes, con ejemplos y fórmulas (KaTeX). Cada apartado indica con qué prerrequisito o categoría se relaciona, y el resultado de «conocimientos previos» enlaza directamente al apartado que conviene repasar.
2. **Conocimientos previos** — diagnóstico **multifactorial** (perfil `C`). Estima qué prerrequisitos fallan (fracciones y porcentajes, probabilidad simple, complementario, probabilidad condicionada, tablas y árboles). Cada factor es una carencia binaria con prior informativo `P(carencia)=0,25`. La salida dice qué repasar antes de Bayes.
3. **Diagnóstico** — perfil combinado **`A+C`** en modo diagnóstico. Estima el nivel global del teorema de Bayes (cuatro niveles, `θ = −3, −1, 1, 3`), el nivel por categoría y cuatro factores de error conceptuales. Sesión corta (8–14 preguntas) con cierre por confianza; si no converge, el resultado se marca como provisional.
4. **Práctica guiada** — perfil `A` por categoría en modo **práctica**. Sin criterio de parada: primero explora cada categoría (2 intentos mínimos) y luego refuerza la de menor dominio con dificultad ajustada al nivel reciente. Con pistas (crédito parcial) y olvido exponencial anclado al prior. Si hay diagnóstico previo, la práctica parte de él como prior y ancla del olvido.

## Modelo

- **IRT 3PL** con `a` derivada por ítem (`a = 1,25 / (1 − c)`) y **techo de dominio** `0,95` (modela el descuido). Cada pregunta tiene cuatro opciones (`c = 0,25`). Las dificultades `−1,5; −0,75; 0; 0,75; 1,5` quedan en la mitad central de la escala θ.
- **Actualización bayesiana** tras cada respuesta (verosimilitud × prior, normalizado). Ninguna respuesta aislada elimina una hipótesis ni fija un nivel máximo irreversible.
- **Factores de error / carencias**: distribución binaria por factor con prior informativo `0,25` (nunca uniforme). Se reporta *presente / ausente / indeterminado* con muestra mínima de evidencia (≥2 intentos). Las carencias de prerrequisito modelan un error más determinista que los errores conceptuales de Bayes.
- **Crédito parcial** (verosimilitud geométrica) para pistas y ejercicios de repaso: acertar con ayuda vale menos; fallar cuenta completo.
- **Olvido** en práctica: `λ` por distribución según su frecuencia de actualización (`M = 20`), atenuando hacia el prior, no hacia la uniforme.
- **Selección adaptativa** por ganancia esperada de información, agrupada en bloques pedagógicos (nivel, categorías, errores) en el diagnóstico, y en dos fases (exploración + refuerzo) en la práctica.

## Contenido del banco

Los ítems se generan por **plantillas parametrizadas**: cada aparición usa datos distintos y la respuesta correcta se **deriva aplicando la regla**, no se transcribe.

- 15 plantillas de prerrequisitos (3 por factor).
- 20 plantillas de Bayes (4 categorías × 5 dificultades, cobertura completa por categoría), con cuatro factores de error (5 plantillas por factor): invertir la condicional `P(H|E)`↔`P(E|H)`, olvidar la tasa base, denominador incompleto (olvidar los falsos positivos) y sumar ramas en vez de multiplicarlas.

Los metadatos que alimentan el modelo (dificultad, número de opciones, factor y distractor) son fijos por plantilla, así que todas las variantes son equivalentes bajo el modelo y la validación Monte Carlo sigue siendo aplicable.

## Comprobación

```bash
npm test              # tests del motor (IRT, actualización, olvido, Bayes)
npm run verify:variants   # verificación numérica de las variantes
npm run validate      # validación Monte Carlo de separabilidad
```

`validation.html` ofrece la misma validación desde el navegador. **Es una herramienta del autor y no aparece en la actividad del alumno.** Mide separabilidad *bajo el propio modelo*, no validez empírica.

Ejecución reproducible con semilla `20260711`, 500 simulaciones por hipótesis:

| Bloque | Exactitud equilibrada |
|---|---|
| Nivel global de Bayes (4 niveles) | **87,3 %** (por nivel: 88,6 / 83,4 / 83,4 / 93,8) |
| Factores de error de Bayes (4) | **87,5 %** (86,3–88,6) |
| Prerrequisitos (5) | **94,3 %** (93,5–95,2) |

Longitud media del diagnóstico: ~11 preguntas. Ninguna hipótesis ni factor por debajo del umbral orientativo del 70 %.

- `npm run verify:variants` comprueba 14 000 variantes (400 por plantilla): derivación numérica correcta, cuatro opciones distintas, índices válidos y textos presentes. La verificación numérica no valida la redacción: conviene leer una muestra de cada plantilla.

## Archivos

- `index.html` · interfaz del alumno y vista docente desplegable.
- `styles.css` · presentación adaptable, modo oscuro y accesibilidad.
- `engine.js` · IRT, actualización bayesiana, información esperada, olvido, person-fit y selección.
- `variants.js` · utilidades matemáticas (fracciones, porcentajes, Bayes).
- `questions.js` · lógica de las plantillas (params, derivación de la respuesta, verificación).
- `i18n/es.js` · español: interfaz, teoría y textos de cada plantilla. Base para traducir.
- `i18n.js` · sistema de idiomas (selector, persistencia, fallback a español).
- `app.js` · flujo de las tres fases y la teoría, interconexión y persistencia local.
- `validation-core.js` / `validation.html` / `scripts/validate.js` · validación Monte Carlo.
- `scripts/verify-variants.js` · verificación de variantes.
- `test/engine.test.js` · pruebas del motor.
- `vendor/katex/` · KaTeX local para renderizar fórmulas sin conexión.

## Revisión docente recomendada (por plantilla, no por ítem)

- ¿Estos errores y carencias aparecen realmente en tu alumnado?
- ¿Hay alguna pregunta fuera del nivel de 2.º de Bachillerato?
- ¿Son correctas las soluciones y explicaciones de cada plantilla? (Basta revisarla una vez: todas sus variantes aplican la misma regla.)
- ¿Falta algún caso importante del teorema de Bayes?
- ¿El lenguaje es adecuado para tu grupo?

Si el docente señala un problema con sus palabras, se ajusta el banco o el modelo; no hace falta que revise priors ni probabilidades.

## Cómo añadir un idioma

1. Copia `i18n/es.js` a `i18n/<código>.js` (p. ej. `ca.js`).
2. Traduce `ui`, `levels`, `categories`, `prereqs`, `factors`, `theory` y `bank` (los textos; la lógica y los números no se tocan).
3. Cambia `code`, `name` y `dateLocale`, registra `root.BayesI18N.<código>` y añade el `<script>` en `index.html`.
4. El selector de idioma detectará el nuevo paquete automáticamente.

---

Metodología: [recursos adaptativos bayesianos](https://jjdeharo.github.io/recursos-adaptativos/). El generador IRT aporta verosimilitudes iniciales; no sustituye una calibración con respuestas reales.
