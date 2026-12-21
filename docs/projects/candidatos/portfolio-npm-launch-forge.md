# El segundo paquete: de publicar sin abrir un agujero a un método que se prueba a sí mismo

> Estado: **`funky-forge@0.4.0`**, publicado el **2026-12-16** y `latest` en npm. Antes: `0.1.0`
> (2026-11-07), `0.2.0` (2026-11-11) y `0.3.0` (2026-12-13); `0.3.1` se preparó pero nunca llegó a npm y su
> arreglo viaja por primera vez en `0.4.0`.
> Revisado contra el registro, el repo y GitHub el 2026-12-16: **376 tests en 26 archivos, 376 pasan, 0 fallan,
> 0 omitidos** (~1,1 s en local); `pack:check` 42 archivos; `dist.integrity`
> `sha512-HIuwjdYhK2DYw4KP6zZibdgWkrVVox9ivfxcHut8Goe/j/331FHAU5tf5qS2qWxqpejn1IIOTtp1xuh6jxHGQA==`;
> `dist.shasum` `d3cd3d288303735d8edb2a573c7527b5a8e5f0b5`; dos atestaciones (npm publish v0.1 y SLSA provenance v1);
> GitHub Release `v0.4.0` inmutable. 288 descargas en los últimos 30 días medidos al 2026-12-14.
> Documento de portfolio. Versionado en git como data editorial del proyecto.

## Qué es

`funky-forge` planifica y cotiza proyectos de software en cuatro fases con compuertas: problema, diseño,
estimación y propuesta. Es un método portable en forma de skill más un CLI pequeño, cero dependencias, que se
niega a que el propio método se rompa por accidente: ninguna fase aprueba su propio trabajo, y cada número se
rastrea hasta un artefacto escrito, una revisión independiente y una decisión humana.

Escribirlo fue la mitad. La otra mitad era **publicarlo y operarlo sin abrir un agujero**, otra vez, después de
que el primer paquete de la familia enseñara cuatro fallos por las malas. Este documento cuenta lo que pasó de
`0.1.0` a `0.4.0`: los lanzamientos, los defectos, las decisiones que se volvieron reglas y las que todavía deben
probarse.

## Lo más fuerte para un portfolio

- **Lanzamiento verificable de punta a punta.** Cuatro versiones publicadas (`0.1.0` → `0.4.0`), tag `v0.4.0` en
  `1b8f055`, stage por OIDC sin credenciales, aprobación humana con 2FA, 42 archivos, `dist.integrity` y `shasum`
  publicados, dos atestaciones (npm publish v0.1 y SLSA provenance v1), Release inmutable y `npx` comprobado.
- **Benchmarks con números y con límites.** De 34 revisiones a 7/8/7 tras el tope; MXN 170,430 en E re-run y
  MXN 237,744 en G; F con 6 rondas `BLOCK` y sin precio, publicado tal cual; tokens y tiempo `not measured` /
  `not recorded` escritos con la misma tipografía que los aciertos.
- **Pruebas reales de escenarios, no testimonios.** Seis corridas documentadas con transcripts donde se
  conservaron, revisores ciegos por fase, dos resultados S5 puntuados por un juez ciego (F NO, G SÍ) y una auditoría
  S14 que encontró dos defectos de procedencia en el propio trabajo.
- **Calidad de entrega.** 376 tests en 26 archivos, 0 omitidos, CI en Ubuntu/Windows 22–24 y macOS 26 arm64,
  `pack:check` 42 archivos, `release-guard` en verde, 66 hallazgos de juicio antes de codificar y 4 de la auditoría
  de cierre, todos corregidos.
- **Historias de fallo convertidas en regla.** El guard del tag, el reporte de stage como módulo, el tope de
  rondas, la regla de tarifa, la evidencia contra el prompt inicial y el issue de la skill de release salieron de
  fallos concretos que este documento cuenta sin maquillar.

## La filosofía: por qué lo creamos

