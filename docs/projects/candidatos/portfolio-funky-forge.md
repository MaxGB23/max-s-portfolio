# funky-forge: un precio que se puede defender

> Estado: **`funky-forge@0.2.0`**, con `v0.1.0` y `v0.2.0` publicadas y etiquetadas.
> Medido contra el repo el 2026-11-25: **290 tests en 24 archivos, cero fallos, cero omitidos, 930 ms**;
> `npm run pack:check` en verde (39 archivos empaquetados contra 6 entradas del contrato).
> Documento de portfolio. Versionado en git como data inicial del proyecto.

## Qué es

`funky-forge` planifica y cotiza proyectos de software en cuatro fases con compuerta: problema, diseño,
estimación, propuesta. Son dos piezas que viajan juntas: un método portable en forma de skill para
cualquier arnés de agente, y un CLI chico y determinista que se niega a que el método se rompa por
accidente.

La tesis está en la primera línea del README: **el punto es un precio que se puede defender.** Cada
número de una propuesta se rastrea hacia un artefacto escrito, una revisión independiente y una
decisión humana; nunca hacia una hoja de cálculo que nadie recuerda haber construido.

Lo que no es, dicho en el propio repo: no escribe el código del proyecto y no reemplaza a la persona
que decide si el proyecto vale la pena. Planifica y pone precio.

## El problema que ataca

Cotizar software a mano falla siempre en los mismos cuatro sitios:

- El alcance se negocia en una conversación y cada lado lo recuerda distinto.
- La estimación vive en una hoja de cálculo sin procedencia: horas PERT por tarifa, sin saber de dónde
  sale cada hora ni cuándo dejó de ser cierta.
- La propuesta repite el precio. Cuando la estimación cambia, la propuesta no, y el documento que llega
  al cliente es el que menos sabe.
- Nadie firma. Si el precio se mueve, no hay registro de quién lo autorizó ni de cuándo.

La respuesta del producto es un trato incómodo pero honesto: **un artefacto que cambió después de ser
aprobado no está aprobado.** La aprobación es el SHA-256 del cuerpo normalizado del artefacto, no un
"dale" en un chat. Editar un artefacto aprobado lo devuelve a `APPROVED_CONTENT_CHANGED`, y todo lo que
dependía de él queda `STALE_ARTIFACT` hasta que alguien vuelva a pasar por la compuerta.

## Cuatro fases, una compuerta cada una

| Fase | Artefacto | Profundidad de revisión |
|---|---|---|
| `problem` | `brief.md` | ligera |
| `design` | `design.md` | profunda |
| `estimate` | `estimate.md` | profunda |
| `proposal` | `proposal.md` | ligera |

Cada fase se recorre igual: se escribe el artefacto, `check` valida esquema y dependencias, se elige la
profundidad, se delega un revisor **ciego y de solo lectura**, se guarda el informe en
`gates/<n>-<fase>.md`, se vuelve a correr `check`, se presenta a la persona, y solo entonces se copia el
`bodyHash` que devuelve `check` en `approved_hash`.

Tres frases del método sostienen el resto:

> Reviewers are independent, blind, and read-only. They never edit files.

> The human approves every phase and accepts every risk. The price is a human decision.

> No phase advances without `check` passing and a gate report on disk.

Y la regla que resume el diseño entero: **una fase avanza solo cuando las tres cosas coinciden** — `check`
pasa, el informe de compuerta no dice `BLOCK`, y la persona lo aprueba. Ninguna de las tres puede
sustituir a otra.

## Los artefactos son archivos con nombre fijo

Un proyecto tiene seis documentos y cuatro informes de compuerta. Los nombres no son configurables, y
esa rigidez es deliberada: hace que el estado sea inspeccionable con `ls` y que dos proyectos no puedan
estar "medio" estructurados de formas distintas.

La dependencia entre artefactos es explícita, no implícita: `design` depende de `problem`, `estimate` de
ambos, `proposal` de los tres. Un artefacto no puede aprobarse mientras una dependencia no esté aprobada
(`DEPENDENCY_NOT_APPROVED`), y si la dependencia cambia después, el hash lo delata aunque quien la editó
se olvidara de avisar.

