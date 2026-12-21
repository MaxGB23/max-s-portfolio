# funky-forge: un precio que se puede defender

> Estado: **`funky-forge@0.4.0`**, publicado el 2026-12-16 y `latest` en npm; versiones publicadas `0.1.0`,
> `0.2.0`, `0.3.0` y `0.4.0`, con tags `v0.1.0`–`v0.4.0`. Licencia MIT, cero dependencias, Node.js 22+.
> Medido contra el repo y el registro el 2026-12-16: **376 tests en 26 archivos, 376 pasan, 0 fallos, 0 omitidos**
> (~1,1 s en local); `npm run pack:check` en verde (42 archivos empaquetados contra 6 entradas de `files`);
> `dist.integrity` `sha512-HIuwjdYhK2DYw4KP6zZibdgWkrVVox9ivfxcHut8Goe/j/331FHAU5tf5qS2qWxqpejn1IIOTtp1xuh6jxHGQA==`;
> dos atestaciones publicadas (npm publish v0.1 y SLSA provenance v1); GitHub Release `v0.4.0` inmutable.
> Documento de portfolio. Versionado en git como data editorial del proyecto.

## Qué es

`funky-forge` planifica y cotiza proyectos de software en cuatro fases con compuerta: problema, diseño,
estimación y propuesta. Son dos piezas que viajan juntas: un **método portable** en forma de skill para cualquier
arnés de agente, y un **CLI pequeño y determinista** que se niega a que el método se rompa por accidente.

La tesis está en la primera línea del README: **el punto es un precio que se puede defender.** Cada número de una
propuesta se rastrea hacia un artefacto escrito, una revisión independiente y una decisión humana; nunca hacia una
hoja de cálculo que nadie recuerda haber construido.

Lo que no es, dicho en el propio repo: no escribe el código del proyecto y no reemplaza a la persona que decide si
el proyecto vale la pena. Planifica, pone precio y deja la decisión donde tiene que estar: en una persona.