El proyecto no nació de una idea de negocio: nació de un problema propio. Cuando empecé a programar no sabía
organizar un proyecto ni ponerle precio; el alcance vivía en mi cabeza, el precio era una suposición y muchos
desarrolladores junior cobran barato con tal de que los contraten, regalando trabajo y tiempo por querer sentirse
validados. `funky-forge` existe para que ese junior tenga un **precio que se puede defender**, no uno por el que
pedir disculpas; y para que el método no se rompa por accidente cuando la conversación se larga, se compacta o
llega una tarde de descuido.

La página que gobierna el repo, `docs/philosophy.md`, fija dos propósitos:

1. **Un precio que se puede defender.** Cada número se rastrea hacia un artefacto escrito, una revisión
   independiente y una decisión humana, en vez de hacia una hoja de cálculo que nadie recuerda haber construido.
2. **Una herramienta que se niega a dejar romper el método por accidente.** `check` falla con una frase en vez de
   advertir y seguir; las reglas son ejecutables, no memorizadas.

Y una pregunta filtro decide qué entra: **¿esto hace un precio más defendible, o hace el método más difícil de
romper por accidente?** Si contesta sí a cualquiera de las dos, pertenece al producto; si contesta no a las dos, es
una preferencia. Cuando los dos propósitos chocan, gana el segundo dentro del CLI: negarse antes que adivinar,
advertir antes que bloquear y nunca decidir por la persona.

De esa filosofía salen las decisiones que el lector ve en el resto del documento:

- **La máquina se niega antes de que la persona se equivoque, y nunca responde por ella.** El precio, los riesgos
  aceptados, la aprobación de cada fase y el tag son decisiones humanas; el CLI solo hace cumplir las reglas.
- **La ausencia no es un error y la falta de evidencia no se rellena con una invención.** `check` dice lo que sabe,
  no más; un `not measured` es una respuesta honesta, no un hueco que se tapa con una estimación.
- **La profundidad sigue lo que está en juego, nunca la costumbre.** El riesgo decide qué tan profunda es una
  revisión y el dinero en juego decide cuántas rondas puede correr; un flujo que vuelve eterno un proyecto pequeño
  es un defecto del método, no prueba de cuidado.
- **Las audiencias están en orden:** desarrolladores junior primero (la razón de existir), senior después (donde el
  flujo largo se justifica) y personas fuera de tech servidas por el agente en lenguaje natural, nunca tecleando
  comandos, porque el agente es la capa de abstracción.
- **El registro se congela y el presente se edita; un defecto es un issue con reproducción medida.** Por eso este
  proyecto publica sus fallos, sus huecos y sus correcciones en lugar de esconderlos.
- **Cero dependencias, sin build y con el código que corre igual al que se revisó:** la desconfianza en la magia
  invisible también es una regla escrita.

El criterio de éxito de esa filosofía también quedó escrito desde el inicio: correr tests simulando escenarios
reales y publicarlos como evidencia, no como testimonio. Las seis corridas de validación, los jueces ciegos y la
página de pendientes que aparecen más abajo son la forma que tomó esa promesa.

## El pipeline que ya traía las cicatrices del primero

El primer paquete de la familia costó cuatro fallos, un unpublish accidental y veinticuatro horas de espera. El
segundo (`funky-forge`) salió de una sola vez en su `0.1.0`: reclamo del nombre, tag, stage por OIDC,
aprobación con segundo factor y verificación, sin reintentos. No fue suerte: fue que el pipeline llegó con las
cicatrices convertidas en código y en tests.

Las piezas que se copiaron y por qué copiarlas era el punto:

1. **El guard del tag antes del stage.** `npm stage publish` empaqueta la versión de `package.json`, y el tag es
   la identidad completa del artefacto. Un `v0.2.0` sobre un manifiesto `0.1.0` stagearía bytes que se describen
   como otra cosa, y una versión stageada ocupa el mismo índice que una publicada. `scripts/release-guard.js`
   responde exit `2` y corre **antes**: después del stage, la única salida posible es un reject con 2FA.