Las comprobaciones cruzadas son donde el producto se gana el sueldo: el precio de la propuesta debe
coincidir con el de la estimación (`PRICE_MISMATCH`), cada celda de la tabla aritmética debe coincidir con
su recálculo dentro de `0.01` (`ARITHMETIC_MISMATCH`), toda tarifa de mercado debe traer referencias
fechadas (`MARKET_REFS_MISSING`), y un componente del alcance no puede quedar sin cubrir ni sin rechazo
explícito (`UNDEFINED_COMPONENT`, `MISSING_MAPPING`).

Dos reglas de alcance quedan deliberadamente **sin** automatizar. Está escrito y con fecha: la
automatización se detiene donde empieza el juicio, y decirlo es parte del diseño.

## Cinco invariantes que un revisor puede auditar

1. **`check` solo lee.** No existe `--fix`. El motivo está en `docs/architecture.md`: un validador que
   muta estado puede revocar aprobaciones en silencio.
2. **Cero dependencias**, también de desarrollo. El código importa cuatro built-ins de Node — `crypto`,
   `fs`, `path`, `url` — y nada más, así que no hay paquete vendorizado que comprometer. `engines.node`
   pide 22 o superior.
3. **Sin paso de build.** ESM y JSDoc, sin `dist/`. La razón es de auditoría: un build viejo es
   indetectable desde el lado del usuario, porque lo que corre ya no sería lo que revisó una persona.
4. **Una sola implementación aritmética** compartida por `calc` y por `check`. `check` recalcula en
   memoria, así que la tabla escrita y la tabla verificada no pueden discrepar por construcción; no hay
   dos copias de la misma fórmula que se separen con el tiempo.
5. **Una sola pregunta, y solo con terminal.** Sin TTY, el CLI no adivina: sale con `2` y un `reason:`.
   Un agente que lo invoca nunca se cuelga esperando una respuesta que no puede dar.

## El CLI, comando por comando

Cuatro comandos. Cada uno tiene una garantía que se puede comprobar leyendo el código.

| Comando | Qué hace | Qué garantiza |
|---|---|---|
| `install` | Copia el pack del skill en `.agents/skills/funky-forge/` o `.claude/skills/funky-forge/`; opcionalmente deja un bloque marcado en `AGENTS.md` o `CLAUDE.md` | Escribe solo dentro del destino; pregunta una vez y solo con terminal; con ambos destinos presentes sale `2` con `TARGET_AMBIGUOUS` y los comandos exactos para reintentar |
| `init` | Crea los seis artefactos y `gates/` desde plantillas | Nada fuera de `.funky-forge/`; se niega a pisar un directorio existente sin `--force`; nunca borra informes de compuerta |
| `check <fase>` | Valida esquema, cadena de dependencias, hash de aprobación, marcadores pendientes, secciones requeridas, informe de compuerta, reglas cruzadas y aritmética | Es de solo lectura y devuelve siempre el `bodyHash`, que es lo único que puede convertir un "ok" en una aprobación |
| `calc` | Recalcula horas PERT y precio desde el YAML de `blocks` y `pricing`; `--write` reescribe solo entre `<!-- calc:start -->` y `<!-- calc:end -->` | Escritura idempotente y acotada a la región; sobre una estimación aprobada imprime `APPROVED_CONTENT_CHANGED` y la aprobación cae por la regla del hash, no por opinión |

Los códigos de salida son un contrato de tres valores: **`0` pasó, `1` falló, `2` es una decisión que
solo una persona puede tomar.** El tercero no es un adorno: sin él, cualquier script que llame al CLI
tiene que elegir entre tratar una ambigüedad como éxito y tratarla como fallo, y las dos opciones mienten.

Encima de eso hay **más de cuarenta errores con nombre propio** — `BLOCK_VERDICT`, `RISK_NOT_ACCEPTED`,
`GATE_REPORT_MALFORMED`, `CALC_MARKERS_MISSING`, `TEMPLATE_COMMENT` — y `--strict` convierte cada aviso en
error. Un mensaje con nombre se busca, se cita en un issue y se puede testear; "algo falló" no.

## El método se aplica a sí mismo

