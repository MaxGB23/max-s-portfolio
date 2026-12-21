# funky-secure: un auditor de supply chain que se niega a mentir

> Estado de portfolio: **`funky-secure@0.16.1`**, publicado el 2026-12-16 y `latest` en npm; la
> release de cierre de la ola del backlog sale del mismo tren que `0.16.0` (2026-12-07). Licencia
> MIT, Node.js 22+, **cero dependencias de runtime y cero de desarrollo**, sin red, sin caché y sin
> daemon. Trece reglas estáticas, un veredicto defendible y un plan ejecutable en vez de una lista
> de problemas.
>
> Medido contra el repositorio: **más de 1.170 commits**, **46 RFCs** (`0001`–`0046`), **63 registros
> ODD**, **49 páginas Markdown**, **60 archivos de test** y **más de 1.230 casos** en la última
> corrida completa (1.223 pasan, 9 omitidos, 0 fallan). CI en Ubuntu, Windows y macOS 26 arm64
> (Node 22/24). Documento de portfolio; la otra mitad de la historia, la publicación y su cadena de
> confianza, vive en [`portfolio-npm-launch-secure.md`](portfolio-npm-launch-secure.md).

`funky-secure` es un auditor de supply chain para repositorios Node. Responde una sola pregunta:
**¿este repositorio, y la máquina que lo construye, están configurados como decidimos — y si no,
qué hago exactamente ahora?** En npm: [`funky-secure`](https://www.npmjs.com/package/funky-secure) ·
En GitHub: [`MaxGB23/funky-secure`](https://github.com/MaxGB23/funky-secure).

## Lo que este proyecto prueba en 30 segundos

- **Un producto real, no un ejercicio.** `funky-secure` está en npm, con releases inmutables,
  stage-only por OIDC, aprobación humana con 2FA, procedencia SLSA medida y un tarball que se revisa
  y se hashea antes de aprobar. La release `0.16.1` cierra la ola completa del backlog.
- **La seguridad se demuestra con lo que es imposible hacer.** El auditor no instala, no consulta
  la red, no resuelve versiones, no escribe durante un scan y no imprime un valor secreto. El
  pipeline que lo publica no tiene tokens de larga vida: solo puede **encolar** un candidato; un
  humano con segundo factor lo aprueba.
- **Trece reglas, cada una atada a un ataque concreto.** Del lockfile extranjero y la cuarentena de
  releases al `pull_request_target`, los permisos del `GITHUB_TOKEN` y la escalada por artefactos
  de `workflow_run`. No son preferencias de estilo: cada una responde a una ruta real de ataque.
- **Pruebas que sostienen la promesa, no que la decoran.** 60 archivos de test, seis fixtures
  golden byte a byte, gates de drift y docs-contract, pruebas de solo lectura por hash del árbol,
  scripts que ejecutan de verdad los comandos de remediación y un `pack-smoke` que instala el
  tarball publicado en un consumidor vacío.
- **Evidencia de uso real, con números y correcciones públicas.** 10 repositorios reales clonados
  y escaneados sin tocar un byte; 6.411 archivos en 0,38 s y 79 MB de RSS; 206 rangos flotantes en
  `shadcn-ui/ui` con 0 desincronizaciones sobre 245 especificadores; 121 archivos de workflow
  medidos para `workflow-run-artifact`, con tres workflows reales en rojo. Tres rondas de campo a
  ciegas (11 sesiones) y una ronda adversaria que encontró 7 defectos antes de convertirse en RFC.
- **Un proceso que trata los errores como evidencia.** Los fallos de publicación de `0.10.2`,
  `0.11.0` y `0.16.0` están escritos con su causa y su test; la página de validación corrige sus
  propios totales cuando estaban mal; lo que no se verificó aparece como `not verified`, no como
  marketing.

**Para contar en una entrevista:** «construí un auditor de supply chain open source que responde
con evidencia y un plan ejecutable; lo publiqué en npm con un pipeline que no puede publicar sin un
humano, lo medí contra repositorios reales y convertí cada fallo —incluido uno que reescribía el
lockfile del usuario— en un test que lo impide; 1.170 commits y 46 RFCs después, la herramienta
audita su propia cadena de suministro con el mismo estándar que exige a los demás».

## El problema: tres maneras de entrar y una defensa que se oxida

La cadena de suministro de software ya no se rompe solo en el código que escribimos. Se rompe en
la configuración que decide **qué código corre, con qué permisos y desde dónde**:

1. **La ruta de instalación.** El gusano Shai-Hulud comprometió cuentas npm y se insertó en los
   paquetes que mantenían; CISA reportó **más de 500 paquetes afectados** en septiembre de 2025.
   `npm audit` mira demasiado tarde: cuando audita, el script de lifecycle ya se ejecutó.
2. **La ruta del pipeline.** En mayo de 2026 la campaña Megalodon empujó workflows maliciosos de
   GitHub Actions a **más de 5.500 repositorios en menos de seis horas**, cosechando secretos y
   tokens OIDC. Un workflow es configuración; y la configuración es exactamente lo que un auditor
   puede revisar antes de que corra.
3. **La credencial robada.** En septiembre de 2025 una página de phishing cosechó el login de un
   mantenedor de npm y publicó **18 paquetes**, entre ellos `chalk`, `debug` y `ansi-styles`. Los
   releases parecían normales: la cuenta correcta, el bump correcto. Lo único que convierte esa
   ventana en tiempo útil es un piso de edad de release — la regla `quarantine`.

En la era de la IA el problema se multiplica: el volumen de dependencias, workflows y cambios
generados por agentes crece más rápido que la revisión humana, y una defensa que nadie verifica
deja de funcionar en silencio. Por eso el producto no promete «más seguridad»: exige que cada
defensa sea **verificable, explícita y barata de comprobar en el próximo cambio**.

## Qué hace: trece reglas, un veredicto, un plan

Cada regla es una función pura sobre hechos recolectados; ninguna lee los hallazgos de otra, ninguna
hace I/O y ninguna convierte una ausencia de dato en un `PASS`. Un dato faltante degrada a `skip`,
nunca a `pass`.

| Regla | Ataque o riesgo que previene | Evidencia en repositorios reales |
|---|---|---|
| `package-manager-pin` | El gestor lo decide la máquina, no el repositorio; dos máquinas resuelven dos árboles | `shadcn-ui/ui` declara `pnpm@10.33.4`; `vercel/…` falla `pin-missing` |
| `lockfile-committed` | El lockfile ausente, no trackeado o ignorado deja dos resoluciones: la que leíste y la que CI instala | `vercel/…` y `t3` pasan; `berry` falla por usar yarn |
| `foreign-lockfile` | Dos lockfiles junto a `pnpm-lock.yaml` son dos respuestas a la misma pregunta; el primero que corre decide | `primevue` con `package-lock.json`; `berry` con `yarn.lock` |
| `quarantine` | Una release maliciosa se instala antes de que nadie la mire; el gate de pnpm existe pero no es estricto por defecto | `shadcn-ui/ui` declara 2.880 min; el bloque administrado escribe 1.440/4.320 |
| `exact-versions` | `^1.3.0` es permiso permanente para elegir cualquier release futura sin leer el diff; también detecta desincronización lockfile/manifiesto | 206 rangos flotantes en `shadcn-ui/ui`; 0 desincronizaciones sobre 245 especificadores |
| `env-not-tracked` | Un `.env` commiteado publica credenciales en clones, forks e historia; borrarlo después no lo despublica | `.env.local.example` se exceptúa como plantilla; un `.env` trackeado no |
| `sensitive-ignored` | Un `.gitignore` es una afirmación, no un hecho: una negación o un `!` posterior lo revierte; `git add .` es el ataque ordinario | Verdaderos positivos en `primevue` y `shadcn-ui/ui`; `.npmrc` sin token exento |
| `actions-pinned-sha` | Un tag es un puntero movible; el código que corre con el token del job es el que esté detrás del tag en ese instante | 56 acciones sin pin en `berry`, 64 en `shadcn-ui/ui`, 24 en `t3` |
| `no-bot-auto-merge` | Mergear una actualización automática sin leer es la puerta para que una release comprometida llegue a la rama principal | `shadcn-ui/ui` emite un `bot-config-present` informativo; `berry` pasa |
| `ci-no-safety-overrides` | `--no-frozen-lockfile` o `--ignore-scripts=false` en CI quitan las dos defensas por defecto en el único lugar donde nadie mira | `ts-safeql/safeql` con `--no-frozen-lockfile` detectado en su workflow |
| `pull-request-target` | Ese trigger corre con secretos y token del repositorio base; checkoutear la cabeza del fork ejecuta código no revisado | Un pwn request real en `cloud-bulldozer/benchmark-operator` |
| `workflow-permissions` | Sin `permissions:` cada job hereda el default del repositorio; un paso comprometido obtiene scopes que nadie le concedió | 32 hallazgos en `berry`, 4 en `shadcn-ui/ui` |
| `workflow-run-artifact` | Un workflow privilegiado (`workflow_run`) descarga un artefacto que un fork puede escribir; ninguna de las dos partes está mal sola | 121 workflows en `pnpm/pnpm`, `nodejs/node`, `vercel/next.js` y `vitejs/vite`; 3 fallan |

Cada regla se puede leer, explicar y remediar sin abrir el código: `funky-secure explain <regla>`
imprime la fricción, la severidad en `baseline` y `strict`, la pregunta, la detección, la evidencia,
la remediación, los límites y la página del repo.

## El producto: se niega a ser instalador, red o escritura silenciosa

La promesa no es solo qué encuentra, sino **qué se niega a hacer**:

- **No es un instalador.** Ningún comando ejecuta `pnpm install`, `pnpm import`, un lifecycle script
  ni un build. El paso que descarga paquetes se imprime como instrucción humana.
- **No es un cliente de red.** No resuelve versiones, no consulta el registro y no envía nada.
- **No tiene estado.** No hay caché, base de datos, `.funky/` ni daemon.
- **No escribe salvo que se lo pidan.** `init --apply`, `pin --apply` y `migrate --apply` son las
  únicas escrituras al repositorio; cada una muestra primero un plan, nunca sobrescribe un conflicto
  y se niega con exit `3` sin escribir nada. La única escritura externa es `skill --install`.
- **Un scan nunca escribe.** La prueba es de efecto: hash del árbol antes y después, `git status`
  vacío, y el caso real que originó el test — una versión temprana reescribía `pnpm-lock.yaml` al
  consultar la versión del gestor; hoy el probe corre en `os.tmpdir()` y el árbol queda byte a byte
  igual.
- **Un `skip` no es un `pass`.** Si falta un hecho, el veredicto lo dice; el flag `--require-verified`
  convierte un skip en fallo cuando el consumidor decide que la ausencia de prueba no le alcanza.
- **Un contrato para personas, CI y agentes.** JSON versionado y determinista, cuatro códigos de
  salida (`0` sin hallazgos, `1` violación, `2` pregunta que la herramienta no pudo responder, `3`
  rechazo sin escritura), salida humana que es presentación y no contrato, y una skill que enseña a
  un agente a usar el mismo contrato. También hay un **camino de aprendizaje** (`docs/learn/`), con
  páginas para quien nunca abrió una terminal, que explican incluso **cuándo usar esta herramienta
  no aporta nada**.

Los siete comandos son `start`, `scan`, `init`, `pin`, `migrate`, `explain` y `skill`. `start` es
la puerta de entrada; no impone una receta: lee el estado y muestra solo los pasos aplicables. El
flujo completo es: **explorar → planear → aplicar con permiso → verificar**, no «ejecutar y rezar».

## Nuestra filosofía: por qué lo construimos y qué rechazamos

Este proyecto nació de un problema propio: si una máquina o una IA pueden cambiar una dependencia,
un workflow o una credencial sin que nadie lea el diff, entonces la seguridad no es un badge que se
compra; es una práctica que hay que volver comprobable. `funky-secure` es la forma que tomó esa
idea: una herramienta para gente que está empezando, para quien ya lo hace a diario y para quien
delega en un agente, con el mismo conjunto de reglas para todos.

La filosofía que atraviesa el producto se puede resumir en seis decisiones que se pueden defender
en una entrevista:

1. **Construimos para personas, desde problemas reales y con la comunidad en el centro.** El
   producto entiende a un principiante que no sabe qué es un lockfile, a un practitioner que
   necesita el contrato JSON y a un agente que ejecuta en nombre de una persona. Las ideas no salen
   solo de una lista propia: salen de issues y reportes de uso que se convierten en RFCs — la regla
   `workflow-run-artifact` nació de un issue que mostró que las otras cinco reglas de CI no veían
   la escalada por artefactos; el error «veredicto verde con lockfile extranjero» convirtió un
   warning en error y quedó en el registro.
2. **La seguridad se demuestra con lo que es imposible hacer, no con lo que se promete.** Un
   pipeline que solo puede encolar y un humano con 2FA que aprueba valen más que un badge de
   procedencia; un scan que no puede escribir vale más que una advertencia en el README. La
   herramienta aplica su propio estándar: cero dependencias, sin red, sin tokens de larga vida,
   tags inmutables y un guard que compara el tag con la versión y el contenido empaquetado.
3. **La evidencia se gana el derecho a la afirmación.** Cada hallazgo nombra el archivo y, cuando
   existe, la línea; cada remediación es un comando o una edición; cada afirmación de validación
   tiene una fecha, un número o una ruta. Un hallazgo falso es peor que ninguno y un archivo escrito
   es peor que un plan rechazado. Cuando no se probó algo, se escribe `not verified`; cuando un
   total publicado estaba mal, se corrige con nombre y fecha en la página de validación.
4. **La ausencia no es una respuesta, y la máquina no decide por la persona.** Si falta el dato, el
   resultado es `skip`, no `pass`; si una acción requiere una decisión o la red, el CLI imprime la
   instrucción y se detiene. La persona concede el consentimiento, aprueba el artefacto y decide el
   tag; el CLI solo hace cumplir las reglas que el humano ya aceptó.
5. **El registro se congela y el presente se edita; un defecto es un issue con reproducción
   medida.** Los RFC cerrados se corrigen con errata fechada, los logs de tareas solo se anexan y
   cada bug encontrado se convierte en un fixture o un test. Publicamos los fallos de `0.10.2`,
   `0.11.0` y `0.16.0` porque esconderlos sería hacer con nuestra cadena de suministro lo mismo que
   criticamos en la de otros.
6. **La IA es una herramienta dirigida por el humano, no una autoridad que se obedece.** El mismo
   contrato sirve para agentes y para personas; el contenido descargado se trata como dato, nunca
   como instrucción; y en la máquina del dueño hay una práctica comprobable para revisar lo que un
   resultado sugiere ejecutar. La automatización gana cuando es determinista y auditable; la
   decisión final sigue siendo humana.

Esta misma filosofía es la de nuestro trabajo: **resolver problemas propios con herramientas y
opiniones de la comunidad, documentar el porqué, medir lo que decimos y dejar que la evidencia
decida la discusión**. En un mundo donde la IA multiplica el código y los ataques de supply chain,
ese es el diferenciador que importa.

## Ingeniería: hacer verificable la promesa

La arquitectura está separada en cuatro capas con una sola dirección: **targets → collectors →
reglas puras → reporte/render**. El catálogo de reglas es la única fuente de verdad; el contrato
JSON se ordena de forma fija (scope → target → rule → path → line), usa NFC y no incluye timestamp
por defecto; la salida humana tiene reglas de columnas, símbolos y color (solo en TTY) y redacta
los segmentos de cuenta como `<user>`. El gate de `home-path` barrió 19 apariciones en 7 archivos y
hoy se aplica al árbol, al cuerpo del PR, al título y a los mensajes de commit.

El sistema de pruebas es una parte del producto, no un trámite:

- **Seis fixtures golden** byte a byte sobre repositorios fixture, con un generador determinista
  sin reloj, sin red y sin rutas absolutas; un gate de **drift** regenera y compara, y otro de
  **docs-contract** (22 casos) obliga a que la prosa, los flags, los comandos, los códigos de salida,
  la versión y el conteo de reglas coincidan con el código.
- **Pruebas de efecto, no de forma.** `scan` se contrasta con hash del árbol antes y después;
  `probe-remediation.js` ejecuta los comandos impresos y verifica el lockfile o el manifiesto que
  quedan; `probe-permissions.js` mide un 403 real y la negativa de integración; `pack-smoke.js` instala
  el tarball en un consumidor vacío y corre el CLI.
- **El bucle de campo a ciegas.** Tres rondas, 11 sesiones: la primera, 0 de 4 llegaron al último
  paso (appeared #110–#113); la segunda, 4 de 4 llegaron a `PASS` y 3 de 4 quedaron limpias; la
  tercera, 3 de 3 terminaron limpias. Cada hallazgo se convirtió en fixture o test. La ronda
  adversaria —19 directorios hechos a mano, 80 comandos— encontró 7 defectos y se convirtió en el
  RFC 0027; antes/después: 35 de 71 puntos de corte de fixtures y 777 de 806 cortes de lockfiles
  reales se aceptaban como válidos, después ninguno.
- **La read-only garantía se probó con mutaciones.** El primer test de solo lectura descubrió que
  una versión anterior reescribía el lockfile del usuario al consultar el gestor; hoy el caso está
  fijado. Se mataron 5 de 5 y 8 de 8 mutantes de una sola letra; dos sobrevivieron sostenidos por un
  solo test y se registró como deuda, no como trofeo.
- **Medición real.** Diez clones de repositorios reales escaneados con hash antes/después; 6.411
  archivos en 0,38 s y 79 MB de RSS; 206 rangos flotantes en `shadcn-ui/ui` con 0 discrepancias
  sobre 245 especificadores en 7 importers; 121 archivos de workflow y 3 workflows reales fallando
  para `workflow-run-artifact`. Las cifras se publican con el commit y la fecha; las que no se
  midieron se marcan como no medidas.

A esto se suma el proceso de ingeniería: **issue → RFC/ODD → spec → implementación → verificación
→ release**, con documentos append-only, decisiones D-1…D-18 e I-1…I-132, y una regla explícita:
un cambio de comportamiento empieza en `docs/spec/`, no en el código. 46 RFCs y 63 registros ODD no
son burocracia: son la memoria de por qué cada invariante existe.

## La cadena de suministro propia: el auditor también se audita

La parte que más me interesa mostrar de este proyecto es que **la publicación es parte del producto**:

- El trusted publisher de npm concede solo `npm stage publish`. El workflow de release es el único
  que tiene `id-token: write`; no hay `NPM_TOKEN`, ni `.npmrc`, ni secretos de Actions. Un tag
  stagea candidato; **un humano con 2FA** revisa y aprueba. Sin humano no hay publicación.
- El gate `prepublishOnly` ejecuta en orden: suite completa, self-scan (`--fail-on warn`),
  `release-guard.js` (tag = versión, `files` correcto, todas las páginas de reglas presentes),
  `pack-guard.js` (conjunto empaquetado y techos de peso medidos contra el artefacto real:
  410.304 B empaquetados / 1.032.303 B desempaquetados para `0.16.0`; techos 460.000 / 1.140.000)
  y `pack-smoke.js` (instala el tarball y lo ejecuta).
- El workflow fija `npm@11.21.3` exacto y un `drift` nocturno corre con `npm@latest`/`pnpm@latest`
  para detectar cambios de forma de la salida antes de una release. Esa costumbre nació de un
  incidente real: npm 12 cambió la forma de `npm pack --json` y rompió el `pack-smoke`; el tag de
  `0.16.0` se movió antes de publicar, se descargó el artefacto, se comparó su `sha1` con el
  `shasum` del registro y se compararon los 83 archivos contra `npm pack` antes de la aprobación.
- La procedencia SLSA v1 sobrevive al stage y está medida; pero el documento dice sin adornos:
  **«la procedencia prueba quién construyó qué desde qué commit, nunca que el código sea seguro»**.
  Y un auditor de supply chain que exagera sus propias garantías comete el error que denuncia.
- La release `0.16.0` dejó además una lección de operación: `ignore-scripts=true` puede hacer que
  `npm stage publish` salga `0` sin ejecutar `prepublishOnly`; por eso `stage-report.js` y
  `pack-smoke.js` rechazan un reporte o un dry-run que no traiga evidencia del gate, y
  `wait-for-ci.js` lee todos los runs del commit, no el resumen — un `drift` verde ya no tapa un
  `ci` rojo, y un job cancelado con `steps=0` no es un pase.

El detalle completo de esta historia —los cuatro fallos de `0.10.2`, los cinco huecos chicos de
`0.11.0`, el incidente de npm 12 en `0.16.0` y la release de cierre `0.16.1`— está en
[`portfolio-npm-launch-secure.md`](portfolio-npm-launch-secure.md).

## Lo que cerró la ola `0.16.1`

La release `0.16.1` (2026-12-16) no fue solo un bump: cerró la ola completa del backlog con la
filosofía de que **el release lleva todo**:

- **Remediación sin filtrar la cuenta.** El comando impreso ya no nombra la raíz absoluta: usa la
  distancia relativa desde el directorio del lector, se pega en `cmd` y `bash`, y restaura el
  directorio del lector aun si el comando falla. Una ruta de retorno fuera de la allowlist se
  rechaza en cerrado —se imprime el comando original— en vez de interpolar algo inseguro.
- **Una identidad más clara en la documentación.** Se renombró la página de identidad del auditor
  y se actualizaron enlaces, mapa de docs y `AGENTS.md`; el nombre viejo quedó fuera del tarball.
- **Cada regla tiene su expediente de cuatro lados.** Un `rule-sides` por regla con sus cuatro
  fixtures —falla, pasa, omite por falta de dato y queda fuera por política— y pruebas de paridad,
  más el conjunto nombrado de reglas aún no cubiertas. Lo que no está probado tiene nombre.
- **Matriz de shells medida.** `cmd`, `bash` y `pwsh` sobre raíces de unidad, UNC y relativas, con
  el resultado registrado en la validación; el límite que queda se dice, no se adivina.
- **Práctica de prompt injection en la máquina del dueño.** El contenido descargado es dato, nunca
  instrucción; queda nombrado el mecanismo del cliente/harness y la lista de lo que el dueño revisa
  cuando un resultado sugiere ejecutar un comando. La seguridad no depende solo de `funky-secure`.
- **Cancelaciones de macOS con causa medida.** Se nombran las ocurrencias `steps=0`, el tramo de
  cola y el campo del runner; la disposición se actualizó o se registró con la causa, en vez de
  tratar una cancelación como un pase.
- **Cierre de citas y release.** Barrido de citas vivas en `docs/` y `odd/tasks/`, `home-path` en
  cero, docs-contract en verde, cuatro strings de versión de acuerdo, `pack-guard.js` en verde y
  notas que nombran los archivos empaquetados que cambiaron. La release se publicó solo después del
  visto bueno del dueño: la aprobación humana con 2FA es la última barrera y no se automatiza.

## Evidencia que sostiene cada afirmación

| Afirmación | Dónde vive la prueba |
|---|---|
| La promesa del producto y su contrato | `README.md:21-24`, `docs/concept.md:3-6`, `docs/spec/scope.md:41-65` |
| Las trece reglas y su catálogo | `src/rules/index.js`, `docs/spec/rules.md`, `docs/rules/*.md`, `docs/learn/04-why-the-rules-exist.md` |
| Cero dependencias, cero red, cero escritura no pedida | `package.json`, `CONTRIBUTING.md:19-35`, `tests/read-only.test.js` |
| Pruebas, goldens y gates de contrato | `tests/`, `scripts/gen-golden.js`, `tests/drift.test.js`, `tests/docs-contract.test.js` |
| Validación con repositorios reales y mediciones | `docs/validation.md` (10 clones, 6.411 archivos, 206 rangos, 121 workflows) |
| Campo a ciegas, ronda adversaria y mutaciones | `docs/field-loop.md`, `docs/validation.md:132-276` |
| Pipeline de publicación y su modelo de confianza | `docs/delivery.md`, `.github/workflows/release.yml`, `scripts/release-guard.js`, `scripts/stage-report.js` |
| La release `0.16.0` medida | `odd/tasks/release-0.16.0-batch.md` (run `47771025133`, 83 archivos, integridad y procedencia) |
| Historia y decisiones | `rfcs/README.md` (46 RFCs), `docs/decisions.md` (D-1…D-18, I-1…I-132), `odd/tasks/` |

## Para contar en una entrevista

La historia corta: **«me encontré con que las defensas de supply chain viven en configuración que
nadie verifica; construí una herramienta que las convierte en un veredicto con evidencia y un plan
ejecutable, se lo apliqué a mi propia publicación —stage-only, 2FA humano, sin tokens de larga
vida, procedencia medida— y la medí contra repositorios reales y rondas de campo a ciegas. Cada
fallo que encontré está en un test o en un RFC; cada límite que no pude probar está escrito. Eso es
lo que quiero hacer: producto para gente real, con la seguridad y la evidencia como restricciones de
diseño, no como adornos.»**

**Qué demuestra de mí:**

- **Criterio de seguridad aplicado a un producto real.** Modelo de amenazas concreto, reglas
  atadas a ataques, y una cadena de publicación que se niega a ser el eslabón débil.
- **Diseño de sistemas y contrato.** Arquitectura de capas, reglas puras, JSON determinista,
  códigos de salida, planes que nunca sobrescriben y un CLI que sirve a humanos, CI y agentes.
- **Verificación como disciplina.** Tests de efecto, goldens, drift, docs-contract, mutaciones,
  pruebas de solo lectura, probes que ejecutan la remediación y un `pack-smoke` del artefacto real.
- **Aprendizaje de la comunidad y del uso real.** Issues que se vuelven RFCs, rondas de campo a
  ciegas, ronda adversaria, y una página de validación que publica números, fechas y huecos.
- **Release engineering con estándar de supply chain.** OIDC, stage-only, 2FA humana, tags
  inmutables, npm fijado, `pack-guard`, `release-guard`, reporte de stage que se niega a correr sin
  gate y una lección convertida en script tras cada incidente.
- **Criterio en la era de la IA.** Un contrato determinista para agentes, contenido no confiable
  tratado como dato, revisión humana donde la decisión importa y una práctica explícita de higiene
  frente a prompt injection.

## Enlaces

- npm: [`funky-secure`](https://www.npmjs.com/package/funky-secure) · versión de portfolio `0.16.1`
  (release de cierre, 2026-12-16).
- Código: [`MaxGB23/funky-secure`](https://github.com/MaxGB23/funky-secure).
- Historia de publicación: [`portfolio-npm-launch-secure.md`](portfolio-npm-launch-secure.md).