2. **El reporte como módulo, jamás como heredoc.** Los dos defectos que rompieron la primera publicación del otro
   paquete vivían justo ahí: el JSON de `--json` viene anidado bajo el nombre del paquete, y `prepublishOnly`
   hereda stdio, así que la salida del gate aterriza en el mismo archivo antes que el JSON. Cualquiera de los dos
   solo hace fallar el reporte *después* de stagear: un run rojo sobre una release que sí ocurrió. Aquí llegó ya
   resuelto con `scripts/stage-report.js` y fixtures tomadas de los archivos reales.
3. **El bootstrap documentado con su trampa.** Rechazar el único contenido de un paquete con solo el placeholder
   **despublica el paquete y se lleva su trusted publisher**. Por eso el reclamo se hizo con una versión que
   nunca va a salir (`0.0.0-stage`), en un worktree separado, y el `reject` quedó esperando a que existiera una
   versión real.

## Las dos cosas que este repo enseñó y el otro no tenía

- **El lector YAML propio rechaza bloques escalares.** `run: |` no parsea, así que el workflow usa `run:` de una
  línea por paso. Y como los tests parsean el workflow **con el mismo lector que usa el producto**, reintroducir
  un bloque escalar falla en la suite y no en un tag.
- **No hay branch protection, a propósito.** Entonces la única barrera entre un pull request rojo y `main` es una
  regla escrita: los checks terminados, como lista de estados (`SUCCESS`/`SKIPPED`/`NEUTRAL`), nunca `--watch`,
  que sale `1` mientras todavía están pendientes. `scripts/open-pr.js` y `scripts/wait-for-ci.js` nacieron de
  incidentes reales: cinco viajes perdidos en un día por un PR sin etiqueta, un rerun que reproducía carga
  congelada, un bucle atado a la rama y una suite que no parseaba. El primero decide sobre el **conjunto** de
  corridas del commit; el segundo sobre la **matriz**, no sobre el resumen de la corrida.

## La `0.1.0` y la `0.2.0`: publicar y ser visible

- **`0.1.0` (2026-11-07):** 38 archivos, 267.775 kB desempaquetados, `shasum` idéntico al del candidato
  stageado. La atestación es SLSA v1 y nombra `git+https://github.com/MaxGB23/funky-forge@refs/tags/v0.1.0` con
  su `gitCommit`: el único vínculo verificable entre el commit y lo que instala un usuario. Release de GitHub
  inmutable desde su creación. Cero credenciales en el repositorio y en los secretos de Actions.
- **`0.2.0` (2026-11-11):** el pack pasó a declarar su propia versión y `install` empezó a compararla antes de
  escribir —seis estados: ausente, idéntica, más vieja, editada, sin versión, más nueva—; una copia más nueva que
  el binario se rechaza sin preguntar, porque un validador no acepta un protocolo más nuevo que él mismo. 39
  archivos, `dist.integrity` idéntica al `sha512` del artefacto stageado revisado antes de aprobarlo, procedencia
  SLSA v1 sobre `refs/tags/v0.2.0` y Release inmutable.

Y una lección de visibilidad que vale documentar: cuatro días después de publicar la `0.1.0`, el paquete no
aparecía en la búsqueda de npm por su nombre exacto. La metadata estaba completa, así que no faltaba nada
arreglable en archivos: el paquete publicado por el flujo de stage y aprobación podía quedar **sin documento de
índice**, y un publish posterior lo creó. La `0.2.0` salió primero en la búsqueda por su nombre. **Estar
publicado y estar visible son dos hechos distintos, y el segundo se mide.**

## La `0.3.0`: la compuerta aprende a escribir — y a dudar

El 2026-12-13 llegó la versión que convirtió el CLI en un ciclo completo de aprobación:

- **`approve <fase>` y `stale <fase>`.** `approve` corre la misma evaluación que `check` y escribe `status`,
  `approved_by`, `approved_at` y `approved_hash`; se niega salvo los dos estados que existe para limpiar
  (`APPROVED_CONTENT_CHANGED` y `STALE_ARTIFACT`) y re-lee el archivo para verificar el hash en vez de confiar en su
  propio éxito. `stale` revoca una aprobación y propaga `stale` a los dependientes que estaban aprobados, dejando
  intacto al que nunca se aprobó.
- **El informe de compuerta dice qué revisó.** `artifact_hash` y `approved_hash` separan dos hechos: lo que el
  revisor leyó y lo que la persona aprobó. Un informe sin huella advierte (`GATE_REPORT_UNBOUND`); un valor
  ilegible es error (`GATE_REPORT_MALFORMED`); un informe que nombra otro cuerpo se reporta `GATE_REPORT_STALE`
  en 0.3.0 (en 0.4.0 ese código se retira: el informe dice lo que el revisor leyó y `approved_hash` ata el cuerpo
  que queda en pie).
- **Un gate que no lee no puede aprobar.** `TABLE_ROW_SHAPE` y `TABLE_ROW_WRAPPED` rechazan una fila de tabla más
  corta que su encabezado o partida en dos líneas, que antes se contaba sin leer su texto. Y la plantilla de
  diseño empezó a traer las secciones que `check design` exige (`Must-have coverage` y `Open decisions`), con un
  test que asegura que toda sección requerida por una fase es un encabezado en su plantilla.
- **La primera corrida de validación por el CLI**, `docs/validation/project-c.md`: 22 hallazgos en 34 revisiones.
  El dato que cambiaría el diseño después: un proyecto pequeño hizo esperar demasiado al dueño por loops de
  verificadores, y ninguna de las revisiones las detectaba `check`.

## La `0.3.1`: el fix que no salió

Preparada pero nunca publicada en npm; su arreglo viaja por primera vez en `0.4.0`. `calc --write` reescribía el
cuerpo de una **estimación aprobada** y dejaba la aprobación en pie: `status` seguía `approved`, `approved_hash`
conservaba el valor viejo, la propuesta seguía cotizando el alcance viejo, y el comando salía `0` tras imprimir
un aviso que decía que la aprobación había sido revocada. Nada la había revocado.

Ahora:

- **Se niega.** Escribir sobre una estimación aprobada sale `2` (`APPROVED_ESTIMATE_WRITE_REFUSED`) y no cambia un
  byte; el mensaje nombra las dos salidas: `stale estimate` antes del comando, o `--force`.
- **La prueba es el hash, no los bytes.** `approved_hash` cubre el cuerpo normalizado, así que un archivo con
  CRLF o espacios al final no es un cuerpo distinto; solo un hash que se movería es un cuerpo que se movería.
- **Una aprobación sin hash usable** es `APPROVED_HASH_UNUSABLE` y se niega sin escribir nada, incluso cuando la
  escritura no habría cambiado nada, porque sin hash nada puede decir si el cuerpo es el aprobado.
- **`--force` escribe y declara el costo** (`APPROVED_CONTENT_CHANGED`) para que la ruta deliberada de
  re-cotización siga funcionando; `--json` reporta la negativa con `{ "ok": false, "errors": [...] }` y exit `2`.

La distinción de exit codes es deliberada: `approve` responde `ALREADY_APPROVED` (`1`) porque la entrada ya está
en el estado pedido; `calc` responde `2` porque el siguiente movimiento pertenece a una persona.

## La `0.4.0`: el conjunto entero

El 2026-12-16 se publicó la versión que reúne todo el conjunto de mejoras, con una regla de release que el dueño
fijó desde el inicio: **una sola release lleva todo el conjunto, y solo sale con todas las pruebas pasadas; la
evidencia es lo más importante.** Entre `0.3.0` y `0.4.0` hay **78 commits, 24 pull requests fusionados y 54
archivos cambiados (+3,399 / −227)**; la suite pasó a **376 tests en 26 archivos** y el paquete a **42 archivos**.