El repositorio de `funky-forge` no solo predica compuertas: las ejecuta sobre su propio trabajo. Es la
parte del proyecto que más me interesa defender, porque es la que no se puede copiar de un tutorial.

**Los pull requests se abren con un script, no a mano.** `scripts/open-pr.js` existe por un incidente
concreto, escrito en el encabezado: cinco viajes perdidos en un día por la misma clase de error — un PR
abierto sin etiqueta (la corrida `opened` lee `PR_LABELS` vacío), un `gh run rerun --failed` que reproduce
la carga congelada del evento y falla igual, un bucle de espera atado a la rama que responde con la
corrida de un commit anterior, y una rama empujada con una suite que no parsea.

El script conserva el orden que el incidente enseñó: la suite, el conjunto empaquetado, la política, un
PR etiquetado y listo, y **después** la corrida de *este* commit. Nunca abre un borrador: un borrador
dispara una corrida y la marca de listo dispara otra del mismo commit, y GitHub no guarda qué acción
disparó cada una.

Y decide sobre el **conjunto** de corridas de ese commit, no sobre una: cada corrida por encima del piso
es candidata, el conjunto se sondea hasta que deja de crecer, cualquier rojo gana, y un conjunto con algo
todavía corriendo es desconocido. De ahí los tres desenlaces de siempre — pasó, falló, y nadie puede
decirlo aún — con la regla que más veces me ha ahorrado una hora: **`2` nunca es un fallo.**

El otro script, `wait-for-ci.js`, decide sobre la **matriz** y no sobre el resumen de la corrida. La
frase que lo justifica: un campo viejo es una corrida que nadie puede decidir todavía, nunca un check en
rojo. Una corrida cuyo resumen dice éxito pero carga un job fallido es un fallo aquí, porque la compuerta
es la matriz.

De ese mismo historial salió una lección de diseño que no habría escrito sin el fallo: **un presupuesto,
y que solo decrezca.** Antes había cuatro tiempos de espera independientes — seiscientos segundos para
leer el piso, seiscientos para crear, seiscientos para esperar y seiscientos por cada consulta de corrida
— así que diez minutos declarados podían ser cuarenta. El post-mortem lo dice con el número exacto: diez
minutos y cincuenta segundos gastados, devolviendo `2` con una razón que era verdadera e inútil.

## Doscientos noventa tests que se pueden defender

**290 tests en 24 archivos, 4.903 líneas, 930 milisegundos, cero omitidos.** El tamaño importa menos que
la regla que los admite: `docs/testing.md` exige que un test pase cinco pruebas antes de existir — que fije
la interfaz que posee la promesa, que pueda fallar por su propia razón, que afirme todos los efectos
observables, que sea determinista, y que se llame por el contrato que protege.

El determinismo no se declara, se mide: no hay un solo `Date.now`, `new Date(` ni `Math.random` en `src/`
ni en `tests/`. Las pruebas de CI no comprueban que el workflow exista, comprueban su forma: las etiquetas
de runner, la matriz, los actions fijados por SHA, y que publicar solo sea alcanzable desde un tag.

La parte que suelo mostrar cuando alguien pregunta si los tests son de verdad: el documento de política
tiene una sección llamada **"Deuda, no precedente"** que nombra, con archivo y línea, cada aserción débil
que se aceptó — ocho comprobaciones de forma `typeof` — y explica por qué cada una es admisible en su
contrato y por qué ninguna puede ser el único testigo de un comportamiento. También enumera lo que el
repo se **niega** a hacer: perseguir un porcentaje de cobertura, poner topes de longitud por archivo, o
testear que los nombres de los tests sean bonitos.

## Tres sistemas operativos, un solo conjunto de aserciones

| Trabajo | Runner | Node | Qué corre |
|---|---|---|---|
| `tests` | `ubuntu-24.04`, `windows-2025` | 22 y 24 | la suite |
| `test-macos` | `macos-26` | 24 | la suite y el conjunto empaquetado |
| `pr-policy` | `ubuntu-24.04` | 24 | los tres hechos del pull request |

Cinco combinaciones de test y un job de política. Las etiquetas de runner son exactas, nunca `-latest`, y
cada action está fijada por SHA completo con su tag en un comentario al lado, porque un tag se puede mover
y un SHA no.