En npm: [`funky-forge`](https://www.npmjs.com/package/funky-forge) · En GitHub:
[`MaxGB23/funky-forge`](https://github.com/MaxGB23/funky-forge) · Release actual:
[`v0.4.0`](https://github.com/MaxGB23/funky-forge/releases/tag/v0.4.0).

## Lo que este proyecto prueba en 30 segundos

Si el lector solo va a mirar una pantalla, debería ver estos hechos verificables —no adjetivos—:

- **Producto real en npm, no un ejercicio.** `funky-forge@0.4.0` es `latest` y Release `v0.4.0` es inmutable: 42
  archivos empaquetados, cero dependencias, aprobación humana con 2FA, stage por OIDC sin credenciales, dos
  atestaciones (npm publish v0.1 y SLSA provenance v1) y `npx funky-forge@0.4.0 --version` → `funky-forge 0.4.0`.
- **Pruebas que sostienen la promesa.** 376 tests en 26 archivos, 0 fallos, 0 omitidos, CI en Ubuntu, Windows y
  macOS 26 arm64 (Node 22/24), `pack:check` 42 archivos, `release-guard` en verde, y una política de test con cinco
  criterios de admisión y deuda declarada por archivo y línea.
- **Benchmarks y evidencia de escenarios reales.** Seis corridas documentadas (C, D, E, E re-run, F y G) más dos
  proyectos planeados a mano (A y B): de **34 revisiones** en C a **7 / 8 / 7** tras el tope de rondas; precio
  esperado **MXN 170,430** en E re-run y **MXN 237,744** en G; la corrida grande F devolvió **6 rondas `BLOCK`** y se
  detuvo sin precio, documentada con el mismo rigor. Los resultados S5 de F y G los puntuaron jueces ciegos con
  nombre (NO / SÍ), y la corrida G pasó una auditoría S14 independiente.
- **Opiniones independientes, no autoevaluación.** El plan se juzgó antes de codificar en 3 rondas `PAIR` con
  **66 hallazgos** totales; el release note pasó 2 rondas (6 + 3 hallazgos); la auditoría de cierre `J3` devolvió
  **4 hallazgos** —todos corregidos—. Los jueces no ven mi defensa ni se ven entre sí.
- **La honestidad también es señal de seniority.** La página de evidencia y la de pendientes dicen literalmente
  `not measured` donde faltan tokens, `not recorded` donde falta el reloj por fase, y nombran un proyecto grande sin
  precio y la falta de un usuario no técnico real independiente. Lo que no está probado no se presenta como
  probado.

**Para contar en una entrevista:** «automaticé el método de planeación y cotización que yo mismo necesitaba como
junior que no sabía cobrar; lo convertí en un producto open source publicado en npm con cadena de suministro
verificable, 376 tests en tres sistemas operativos, y seis escenarios simulados con jueces ciegos que me encontraron
66 defectos antes de escribir código; cuando la evidencia no alcanzó, publiqué los huecos con nombre en vez de
inflar la conclusión».

## Por qué existe: mi problema, no una idea abstracta

Antes de saber organizar un proyecto, no sabía cómo organizarlo; cuando terminaba uno, no sabía cuánto cobrarlo.
El alcance vivía en mi cabeza, el precio era una suposición y la suposición fallaba en la dirección que cuesta
dinero: cobrar barato para que te contraten y regalar trabajo y tiempo por querer sentirte aceptado. Escribir los
cuatro artefactos, en orden, con algo que se niega a que se contradigan, arregló más de lo que esperaba.

El prompt inicial del proyecto —recuperado verbatim de mi sesión de trabajo y guardado como evidencia en
`docs/releases/0.4.0-evidence.md`— lo dice con mis palabras:

> «Hay casos… que se hacen eternos por tener que estar corrigiendo en loop por cada verify. Hay proyectos que no
> requieren tanta complejidad, hay otros que requieren mucha planeacion de arquitectura en nube, etc. Escala. No
> es lo mismo hacer una solucion a una empresa gigante que genera millones… no es lo mismo que un negocio pequeño
> en una ciudad pequeña y muy barata como la mia acambaro guanajuato. Pensado principalmente para devs, (jr)
> porque suelen ser mas inexpertos y no saber cómo cobrar… Hay otra area que no hemos tomado en cuenta, y es
> cualquiera fuera de tech… Mi criterio de exito es correr tests simulando escenarios reales, para tenerlos
> documentados como evidencia que nuestra herramienta en verdad sirve, y se adapta a cada persona, team,
> proyecto, etc.»

Ese texto fijó las tres audiencias y la forma del producto:

- **Desarrolladores junior primero.** Son la razón de existir de la herramienta: no saben cómo poner precio y
  muchos cobran barato con tal de que los contraten. Necesitan un precio que puedan defender, no uno por el que
  pedir disculpas.
- **Desarrolladores senior después.** El flujo tiene que escalar para ellos: una revisión larga y con compuertas se
  justifica cuando el proyecto mueve dinero real y arquitectura real.
- **Personas fuera de tech al final, y servidas por el agente.** La herramienta es asistida por agentes de IA: la
  persona conversa en lenguaje natural y nunca teclea comandos; el agente es la capa de abstracción que corre el
  CLI y guía el proceso mientras los verificadores sostienen las reglas que la persona todavía no puede sostener.

Y fijó dos criterios que hoy son restricciones de diseño, no deseos:

1. **El flujo no puede volverse eterno en un proyecto sencillo.** Un presupuesto de rondas y una regla de parada
   tienen que estar escritos, porque el costo del loop lo paga el usuario en suscripciones o tokens.
2. **La evidencia son escenarios reales simulados y documentados**, no una promesa de marketing: seis corridas
   publicadas, con lo que salió mal incluido.

## El problema que ataca

Cotizar software a mano falla siempre en los mismos sitios:

- El alcance se negocia en una conversación y cada lado lo recuerda distinto.
- La estimación vive en una hoja de cálculo sin procedencia: horas PERT por tarifa, sin saber de dónde sale cada
  hora ni cuándo dejó de ser cierta.
- La propuesta repite el precio. Cuando la estimación cambia, la propuesta no, y el documento que llega al cliente
  es el que menos sabe.
- Nadie firma. Si el precio se mueve, no hay registro de quién lo autorizó ni de cuándo.
- La tarifa no existe o se inventa: sin una decisión humana registrada, el cálculo se detiene o produce un número
  que nadie puede defender.
- El proceso de revisión se vuelve un bucle caro: treinta y cuatro revisiones para cuatro documentos, con
  hallazgos oscilando en lugar de converger.

La respuesta del producto es un trato incómodo pero honesto: **un artefacto que cambió después de ser aprobado no
está aprobado.** La aprobación es el SHA-256 del cuerpo normalizado del artefacto, no un "dale" en un chat. Editar
un artefacto aprobado lo devuelve a `APPROVED_CONTENT_CHANGED`, y todo lo que dependía de él queda
`STALE_ARTIFACT` hasta que alguien vuelva a pasar por la compuerta.

## La filosofía: por qué lo creamos, dos propósitos y una pregunta filtro

La constitución del repositorio es `docs/philosophy.md`: nació del problema que cuento arriba y se resume en dos
propósitos y una pregunta filtro que decide cada desacuerdo del proyecto. No es un texto decorativo: cuando una
decisión no encaja en las reglas, se lee esa página antes de proponer algo nuevo, y si una decisión contradice un
invariante, necesita su propio RFC y una errata con fecha.

Todo lo que entra al producto pasa una pregunta, escrita en `docs/philosophy.md`: **¿esto hace un precio más
defendible, o hace el método más difícil de romper por accidente?** Si contesta sí a cualquiera de las dos,
pertenece a la herramienta y gana discusiones contra el gusto. Si contesta no a las dos, es una preferencia.
Cuando los dos propósitos chocan, gana el segundo dentro del CLI: negarse antes que adivinar, advertir antes que
bloquear y nunca decidir por la persona.

De ahí salen once invariantes; las que más se notan en el uso diario:

- **La ausencia no es un error.** Un informe sin huella advierte (`GATE_REPORT_UNBOUND`); un informe que nombra un
  cuerpo distinto no es un error, porque dice lo que el revisor leyó y `approved_hash` es lo que ata lo que la
  persona aprobó. El registro no obliga a mentir para pasar una comprobación.
- **Una regla que no se puede violar es ejecutable; el resto es un prompt.** `check` se niega; los prompts
  describen intención.
- **La máquina se niega antes de que la persona se equivoque, y nunca responde por ella.** El consentimiento, la
  aprobación y el tag siguen siendo decisiones humanas.
- **El registro se congela; el presente se edita.** Un RFC cerrado se corrige con una errata fechada; el log de
  una tarea solo se anexa.
- **Un defecto es un issue con una reproducción medida.** `check ok` no es evidencia de que la herramienta esté
  bien.
- **La profundidad sigue lo que está en juego, nunca la costumbre.** El riesgo decide qué tan profunda es una
  revisión; el dinero en juego decide cuántas rondas puede correr.
- **Un bucle de revisión necesita regla de parada.** Las rondas que no convergen son un defecto del método, no
  prueba de diligencia.

## Cuatro fases, una compuerta cada una

| Fase | Artefacto | Pregunta | Revisor | Profundidad por defecto |
|---|---|---|---|---|
| `problem` | `brief.md` | ¿Vale la pena construirlo, y para quién? | `reviewers/product.md` | ligera |
| `design` | `design.md` | ¿Cuál es el diseño mínimo que satisface el brief? | `reviewers/design.md` | profunda |
| `estimate` | `estimate.md` | ¿Cuánto cuesta, y por qué? | `reviewers/commercial.md` | profunda |
| `proposal` | `proposal.md` | ¿Qué exactamente se está vendiendo? | `reviewers/commercial.md` | ligera |

Cada fase se recorre igual: se escribe el artefacto, `check` valida esquema y dependencias, se elige la
profundidad por disparadores explícitos, se delega un revisor **independiente, ciego y de solo lectura**, se guarda
el informe en `gates/<n>-<fase>.md`, se vuelve a correr `check`, se presenta a la persona y solo entonces
`funky-forge approve <fase> --by <nombre>` escribe la aprobación. Esa aprobación no es un flag: es el
`approved_hash` del cuerpo normalizado, y el comando re-lee el archivo y vuelve a verificar el hash en vez de
creer en su propio éxito.

Tres frases del método sostienen el resto:

> Reviewers are independent, blind, and read-only. They never edit files.

> The human approves every phase and accepts every risk. The price is a human decision.

> No phase advances without `check` passing and a gate report on disk.

**La versión 0.4.0 hizo que el informe de compuerta también sea verificable.** El formato v2 (`schema: 1`,
`method_version: 1`) exige marcadores explícitos: un artefacto o informe con marcador ausente o desconocido se
rechaza con `SCHEMA_UNSUPPORTED` o `METHOD_VERSION_UNSUPPORTED`, nombrando archivo, valor encontrado, valor
soportado y acción; no hay lectura dual ni migración automática. El informe guarda `artifact_hash` (el cuerpo que
la revisión leyó) y `approved_hash` es el que ata el cuerpo que queda en pie. Las decisiones de hallazgos se
escriben `- Decision: fixed in sha256:<hash>` (cualquier `fixed in …` que no sea un hash es
`GATE_REPORT_MALFORMED`), y cada riesgo aceptado en `accepted_risks` lleva `body_hash` del cuerpo aceptado. Un
bloque de hallazgo termina en el siguiente encabezado de nivel tres y sus ids se prefijan por ronda
(`### [R<round>-]F<id> - Severity: <level>`). `escalation_reason` es obligatorio en todo informe; una revisión
`light` que devuelve un `blocker` o `high` sin razón es `GATE_REPORT_MALFORMED`.

**Una fase avanza solo cuando las tres cosas coinciden** — `check` pasa, el informe de compuerta no dice
`BLOCK`, y la persona lo aprueba. Ninguna de las tres puede sustituir a otra.

## Un flujo que escala sin volverse eterno

La segunda mitad del método es tan importante como la compuerta: **que el costo del flujo corresponda al
proyecto.** Un negocio pequeño en Acámbaro no puede pagar la revisión de una empresa que genera millones, y una
empresa con arquitectura en nube no debe recibir la revisión de una panadería.

Lo que se decidió y se publicó en 0.4.0:

- **Profundidad ligera vs. profunda por disparadores, no por ocurrencia.** `light` es una pasada, un lente, hasta
  3 hallazgos y sin ronda de aclaración; `deep` lleva brief completo, todos los lentes, evidencia por hallazgo,
  hasta 8 hallazgos y una ronda de aclaración. Cualquiera de estos cinco disparadores vuelve profunda una fase:
  más de un flujo central en el brief, una señal de riesgo (dinero, aislamiento de datos por cliente, tiempo real,
  integraciones externas, cumplimiento, alto volumen), alcance nuevo en la propuesta que no está en la estimación,
  pedido explícito de la persona, o que una pasada light devuelva `BLOCK` o un hallazgo `blocker`/`high`.
- **Tope de rondas y regla de parada (B1).** El tope por defecto es **dos rondas de revisión por fase**; una
  tercera ronda —y cualquier posterior— es decisión humana registrada en `decisions.md` con su razón. Una fase
  para de revisarse cuando una ronda no devuelve ningún hallazgo `blocker` o `high` nuevo, con los anteriores
  resueltos o aceptados para el cuerpo que queda en pie. El tope es un límite, no una promesa de que una ronda
  encuentre algo; `BLOCK` sigue sin poder avanzar (`BLOCK_VERDICT`) hasta que un informe posterior arregle o
  acepte sus hallazgos.
- **La tarifa es una decisión de una persona, con su base registrada.** `calc` sigue negándose con `RATE_MISSING`
  mientras `hourly_rate` no sea numérico; lo que cambió es el registro alrededor: `hourly_rate_source` es
  `user-provided` (con quién lo decidió, sobre qué y de dónde sale el número, bajo `## Rate basis` en
  `assumptions.md`) o `market-reference` (con 2–3 referencias fechadas en `market_references`; un conteo distinto
  advierte `MARKET_REFS_MISSING`, error bajo `--strict`). El cuarto lente del revisor comercial revisa la tarifa
  registrada y su base en vez de aceptar un número inventado por el autor.
- **El precio se mueve por una razón, no por ronda.** En la corrida G el precio esperado pasó una sola vez de
  MXN 227,214 a MXN 237,744 (+10,530) cuando la única línea de costo que faltaba —las horas posteriores al
  go-live— se estimó en la ronda 3 de `estimate`.

La regla más honesta del método: **el riesgo decide qué tan profundo; el dinero en juego decide cuántas rondas
puede correr esa profundidad.** Un proyecto con alto valor pero sin señal de riesgo no recibe una revisión más
pesada; recibe un presupuesto de corrección mayor.

## Los artefactos son archivos con nombre fijo

Un proyecto tiene seis documentos y cuatro informes de compuerta. Los nombres no son configurables, y esa rigidez
es deliberada: hace que el estado sea inspeccionable con `ls` y que dos proyectos no puedan estar "medio"
estructurados de formas distintas.

La dependencia entre artefactos es explícita, no implícita: `design` depende de `problem`, `estimate` de ambos,
`proposal` de los tres. Un artefacto no puede aprobarse mientras una dependencia no esté aprobada
(`DEPENDENCY_NOT_APPROVED`), y si la dependencia cambia después, el hash lo delata aunque quien la editó se
olvidara de avisar. `funky-forge stale <fase>` revoca la aprobación y marca `stale` a los dependientes que
**estaban aprobados**, dejando intacto el que nunca se aprobó y reportándolo `unchanged`.

Las comprobaciones cruzadas son donde el producto se gana el sueldo: el precio de la propuesta debe coincidir con
el de la estimación (`PRICE_MISMATCH`), cada celda de la tabla aritmética debe coincidir con su recálculo dentro de
`0.01` (`ARITHMETIC_MISMATCH`), una tarifa de mercado debe traer referencias fechadas (`MARKET_REFS_MISSING`), y
un componente del alcance no puede quedar sin cubrir ni sin rechazo explícito (`UNDEFINED_COMPONENT`,
`MISSING_MAPPING`). La tabla generada por `calc` y la verificada por `check` salen de la misma implementación
aritmética: no hay dos copias de la fórmula que se puedan separar con el tiempo.

## Seis corridas que prueban la promesa (y nombran sus huecos)

La validación está publicada en `docs/validation/index.md`: dos proyectos planeados a mano (A y B), la primera
corrida por el CLI (C) y las corridas D, E, E re-run, F y G. Cada página se escribió desde la transcripción, no
desde la memoria; cada hueco se declara con la literal `not measured` o `not recorded`.

| Corrida | Qué cubrió | Rondas (problem/design/estimate/proposal) | Hallazgos | Resultado | Precio |
|---|---|---|---|---|---|
| C | Proyecto pequeño por el CLI por primera vez | 16 / 9 / 5 / 4 = **34** | 4 / 8 / 7 / 3 = 22 | Cuatro fases aprobadas; tarifa de referencia 500 MXN/h | — |
| D | Panadería, revisiones de sesiones que nunca vieron al autor | 1 / 2 / 2 / 2 = 7 | 3 / 12 / 14 / 12 = 41 | Cuatro fases aprobadas | MXN 19,211 @ 300/h |
| E (primera) | El distribuidor de C; el lugar donde el método se detiene sin tarifa | 1 / 2 / — / — = 3 | 4 / 12 = 16 | Detenido en `estimate` por `RATE_MISSING` | — |
| E re-run | El distribuidor bajo la regla de tarifa de 0.4.0 | 1 / 2 / 2 / 3 = 8 | 50 (49 corregidos, 1 aceptado) | Cuatro fases aprobadas | MXN 170,430 @ 375/h `user-provided` |
| F | La empresa grande (3 plantas, 130 personas, 90M MXN/año) | 2 / 6 / — / — = 8 | 62 (54 corregidos, 8 sin resolver) | Detenido en `design` tras **6 rondas `BLOCK`**; el cliente retiró el alcance | — |
| G | El despacho de abogados (4 personas); experto de dominio desde fuera de tech | 1 / 2 / 3 / 1 = **7** | 42, todos corregidos | Cuatro fases aprobadas por Ricardo Mendiola; precio esperado | **MXN 237,744** @ 450/h `user-provided` |

Lo que miden esas cifras:

- **El bucle se movió con el proyecto.** Corrida C, antes del tope: 34 revisiones. Con revisores externos frescos y
  el tope: D 7, E re-run 8, G 7. En G, `problem` y `proposal` pararon en una ronda cada una; `design` paró en el
  tope de dos con el `high` restante ya corregido (el cliente declinó una tercera); `estimate` usó una tercera
  ronda autorizada porque sus dos `high` eran preguntas al cliente. La corrida F, en el extremo grande, no
  convergió: devolvió 8 hallazgos cada ronda durante seis rondas, cada una con un `blocker` o `high` nuevo, y
  paró solo cuando el cliente retiró el alcance.
- **La persona fuera de tech usa el agente, no la terminal.** En G, Ricardo Mendiola —abogado— aportó los hechos y
  respondió en lenguaje natural durante seis turnos; el practicante de IA corrió el CLI y los verificadores, se
  aprobaron las cuatro fases y se llegó a un precio esperado de MXN 237,744 bajo un techo duro de 250,000 MXN
  netos. La interfaz para esa audiencia es la conversación; ese es el punto de la capa de abstracción.
- **Las revisiones ciegas y el escrutinio existen.** El resultado S5 de F lo puntuó un juez ciego con nombre
  (`jd-judge-b`): **NO** (sin precio). El de G lo puntuó `jd-judge-b`: **SÍ**. La corrida G además pasó una
  auditoría S14 de otro juez (`jd-judge-a`) que contó los `not_verified` contra los artefactos y encontró dos
  defectos de procedencia (una promesa de respuestas "en 2 días hábiles" y un supuesto de TCO de 600 MXN/mes sin
  fuente), documentados con la misma honestidad que los aciertos.
- **Los huecos están escritos, no escondidos.** Los tokens y el dinero de las corridas son `not measured` en las
  seis; el reloj por fase es `not recorded`; el modelo es `not recorded`; los transcripts de D y E se perdieron y
  nunca se commitearon; no hay precio para un proyecto grande completado; solo hay una muestra pequeña bajo el
  tope; falta validación con una persona no técnica real independiente y un segundo harness (B7). Todo está en
  `docs/validation/index.md` y en `docs/releases/0.4.0-pending.md`, con el siguiente paso y la prueba de cierre
  para cada hueco.

## El CLI, comando por comando

Seis comandos. Cada uno tiene una garantía que se puede comprobar leyendo el código o su contrato.

| Comando | Qué hace | Qué garantiza |
|---|---|---|
| `install` | Copia el pack del skill en `.agents/skills/funky-forge/` o `.claude/skills/funky-forge/`; opcionalmente deja un bloque marcado en `AGENTS.md` o `CLAUDE.md` con `--with-pointer` | Escribe solo dentro del destino; pregunta una sola vez y solo con terminal; con ambos marcadores presentes sale `2` con `TARGET_AMBIGUOUS` y los comandos exactos para reintentar; `--check` y `--json` lo hacen inspeccionable; detecta versión distinta, cambios locales o ausencia de versión y nunca sobrescribe en silencio |
| `init` | Crea los seis artefactos y `gates/` desde plantillas, con `language` y `proposal_language` | Nada fuera de `.funky-forge/`; se niega a pisar un directorio existente sin `--force` (`DIR_EXISTS`); nunca borra informes de compuerta |
| `check <fase>` | Valida esquema, cadena de dependencias, hash de aprobación, marcadores pendientes, secciones requeridas, informe de compuerta, reglas cruzadas y aritmética | Es de solo lectura (no existe `--fix`) y devuelve siempre el `bodyHash`; `--json` imprime un objeto estable; `--strict` convierte cada aviso en error y vive solo aquí |
| `approve <fase>` | Corre la misma evaluación que `check` y escribe la aprobación | Se niega con exit `1` en todo error salvo los dos estados que existe para limpiar (`APPROVED_CONTENT_CHANGED` y `STALE_ARTIFACT`); escribe `status`, `approved_by`, `approved_at` y `approved_hash`, y re-lee el archivo para verificar el hash antes de reportar éxito |
| `stale <fase>` | Revoca una aprobación y propaga el estado a los dependientes aprobados | No toca cuerpos ni informes de compuerta; `--dry-run` muestra qué tocaría; un dependiente nunca aprobado conserva sus bytes y se reporta `unchanged` |
| `calc` | Recalcula horas PERT y precio desde el YAML de `blocks` y `pricing`; `--write` reescribe solo entre `<!-- calc:start -->` y `<!-- calc:end -->` | Escritura idempotente y acotada a la región; sobre una estimación aprobada se niega con exit `2` (`APPROVED_ESTIMATE_WRITE_REFUSED`) si el hash normalizado se movería, sin cambiar un byte; `--force` escribe y avisa el costo (`APPROVED_CONTENT_CHANGED`); la comparación es por hash, no por bytes |

Los códigos de salida son un contrato de tres valores: **`0` pasó, `1` falló, `2` es una decisión que solo una
persona puede tomar.** El tercero no es un adorno: sin él, cualquier script que llame al CLI tiene que elegir entre
tratar una ambigüedad como éxito o como fallo, y las dos opciones mienten. Hay **51 códigos de error con nombre
propio** catalogados en `docs/cli.md` —`BLOCK_VERDICT`, `RISK_NOT_ACCEPTED`, `GATE_REPORT_MALFORMED`,
`APPROVED_ESTIMATE_WRITE_REFUSED`, `RATE_MISSING`, `CALC_MARKERS_MISSING`, `TEMPLATE_COMMENT`, `TARGET_AMBIGUOUS`,
etc.— y un mensaje con nombre se busca, se cita en un issue y se puede testear; "algo falló" no.

La ayuda se genera desde la misma tabla que despacha los comandos, con un test que falla si un comando o una flag
se declara sin documentación. La regla de instalación también es contrato: el pack declara su propia versión y
`install` la compara antes de escribir, con seis estados posibles (ausente, idéntico, más viejo, editado, sin
versión, más nuevo); una copia **más nueva** que el binario se rechaza sin preguntar (`NEWER_PACK`), porque un
validador no acepta un protocolo más nuevo que él mismo.

## Cómo está construido

`funky-forge` son dos mitades que nunca se duplican: el **método** que sigue un agente y el **CLI** que se niega a
que las reglas del método se rompan por accidente. Todo lo que un proyecto sabe vive en cuatro archivos Markdown y
cuatro informes de compuerta en disco; no hay base de datos, ni servicio, ni estado oculto.

| Capa | Vive en | Cambia cuando | Quién la lee |
|---|---|---|---|
| Pack del método | `skill/` | Cambia el proceso | El agente, en el proyecto donde se instaló |
| CLI | `bin/`, `src/` | Una regla se vuelve comprobable | El agente, a través del shell |
| Artefactos del proyecto | `.funky-forge/*.md` | Se planifica | La persona, el agente, el revisor y el CLI |
| Informes de compuerta | `.funky-forge/gates/*.md` | Ocurrió una revisión | El CLI y quien audita la decisión |

**Stack: JavaScript ESM, JSDoc, `node --test` con `node:assert/strict`, sin build y sin `dist/`.** No es una
obligación: a diferencia de `funky-secure`, este paquete no audita una cadena de suministro, así que una
dependencia de desarrollo le costaría un argumento que nunca hizo. La decisión original —TypeScript con
vitest— está registrada como rechazada en `odd/tasks/initial-implementation.md`: un `dist` viejo es indetectable
desde el lado del usuario, porque lo que corre ya no sería lo que revisó una persona, y los directorios temporales
reales no necesitan mocks. JSDoc mantiene el chequeo de tipos alcanzable (`tsc --noEmit`), así que lo diferido es
el build, no la verificación.

**Cero dependencias, también de desarrollo.** El código importa cinco built-ins de Node —`crypto`, `fs`, `path`,
`readline`, `url`— y nada más; no hay paquete vendorizado que comprometer. `engines.node` pide 22 o superior. El
CLI no abre sockets: sin telemetría, sin chequeos de actualización, sin llamadas al registro, y `check` es de solo
lectura. La única red del flujo es la del agente que conversa con su proveedor de modelo; con un modelo local nada
sale de la máquina.

**Cinco escritores, todos acotados.** `init` solo escribe dentro de `.funky-forge/`; `install` solo dentro del
directorio destino y pregunta antes de reemplazar; `calc --write` solo entre sus marcadores; `approve` escribe las
cuatro claves de aprobación sobre un artefacto que la evaluación aprobó; `stale` escribe el estado y las claves de
aprobación y nunca un cuerpo. `check` no escribe. La pregunta al usuario existe solo en `install` y solo con
terminal: sin TTY, el CLI sale `2` con un `reason:`, para que un agente nunca se cuelgue esperando una respuesta que
no puede dar.

**El contrato del paquete se comprueba dos veces.** `files` declara seis entradas (`bin`, `src`, `skill`,
`public`, `README.md`, `LICENSE`), `scripts/pack-guard.js` mide cuántos archivos se empaquetaron de verdad (42 en
0.4.0) y falla tanto si se cuela algo fuera del contrato como si una entrada no empaqueta nada. Corre en
`prepublishOnly`, así que el error aparece antes de publicar y no después.

**Práctica de cadena de suministro para el repo.** `minimumReleaseAge` de siete días en
`pnpm-workspace.yaml`; actions fijadas por SHA completo con su tag en un comentario al lado; etiquetas de runner
exactas, nunca `-latest`; procedimiento escrito para refrescar una action.

## La disciplina de pruebas: 376 tests que se pueden defender

**376 tests en 26 archivos, 6,791 líneas de test, 376 pasan, 0 fallan, 0 omitidos, ~1,1 s en local
(2026-12-16).** El tamaño importa menos que la regla que los admite: `docs/testing.md` exige que un test pase
cinco pruebas antes de existir — que fije la interfaz que posee la promesa, que pueda fallar por su propia razón,
que afirme todos los efectos observables (código de salida, bytes impresos, estado del árbol), que sea
determinista, y que se llame por el contrato que protege.

El determinismo no se declara, se mide: no hay un `Date.now`, `new Date(` ni `Math.random` en `src/` ni en
`tests/`, con una sola excepción deliberada —`approve` usa un reloj inyectable y los tests le pasan un instante
fijo—. Las pruebas de CI no comprueban que el workflow exista, comprueban su forma: etiquetas de runner, matriz,
actions fijadas por SHA, que publicar solo sea alcanzable desde un tag, que los formularios YAML de issues se
puedan parsear con el lector propio del repo. Los tests de docs verifican enlaces y alcanzabilidad; los de
`open-pr` y `wait-for-ci` prueban la lógica de decisión con dobles que registran cada argumento que la aserción
observa.

La parte que suelo mostrar cuando alguien pregunta si los tests son de verdad: el documento de política tiene una
sección llamada **"Deuda, no precedente"** que nombra, con archivo y línea, cada aserción débil que se aceptó
—comprobaciones de forma `typeof` en contratos donde la forma es el contrato, o deudas ya cerradas como el doble de
`open-pr` que ignoraba `floor`— y explica por qué cada una es admisible o cómo se cerró. También enumera lo que el
repo se **niega** a hacer: perseguir un porcentaje de cobertura (premia al archivo equivocado), poner topes de
longitud por archivo (la longitud no es una promesa), un meta-test que policíe nombres de tests (falla en un
rename, pasa en una mentira), o un "nunca hardcodees el mensaje" que ignoraría que los bytes impresos son el
producto.

## Tres sistemas operativos, un solo conjunto de aserciones

| Trabajo | Runner | Node | Qué corre |
|---|---|---|---|
| `test` (matriz) | `ubuntu-24.04`, `windows-2025` | 22 y 24 | la suite (`node --test`) |
| `test-macos` | `macos-26` (arm64) | 24 | la suite y `npm run pack:check` |
| `pr-policy` | `ubuntu-24.04` | 24 | los tres hechos del pull request: issue enlazado, exactamente una etiqueta `type:*`, rama `type/descripción` |

Cuatro combinaciones de matriz, una pata macOS y un job de política. La pata de macOS merece una nota, y la nota
es la parte interesante. Lo que agrega está escrito sin adorno: un tercer sistema operativo corriendo las mismas
aserciones y la única comprobación del conjunto empaquetado en darwin antes de un PR. Lo que **no** agrega también:

> No test in `tests/` creates a case-colliding path or compares a `realpath` to a `tmpdir`, so this leg does
> not cover either failure mode, and it must not be described as if it did.

Ese párrafo decide si confío en un repositorio. Un verde en macOS que no cubre lo que macOS rompe no es cobertura,
es una etiqueta; y la diferencia entre las dos vale más documentada que disimulada. El mismo criterio está en el
`pr-policy`: el cuarto hecho que hace revisable un pull request —la etiqueta `status:approved` del issue— es
juicio del maintainer y no se finge automatizado.

## El método se aplica a sí mismo: ODD, jueces y revisiones

El repositorio de `funky-forge` no solo predica compuertas: las ejecuta sobre su propio trabajo. Esa es la parte
que más me interesa defender, porque no se puede copiar de un tutorial.

- **Issues primero y trabajo bajo ODD.** Cada trabajo vive en `odd/tasks/<feature>.md` con `## Specs` numeradas
  (S1–S16 en el bundle de 0.4.0), `## Tasks` y un `## Log` que solo se anexa. El plan de 0.4.0 tiene 16 tareas y
  cuatro checkpoints de juicio (`J1`–`J4`). Los issues se abren con qué y por qué y esperan `status:approved`
  antes de fusionar; el repo lleva 58 issues cerrados y 5 abiertos (los nuevos de políticas y CI, #134–#136).
- **Jueces ciegos antes de codificar y antes de abrir PRs.** `J1` juzgó el plan antes de la primera línea de
  código en tres rondas `PAIR` (27 + 18 + 21 = **66 hallazgos** en total, todos adjudicados en el log). Cada PR
  con afirmaciones pasó `J2` (`open-change`), el release note pasó `J4` en dos rondas (6 + 3 hallazgos), y el
  cierre pasó `J3` con una auditoría independiente que devolvió 4 hallazgos —celdas de evidencia vacías, la ruta
  de `J2` mal declarada, el cuerpo del Release nombrando PRs posteriores al tag— todos corregidos en `L9` y en el
  PR #133. Los jueces no ven mi defensa ni se ven entre sí; su producto son hallazgos, no una nota.
- **RDD activo todo el ciclo.** Cada candidato pasó por evaluación de riesgo antes del push y por revisión nativa
  cuando correspondió; el switch nunca se desactivó. El registro de la decisión queda con la evidencia.
- **Subagentes para el trabajo pesado y para las corridas.** Las corridas de validación F y G las ejecutaron
  subagentes `funky-lakra` en directorios aislados, con briefs congelados antes de correr y revisados por un juez
  ciego de fugas (3 hallazgos corregidos, ronda 2 limpia). El revisor de cada fase es otra sesión que nunca vio la
  conversación del autor.
- **Los scripts de entrega existen por incidentes concretos.** `scripts/open-pr.js` nació de cinco viajes perdidos
  en un día por la misma clase de error: un PR sin etiqueta, un `gh run rerun --failed` que reproducía la carga
  congelada, un bucle de espera atado a la rama y una rama con una suite que no parseaba. El script conserva el
  orden que el incidente enseñó y decide sobre el **conjunto** de corridas del commit, no sobre una: cualquier
  rojo gana, algo todavía corriendo es desconocido, y por eso existe la regla que más horas me ha ahorrado:
  **`2` nunca es un fallo.** `wait-for-ci.js` decide sobre la **matriz** y no sobre el resumen de la corrida; una
  corrida cuyo resumen dice éxito pero carga un job fallido es un fallo aquí.

## Publicar sin abrir un agujero

Una release aquí es **un candidato preparado que una persona aprueba**, nunca una publicación que hace un
pipeline. La cadena completa, ejecutada para `0.4.0`:

1. Compuerta en verde: `node --test` (376/376) y el conjunto empaquetado (42 archivos).
2. Se empuja el tag `vX.Y.Z`. `scripts/release-guard.js` sale con `2` si el tag no nombra la versión de
   `package.json`. Un tag no se mueve jamás.
3. El workflow `release.yml` prepara el candidato sobre OIDC con `npm stage publish`. Sin credencial de registro
   en ningún sitio: ni `NPM_TOKEN`, ni secreto, ni `.npmrc`. El identificador del stage queda en el resumen del
   paso (`scripts/stage-report.js`, que lee el JSON real de npm en lugar de un heredoc) y no se publica nada.
4. Quien mantiene revisa el candidato con sesión viva, descarga el tarball y compara su `sha1` con el `shasum`
   del registro: eso distingue entre revisar *un* tarball y revisar *el* tarball que el registro servirá.
5. Solo la persona dueña aprueba con 2FA, y solo cuando el estado dice `staged`.
6. Se verifica lo que recibe un tercero: `npm view funky-forge@<versión>`, `dist.integrity`,
   `dist.attestations` y `npx funky-forge@<versión> --version`.
7. La GitHub Release se crea **después** de la aprobación, nunca antes; la inmutabilidad estaba activada antes de
   crearla.

Dos detalles que hacen que esto no sea teatro. El primero: la procedencia sobrevive a la aprobación por etapas —
la atestación es SLSA v1 y su `resolvedDependencies` nombra el tag y el `gitCommit`, el único vínculo verificable
entre el commit y los bytes que alguien instala. El segundo: el trusted publisher está configurado **solo** para
`npm stage publish`, de modo que `npm publish` y `npm dist-tag` quedan cerrados en el registro incluso si el
workflow cambiara. El camino directo no está cerrado por disciplina: está cerrado por configuración.

**Lo que esta release enseñó y quedó escrito:** el tag `v0.4.0` se empujó antes de la aprobación explícita de la
release; cuando quise revisar la evidencia primero, el release se detuvo y la aprobación con 2FA vino después de
la revisión. De ahí salieron `docs/releases/0.4.0-evidence.md` (la evaluación del prompt inicial, expectativa por
expectativa), `docs/releases/0.4.0-pending.md` (lo que queda por cumplir) y el issue #136: la skill de release
debe declarar explícitamente que no se ejecuta sin aprobación humana, empezando por el tag, y hay que revisar el
flujo que ya está implementado en `funky-secure` (`AGENTS.md` y su skill de release). El tag no se movió y el
Release sigue inmutable; la corrección es de regla, no de borrado.

## Historial de versiones

| Versión | Fecha | Qué agregó |
|---|---|---|
| `0.1.0` | 2026-11-07 | Primera publicación: reclamo del nombre con `0.0.0-stage`, bootstrap documentado, trusted publisher solo-stage, tag, stage por OIDC, aprobación 2FA, Release inmutable. 38 archivos; la atestación SLSA v1 nombra `refs/tags/v0.1.0` y su `gitCommit` |
| `0.2.0` | 2026-11-11 | El pack declara su propia versión y `install` compara antes de escribir (seis estados). La lección de visibilidad: la `0.1.0` estuvo publicada pero sin documento de índice; la `0.2.0` creó el índice y apareció en la búsqueda. 39 archivos |
| `0.3.0` | 2026-12-13 | `approve` y `stale` (escriben y propagan la aprobación), informe de compuerta con `artifact_hash` y tres hechos distintos (`GATE_REPORT_UNBOUND`, `GATE_REPORT_MALFORMED`, `GATE_REPORT_STALE`), rechazo de filas de tabla envueltas (`TABLE_ROW_WRAPPED`), plantilla de diseño con las secciones que el gate exige, y la primera corrida de validación por el CLI (`project-c.md`) |
| `0.3.1` | preparada, nunca publicada | `calc --write` sobre una estimación aprobada se niega con exit `2` (`APPROVED_ESTIMATE_WRITE_REFUSED`) en vez de dejar una aprobación que miente; la comparación es por hash normalizado; `--force` escribe y declara el costo; `--json` reporta la negativa. Llega a npm por primera vez en `0.4.0` |
| `0.4.0` | 2026-12-16 | Formato de informe v2 con marcadores y bindings por cuerpo (`schema`, `method_version`, `artifact_hash`, `body_hash` en `accepted_risks`, `fixed in sha256:…`, `escalation_reason`), regla de tarifa, tope de rondas y regla de parada, corridas F y G publicadas, índice de medición S10 y documentación de evidencia y pendientes. 42 archivos; 78 commits, 24 PRs, 54 archivos (+3,399 / −227) desde `0.3.0` |

## Cifras

| Dato | Valor |
|---|---|
| Versión | `0.4.0` (`latest`), tags `v0.1.0`, `v0.2.0`, `v0.3.0`, `v0.4.0` |
| Fecha de publicación | 2026-12-16 (`0.4.0`); primera `0.1.0`: 2026-11-07 |
| Tests | 376 en 26 archivos, 0 fallos, 0 omitidos, ~1,1 s en local |
| Líneas | `src/` + `bin/` 3,185 · `scripts/` 1,727 · `tests/` 6,791 · `skill/` 1,437 · `docs/` 2,678 |
| Dependencias | 0 de runtime, 0 de desarrollo |
| Built-ins de Node | 5 (`crypto`, `fs`, `path`, `readline`, `url`) |
| Comandos | 6, con códigos de salida `0` / `1` / `2` |
| Errores con nombre | 51 catalogados en `docs/cli.md` |
| Contrato del paquete | 6 entradas de `files`, 42 archivos empaquetados en 0.4.0 |
| Commits / PRs fusionados | 310 / 72 (el bundle 0.4.0: 78 commits, 24 PRs, 54 archivos, +3,399 / −227 desde `0.3.0`) |
| Issues | 58 cerrados, 5 abiertos |
| Combinaciones de CI | Ubuntu y Windows en Node 22 y 24, macOS 26 arm64 en Node 24, más `pr-policy` |
| Atestaciones npm | 2 (npm publish v0.1 y SLSA provenance v1); Release `v0.4.0` inmutable |
| Descargas npm | 288 en los últimos 30 días (2026-11-15 a 2026-12-14, API de npm) |
| Documentos | 21 páginas Markdown en `docs/`; 18 archivos Markdown en `skill/` |

## Qué demuestra esto

Esto es lo que un revisor puede verificar sin creerme, con el repositorio abierto al lado:

1. **Diseño contratos, no funcionalidades.** Seis comandos con códigos de salida `0`/`1`/`2`, 51 errores con
   nombre, un `--json` estable, y una ayuda generada desde la misma tabla que despacha los comandos. Aprobar es
   escribir el hash de lo que la persona leyó; editar y aprobar dejan de ser compatibles.
2. **Convierto política escrita en comprobaciones ejecutables.** Los tres hechos que hacen revisable un pull
   request están implementados en un script que corre en CI; el contrato del paquete, la regla del tag y la forma
   del workflow tienen tests que fallan si alguien los rompe.
3. **Pienso en modos de fallo antes que en el camino feliz.** `open-pr.js` y `wait-for-ci.js` llevan encima un
   análisis post-incidente de lo que ya salió mal y cuánto costó; `docs/testing.md` nombra la deuda de aserciones
   débiles por archivo y línea; `docs/validation/index.md` publica los huecos en tokens, tiempo y transcripts
   perdidos en vez de esconderlos.
4. **Rigor de cadena de suministro.** Cero dependencias, cinco built-ins, actions fijadas por SHA con
   procedimiento escrito, `minimumReleaseAge` de siete días, publicación por etapas sobre OIDC, publisher limitado
   a `stage publish`, atestaciones SLSA v1, Release inmutable y aprobación humana con 2FA como última barrera no
   automatizable.
5. **Aprendo de mis propios datos y de opiniones ajenas.** Los jueces ciegos (`J1` 66 hallazgos en tres rondas,
   `J4` dos rondas, `J3` auditoría de cierre con 4 hallazgos corregidos) y los subagentes cambiaron el plan antes
   de codificar y encontraron errores que yo no veía. Las opiniones y herramientas de la comunidad —jueces,
   subagentes, ODD, RDD, npm trusted publishing, SLSA, GitHub Actions— son parte del método, no adorno.
6. **Documento los límites con la misma precisión que las capacidades.** La pata de macOS dice qué no cubre; la
   política de pruebas se niega a dar un porcentaje de cobertura y explica por qué; `docs/releases/0.4.0-pending.md`
   dice que los tokens no se midieron, que F no tuvo precio y que falta un usuario no técnico real independiente.
7. **Construí una herramienta que me habría servido cuando empecé.** El problema no es de negocio: es el mío y el
   de mucha gente que empieza sin saber cómo organizar ni cobrar. La herramienta convierte esa experiencia en un
   método que una persona junior puede defender ante un cliente, y que una persona fuera de tech puede usar
   conversando con un agente en lenguaje natural.
8. **Opero la entrega completa.** Publicación en npm verificada con integridad y atestaciones, CI en tres sistemas
   operativos, releases inmutables, issues y PRs con evidencia, auditoría de cierre posterior a la publicación y
   el registro de qué queda pendiente para la siguiente iteración.

## Lo que esto no demuestra

Un documento que solo vende se lee como publicidad, así que este cierra con lo que el repositorio no prueba:

- **Un solo autor humano.** Los 72 pull requests fusionados los abrió y los fusionó la misma persona. El proceso
  está probado; la colaboración humana externa no: los jueces ciegos y los subagentes son agentes de IA, no
  revisores humanos de la comunidad.
- **La validación es simulada y conducida por el autor**, no un historial de clientes reales a escala. Las seis
  corridas están publicadas como evidencia reproducible, con transcripts para E re-run, F y G; los transcripts de D
  y E se perdieron y no se rehacen. El usuario no técnico real independiente y el segundo harness (B7) siguen sin
  probar.
- **El costo del flujo no está medido en tokens ni dinero de ejecución:** `not measured` en las seis corridas; el
  reloj por fase es `not recorded`; el modelo, `not recorded`. La prueba de que el costo sigue la complejidad del
  proyecto queda pendiente (P1–P2 de `docs/releases/0.4.0-pending.md`).
- **No hay precio de un proyecto grande completado.** F, la única corrida grande, hizo seis rondas `BLOCK` en
  diseño y terminó cuando el cliente retiró el alcance; la convergencia del extremo grande es trabajo abierto
  (P3).
- **La pata de macOS no cubre todo macOS.** No crea rutas con colisión de mayúsculas ni compara `realpath` contra
  `tmpdir`, y el repo lo dice en el workflow.
- **No hay porcentaje de cobertura, a propósito.** La suite mide contratos; un número de líneas cubiertas no diría
  nada sobre si la compuerta es correcta.
- **Las políticas de contribución están pendientes.** La búsqueda de duplicados, el cuidado de datos sensibles en
  issues y la declaración de asistencia por IA están abiertos en el issue #134; el doble run de CI que presiona la
  cola de macOS está en #135; la regla de aprobación explícita de la skill de release está en #136 (parte de B15).

## Lo que queda abierto

Los huecos están en `docs/releases/0.4.0-pending.md` con su «done when», no solo como deseo:

- **P1.** Medir tokens y tiempo por fase y ronda en las próximas corridas, sin estimar los valores ausentes.
- **P2.** Segundo proyecto pequeño bajo el tope de dos rondas sin ronda extra humana, y preferentemente uno mediano.
- **P3.** Hacer converger un proyecto grande, o registrar un resultado "no estimable como está" revisado y
  justificado.
- **P4.** Validar con una persona no técnica real e independiente a través del agente, en lenguaje natural y sin
  comandos, con página y juicio de resultado.
- **P5.** Probar la audiencia principal —desarrolladores junior con la regla de tarifa— y el segundo harness (B7).
- **P6.** Cerrar la completitud de registros y los pendientes de documentación: transcripciones perdidas como
  historia, mensajes de error y vocabulario (B3, B4, B10), y las políticas de contribución y release (B15, issues
  #134–#136).

## Cómo contarlo según el puesto

- **Perfil de ingeniería de producto / full-stack senior:** empieza por *Lo que este proyecto prueba en 30
  segundos* y la tabla de corridas; después muestra `docs/releases/0.4.0-evidence.md` y la auditoría `J3` como
  prueba de que sé convertir una promesa en evidencia verificable.
- **Perfil de calidad / DevEx / plataforma:** enfatiza la cadena de publicación (OIDC, 2FA, SLSA, release
  inmutable, `pack-guard`, `release-guard`, `open-pr`, `wait-for-ci`), los 376 tests con política de admisión y la
  CI en tres sistemas operativos.
- **Perfil de IA aplicada / automatización:** destaca el método como skill portable para cualquier arnés, los
  jueces ciegos y subagentes como segunda opinión, la capa de abstracción por lenguaje natural para personas fuera
  de tech, y los benchmarks con huecos declarados en lugar de métricas inventadas.

## Verificar enlaces

- Paquete npm: <https://www.npmjs.com/package/funky-forge>
- Repositorio: <https://github.com/MaxGB23/funky-forge>
- Release `v0.4.0`: <https://github.com/MaxGB23/funky-forge/releases/tag/v0.4.0>
- Nota de la versión: <https://github.com/MaxGB23/funky-forge/blob/v0.4.0/docs/releases/0.4.0.md>
- Evidencia contra el prompt inicial:
  <https://github.com/MaxGB23/funky-forge/blob/main/docs/releases/0.4.0-evidence.md>
- Lo que queda por cumplir: <https://github.com/MaxGB23/funky-forge/blob/main/docs/releases/0.4.0-pending.md>
- Validación: <https://github.com/MaxGB23/funky-forge/blob/main/docs/validation/index.md>
- Issues abiertos: <https://github.com/MaxGB23/funky-forge/issues>