Lo que agrega:

### 1. El informe de compuerta v2: formato explícito y binding por cuerpo

- `schema: 1` y `method_version: 1` obligatorios en artefactos y en informes; un valor ausente o distinto se
  rechaza con `SCHEMA_UNSUPPORTED` o `METHOD_VERSION_UNSUPPORTED`, con un mensaje de cuatro partes —archivo,
  valor encontrado, valor soportado y acción—. No hay lectura dual y no hay migración automática: un informe
  anterior a 0.4.0 se rehace revisando la fase otra vez en la forma actual.
- `artifact_hash` registra el cuerpo que la revisión leyó; `approved_hash` ata el cuerpo que queda en pie;
  `GATE_REPORT_STALE` se retira; una edición posterior a la aprobación sigue siendo `APPROVED_CONTENT_CHANGED`.
- Cada `accepted_risks` lleva `body_hash` del cuerpo aceptado: una aceptación firmada para un cuerpo viejo deja
  de satisfacer al nuevo (`RISK_NOT_ACCEPTED`) hasta que se firme otra para el cuerpo en pie.
- Cada resolución de hallazgo se escribe `- Decision: fixed in sha256:<hash>` y cualquier `fixed in …` que no sea
  un hash es `GATE_REPORT_MALFORMED`.
- Los encabezados de hallazgo aceptan prefijo de ronda (`### [R<round>-]F<id> - Severity: <level>`), un bloque
  termina en el siguiente encabezado de nivel tres o más alto, y `escalation_reason` es obligatorio en todo
  informe (una revisión `light` con `blocker`/`high` sin razón es `GATE_REPORT_MALFORMED`).

### 2. La regla de tarifa: el precio es una decisión humana, con base

- `calc` sigue negándose con `RATE_MISSING` mientras `hourly_rate` no sea numérico.
- Lo que cambia es el registro en `.funky-forge/assumptions.md`: `hourly_rate_source` es `user-provided` (con
  quién lo decidió, sobre qué y de dónde sale el número, bajo `## Rate basis`) o `market-reference` (con 2–3
  referencias fechadas en `market_references`; un conteo distinto advierte `MARKET_REFS_MISSING`, error bajo
  `check --strict`).
- El cuarto lente del revisor comercial revisa la tarifa registrada y su base en vez de aceptar un número
  inventado por el autor.

### 3. Tope de rondas y regla de parada

- Por defecto, **dos rondas de revisión por fase**; una tercera —y cualquier posterior— es decisión humana
  registrada en `decisions.md` con su razón.
- Una fase para de revisarse cuando una ronda no devuelve ningún `blocker` o `high` nuevo, con los anteriores
  resueltos o aceptados para el cuerpo que queda en pie, diga lo que diga el veredicto. `BLOCK` sigue sin poder
  avanzar (`BLOCK_VERDICT`) hasta que un informe posterior arregle o acepte sus hallazgos.
- Riesgo decide profundidad; dinero en juego decide cuántas rondas puede correr esa profundidad.

### 4. Seis corridas documentadas, con lo que no se midió

`docs/validation/index.md` es la página de medición con la tabla S10 (identidad, brief, paquete, commit, tarball,
harness, modelo, prompt set, reloj, tokens, dinero, comandos y códigos) para las corridas C, D, E, E re-run, F y G.
Las cifras que sostienen el diseño:

- **C (antes del tope):** 16 / 9 / 5 / 4 = **34 revisiones**, 22 hallazgos, cuatro fases aprobadas.
- **D:** 7 rondas, 41 hallazgos, MXN 19,211.
- **E:** se detuvo en `estimate` por `RATE_MISSING`, sin precio; su re-run bajo la regla de tarifa: 8 rondas, 50
  hallazgos (49 corregidos, 1 aceptado), **MXN 170,430** a 375/h `user-provided`.