La pata de macOS merece una nota, y la nota es la parte interesante. Lo que agrega está escrito sin
adorno: un tercer sistema operativo corriendo las mismas aserciones. Lo que **no** agrega también:

> No test in `tests/` creates a case-colliding path or compares a `realpath` to a `tmpdir`, so this leg
> does not cover either failure mode, and it must not be described as if it did.

Ese párrafo es el tipo de cosa que decide si confío en un repositorio. Un verde en macOS que no cubre lo
que macOS rompe no es cobertura, es una etiqueta; y la diferencia entre las dos vale más documentada que
disimulada.

## Publicar sin abrir un agujero

Una release aquí es **un candidato preparado que una persona aprueba**, nunca una publicación que hace un
pipeline. La cadena completa:

1. Compuerta en verde: la suite y el conjunto empaquetado.
2. Se empuja el tag `vX.Y.Z`. `scripts/release-guard.js` sale con `2` si el tag no nombra la versión de
   `package.json`. Un tag no se mueve jamás.
3. El workflow *prepara* el candidato sobre OIDC. Sin credencial de registro en ningún sitio: ni
   `NPM_TOKEN`, ni secreto, ni `.npmrc`. El identificador del stage queda en el resumen del paso y no se
   publica nada.
4. Quien mantiene revisa el candidato con sesión viva y compara el `sha1` del tarball con `shasum`.
5. Solo la persona dueña aprueba, con 2FA, y solo cuando el estado dice `staged`.
6. Se verifica `dist.integrity`, `dist.attestations` y que `npx funky-forge@<versión> --version` responda.
7. La GitHub Release se crea **después** de la aprobación, nunca antes.

Dos detalles que hacen que esto no sea teatro. El primero: la procedencia sobrevive a la aprobación por
etapas — medido en otro paquete de la misma familia, donde la atestación SLSA v1 nombra
`refs/tags/v0.10.2` y su `gitCommit`, y es el único vínculo entre el commit y los bytes que alguien
instala. El segundo: el trusted publisher está configurado **solo** para `npm stage publish`, de modo que
`npm publish` y `npm dist-tag` quedan cerrados en el registro incluso si el workflow cambiara. El camino
directo no está cerrado por disciplina: está cerrado por configuración.

Y el contrato del paquete se comprueba dos veces, no una: `files` declara seis entradas, `pack-guard.js`
mide cuántos archivos se empaquetaron de verdad (39), y falla tanto si se cuela algo fuera del contrato
como si una entrada no empaqueta nada. Corre en `prepublishOnly`, así que el error aparece antes de
publicar y no después.

## El registro

Los RFC se congelan cuando se deciden. Un RFC de 1.508 líneas fijó el diseño inicial del pack, y
otro más corto fijó una regla que hoy es de las más útiles del producto: **el pack declara su propia
versión y `install` la compara antes de escribir nada.** Los seis estados — ausente, idéntico, más viejo,
editado, sin versión, más nuevo — tienen una acción cada uno, y la comparación ignora prelanzamientos y
compara segmento a segmento.

Esa corrección se hizo por una razón concreta: si la versión se leyera del `package.json` en ejecución,
cada copia instalada quedaría etiquetada con la versión de quien la instaló, no con la suya.

Cuando un RFC se equivoca no se reescribe: se corrige con un `## Errata` con fecha. Lo mismo con las
ocho fichas de trabajo del método ODD: **el log solo se anexa.** Las decisiones guardan también las
opciones que se rechazaron y por qué — el stack TypeScript con vitest está escrito ahí como rechazado,
con su motivo — porque un registro que solo conserva lo elegido no sirve para revisar una decisión.

## Cifras

| Dato | Valor |
|---|---|
| Versión | `0.2.0`, tags `v0.1.0` y `v0.2.0` |
| Tests | 290 en 24 archivos, 0 fallos, 0 omitidos, 930 ms |
| Líneas | `src/` 2.415 · `scripts/` 1.656 · `tests/` 4.903 · `skill/` 1.346 |
| Dependencias | 0 de runtime, 0 de desarrollo |
| Comandos | 4, con códigos de salida `0` / `1` / `2` |
| Errores con nombre | más de 40 |
| Contrato del paquete | 6 entradas, 39 archivos empaquetados |
| Commits / pull requests fusionados | 155 / 30 |
| Combinaciones de CI | Ubuntu y Windows en Node 22 y 24, macOS 26 en Node 24 |