- **F (empresa grande):** 8 rondas en 2 fases, con **6 rondas `BLOCK` en diseño**, 62 hallazgos, 54 corregidos, 8
  sin resolver; el cliente retiró el alcance y no hay precio. Un juez ciego puntuó el resultado S5 como **NO**.
- **G (despacho de abogados, experto de dominio fuera de tech):** **7 rondas**, 42 hallazgos, todos corregidos,
  cuatro fases aprobadas por Ricardo Mendiola, precio esperado **MXN 237,744** a 450/h `user-provided`; el precio
  se movió una sola vez (+10,530 por horas post-go-live). Un juez ciego puntuó S5 como **SÍ** y otro auditó los
  `not_verified` (S14), encontrando dos defectos de procedencia documentados.
- **El rol no técnico:** la persona habla en lenguaje natural y nunca teclea comandos; el agente es la capa de
  abstracción que corre el CLI y los verificadores. En G, el cliente abogado aportó los hechos en seis turnos y
  el agente condujo el proceso hasta el precio.
- **Lo no medido está escrito:** tokens y dinero `not measured` en las seis corridas; reloj por fase
  `not recorded`; modelo `not recorded`; transcripts de D y E perdidos y nunca commiteados; una sola muestra
  pequeña bajo el tope; sin usuario no técnico real independiente; sin segundo harness (B7).

### 5. Evidencia contra el prompt inicial, y lo que queda pendiente

El dueño pidió juzgar contra el prompt inicial real, no contra el resumen. El prompt se recuperó **verbatim** de la
sesión donde nació y se guardó en `docs/releases/0.4.0-evidence.md`; la página evalúa expectativa por
expectativa: gates en verde; bucle acotado en el proyecto pequeño (G: 7 rondas frente a 34 de C); audiencia fuera
de tech ejercitada a través del agente en G (simulada); proyecto grande sin converger; tokens/tiempo sin medir.

`docs/releases/0.4.0-pending.md` lista los huecos P1–P6 con su «done when»: medir tokens y tiempo por fase;
segundo proyecto pequeño sin ronda extra humana; convergencia del proyecto grande o resultado no estimable
justificado; usuario real no técnico independiente; desarrolladores junior reales y segundo harness; completitud
de registros y políticas de contribución/release (B3, B4, B10, B15). Y `docs/releases/0.4.0-evidence.md` y
`docs/releases/0.4.0-pending.md` están enlazados desde `docs/release.md`.

### 6. Release notes de calidad y publicación verificada

La release `v0.4.0` se preparó con el pipeline de siempre: tag `v0.4.0` sobre `1b8f055`, workflow que stagea por
OIDC con `npm stage publish`, candidato `fa1fcc84-50ec-4f31-8957-ba935ebb3db0`, aprobación humana con 2FA, y
verificación de lo que recibe un tercero:

- `npm view funky-forge@0.4.0`: versión `0.4.0`, `dist-tags.latest = 0.4.0`.
- `dist.integrity` `sha512-HIuwjdYhK2DYw4KP6zZibdgWkrVVox9ivfxcHut8Goe/j/331FHAU5tf5qS2qWxqpejn1IIOTtp1xuh6jxHGQA==`,
  `dist.shasum` `d3cd3d288303735d8edb2a573c7527b5a8e5f0b5`.
- Dos atestaciones publicadas (npm publish v0.1 y SLSA provenance v1).
- `npx funky-forge@0.4.0 --version` en un directorio vacío responde `funky-forge 0.4.0`.
- GitHub Release `v0.4.0` inmutable, con enlaces de descarga (npm, tarball, fuentes `.tar.gz`/`.zip`), comandos de
  instalación, guía de actualización desde 0.3.x, tabla de verificación, integridad y huecos conocidos.
- `pack:check` 42 archivos, `release-guard --tag v0.4.0` exit 0, CI verde en Ubuntu/Windows 22/24 y macOS 26
  arm64; cero credenciales y cero secretos en el repo y en Actions.

## Lo que enseñó el lanzamiento de `0.4.0`

Un lanzamiento no termina cuando el registro acepta los bytes; estas son las lecciones que quedaron como issues,
docs o reglas, no como anécdota:

1. **El tag no es un borrador.** El tag `v0.4.0` se empujó antes de la aprobación explícita de la release; cuando
   se detuvo para revisar la evidencia primero, la aprobación con 2FA vino después de la revisión. De ahí salió el
   issue #136: la skill de release debe decir explícitamente que no se ejecuta sin aprobación humana, empezando
   por el tag, y hay que revisar el flujo que ya está implementado en `funky-secure` (`AGENTS.md` y su skill de
   release). El tag no se movió y el Release sigue inmutable: la corrección es de regla, no de historia reescrita.
2. **El prompt inicial casi se pierde.** Solo existía como resumen en una memoria; la primera versión del
   documento de evidencia citaba como "prompt inicial" una instrucción posterior de proceso de release. El dueño
   lo detectó, el prompt se recuperó verbatim de la sesión donde nació (1,677 caracteres) y se guardó en memoria y
   en el repo. De ahí la lección: **la intención del producto se conserva verbatim o se pierde en paráfrasis.**
3. **La cola de macOS es de GitHub, pero el diseño la amplifica.** La pata `test-macos` fue cancelada después de
   ~15 minutos en cola con la anotación "The job was not acquired by Runner of type hosted even after multiple
   attempts"; no falló ningún test. Al relanzarla pasó en 47 segundos. El workflow dispara en `opened, labeled,
   unlabeled, edited…` y `open-pr` crea el PR con etiqueta casi a la vez, así que se piden dos runs idénticos por
   commit y el doble de runners macOS; además `--timeout 540` de `open-pr` era menor que los ~15 minutos que
   GitHub tarda en declarar el runner inalcanzable. Quedó el issue #135 para deduplicar sin debilitar macOS, y
   como mitigación del día se relanzó el job cancelado.
4. **La auditoría de cierre encontró cuatro cosas.** Un juez ciego (`J3`, single) revisó el plan completo cuando
   todas las tareas estaban cerradas y devolvió cuatro hallazgos: celdas de commit vacías para checkpoints y tres
   tareas en la tabla, una ruta de `J2` declarada `PAIR` cuando corrió `SINGLE` por PR (con `PAIR` solo en #117),
   y el cuerpo del Release diciendo que el release se construyó con PRs #116–#131 cuando el tag es el merge de
   #128. Todos se corrigieron en el plan (`L9`) y en el Release (PR #133). **Una auditoría de cierre sobre trabajo
   ya publicado sirve, aunque duela.**
5. **Las notas de la release también son producto.** La primera versión del cuerpo del Release era un resumen
   seco; se reescribió con enlaces de descarga, instalación, guía de actualización desde 0.3.x, tabla de
   verificación, integridad, provenance, huecos conocidos y créditos. Lo que el usuario nuevo ve primero no es el
   changelog interno: es una página que le permite instalar, entender qué cambió y confiar en los bytes.

## Resultado medido de la `0.4.0`

| Dato | Valor (2026-12-16) |
|---|---|
| Versión / tag | `0.4.0` `latest` / `v0.4.0` en commit `1b8f055` |
| Archivos del paquete | 42 (`bin` 1, `src` 19, `skill` 18, `public` 1, README, LICENSE, `package.json`) |
| `dist.integrity` | `sha512-HIuwjdYhK2DYw4KP6zZibdgWkrVVox9ivfxcHut8Goe/j/331FHAU5tf5qS2qWxqpejn1IIOTtp1xuh6jxHGQA==` |
| `dist.shasum` | `d3cd3d288303735d8edb2a573c7527b5a8e5f0b5` |
| Atestaciones | 2: npm publish v0.1 y SLSA provenance v1 |
| Release GitHub | inmutable, publicada después de la aprobación con 2FA |
| Instalación verificada | `npx funky-forge@0.4.0 --version` → `funky-forge 0.4.0` |
| Tests | 376 en 26 archivos, 0 fallos, 0 omitidos (~1,1 s local) |
| Contrato empaquetado | `pack:check` 42 archivos, 6 entradas de `files` |
| CI | Ubuntu/Windows Node 22 y 24, macOS 26 arm64 Node 24, más `pr-policy` |
| Guard de release | `release-guard --tag v0.4.0` exit 0 |
| Descargas | 288 en los últimos 30 días (2026-11-15 a 2026-12-14) |
| Credenciales / secretos | cero en el repo y en Actions; trusted publisher solo `npm stage publish` |

## Herramientas y opiniones que entraron al método

No lo construí a ciegas ni con una sola opinión:

- **Jueces ciegos independientes** con la skill `funky-judge`: `J1` revisó el plan antes de codificar en tres
  rondas `PAIR` (66 hallazgos totales, todos adjudicados); `J2` revisó las afirmaciones de cada PR; `J4` revisó la
  nota de release dos rondas (6 + 3 hallazgos); `J3` auditó el cierre (4 hallazgos). Nada de esto es una nota de
  aprobación: son hallazgos con evidencia y corrección.
- **Subagentes** para corridas de validación en directorios aislados (`funky-lakra`), revisores de fase en
  sesiones frescas y revisión nativa RDD antes de publicar.
- **Estándares y herramientas abiertas de la comunidad**: Node.js sin dependencias, npm trusted publishing con
  OIDC y aprobaciones stage, atestaciones SLSA v1, GitHub Actions con actions fijadas por SHA, releases inmutables,
  Conventional Commits, issues primero con `status:approved`, ODD como flujo de trabajo y evidencia reproducible.
- **Las políticas de contribución están en evolución**, con issues abiertos para que entren más opiniones: #134
  (buscar duplicados antes de abrir issue, evitar datos sensibles como usernames o envs en el body y declarar
  cuándo un issue fue asistido por IA), #136 (skill de release: aprobación humana explícita antes del tag, y
  revisar el flujo de `funky-secure`) y #135 (deduplicar runs de CI y aliviar la cola de macOS).

## La idea que se lleva

Un pipeline no se vuelve confiable porque lo probaste una vez, sino porque **cada fallo se convierte en una
aserción**, una regla escrita, un documento o un issue con reproducción medida. El `0.4.0` no salió más fácil que
el `0.1.0`: llevó 16 tareas, 4 checkpoints de juicio, 3 rondas de plan, 6 corridas de validación, una auditoría de
cierre y una revisión de evidencia contra el prompt original; salió **con las pruebas y la evidencia en verde**, y
con lo que no se cumplió escrito con nombre.

Y una segunda idea, que costó aprenderla: **la presentación de la release es parte del producto y la intención se
guarda verbatim.** Un buen paquete con notas secas, sin enlaces de descarga ni huecos declarados, desperdicia el
trabajo; y un prompt inicial que solo vive en un resumen termina citando lo que no era. Este release corrigió las
dos cosas.

## Enlaces de verificación

- npm: <https://www.npmjs.com/package/funky-forge>
- GitHub: <https://github.com/MaxGB23/funky-forge>
- Release `v0.4.0`: <https://github.com/MaxGB23/funky-forge/releases/tag/v0.4.0>
- Nota de versión: <https://github.com/MaxGB23/funky-forge/blob/v0.4.0/docs/releases/0.4.0.md>
- Evidencia: <https://github.com/MaxGB23/funky-forge/blob/main/docs/releases/0.4.0-evidence.md>
- Pendientes: <https://github.com/MaxGB23/funky-forge/blob/main/docs/releases/0.4.0-pending.md>
- Validación: <https://github.com/MaxGB23/funky-forge/blob/main/docs/validation/index.md>
- Issues: <https://github.com/MaxGB23/funky-forge/issues>