## Qué demuestra esto

Esto es lo que un revisor puede verificar sin creerme, con el repositorio abierto al lado:

1. **Diseño contratos, no funcionalidades.** Tres códigos de salida, más de cuarenta errores con nombre, y
   una ayuda que se genera desde la misma tabla que despacha los comandos, de modo que el texto no puede
   desviarse del parser. Hay un test cuyo nombre es justamente esa promesa.
2. **Convierto política escrita en comprobaciones ejecutables.** Los tres hechos que hacen revisable un
   pull request (referencia al issue, exactamente una etiqueta `type:*`, rama `type/descripción`) están
   implementados como un script que se ejecuta en CI; el contrato del paquete y la regla del tag, igual.
3. **Pienso en modos de fallo antes que en el camino feliz.** Los dos scripts de entrega llevan encima un
   análisis post-incidente de lo que ya salió mal y cuánto costó. La conclusión no fue "tener más
   cuidado", fue mover la decisión a un lugar donde no se pueda tomar mal.
4. **Rigor de cadena de suministro.** Cero dependencias, actions fijados por SHA con procedimiento escrito
   para refrescarlos, antigüedad mínima de una semana para lo que entra al tooling, publicación por etapas
   sobre OIDC, publisher limitado a `stage publish`, y release solo después de una aprobación con 2FA.
5. **Disciplina de test con la deuda declarada.** Cinco criterios de admisión, determinismo medido, y una
   sección que nombra por archivo y línea cada aserción débil en lugar de esconderla en un promedio.
6. **Documento los límites con la misma precisión que las capacidades.** La pata de macOS dice qué no
   cubre. La política de tests se niega a dar un porcentaje de cobertura y explica por qué. Hay reglas de
   alcance que se dejaron sin automatizar a propósito.
7. **Diseño autoridad humano-en-el-bucle.** El CLI nunca decide un precio, un riesgo ni una release. El
   validador se niega a arreglar lo que valida. La aprobación es el hash de lo que la persona leyó, así que
   aprobar y editar dejan de ser compatibles.
8. **Trato el registro como un artefacto de ingeniería.** RFC congelados con errata fechada, logs que solo
   se anexan, alternativas rechazadas conservadas con su motivo y post-mortems con el número exacto de lo
   que costó el error.

## Lo que esto no demuestra

Un documento que solo vende se lee como publicidad, así que este cierra con lo que el repositorio no
prueba:

- **Un solo autor.** Los treinta pull requests fusionados los abrió y los fusionó la misma persona. El
  proceso está probado, la colaboración no: no hay revisores externos en el historial.
- **La pata de macOS no cubre todo macOS.** No crea rutas con colisión de mayúsculas ni compara `realpath`
  contra `tmpdir`, que son dos modos de fallo reales en ese sistema, y el repo lo dice en el workflow.
- **No hay porcentaje de cobertura, a propósito.** La suite mide contratos; un número de líneas cubiertas
  no diría nada sobre si la compuerta es correcta.
- **El método está validado con corridas propias**, no con un histórico de clientes a escala. Las corridas
  están en `docs/validation/` como evidencia reproducible, que es más de lo que suele haber, y menos de lo
  que sería un historial de precios defendidos en el mercado.

## Lo que queda abierto

Tres cosas, por decisión y no por olvido:

- Una prueba que cree una ruta con colisión de mayúsculas, para que la cobertura de macOS iguale lo que la
  pata de macOS afirma.
- Dos reglas de alcance siguen siendo juicio humano. Automatizarlas cambiaría la naturaleza del producto:
  pasaría de negarse a mentir a fingir que sabe.
- El CLI instala en dos destinos, `.agents/` y `.claude/`. Un arnés nuevo entra como una entrada más y
  no como un rediseño, que es la prueba de que el método es portable de verdad y no una integración
  disfrazada.
