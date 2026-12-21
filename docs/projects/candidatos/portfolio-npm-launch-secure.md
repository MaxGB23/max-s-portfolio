# Lanzar un paquete npm sin repartir credenciales

> Estado de portfolio: **`funky-secure@0.16.1`**, publicado el 2026-12-16 y `latest` en npm. Antes:
> primera publicación el 2026-10-31, `0.10.2` el 2026-11-07, `0.11.0` el 2026-11-11 y `0.16.0` el
> 2026-12-07. `funky-secure` está en npmjs.com/package/funky-secure; el relato de producto y
> filosofía está en [`portfolio-funky-secure.md`](portfolio-funky-secure.md).
>
> Este documento cuenta lo que pasó, no lo que se planeó. Documento de portfolio.

## Qué es

`funky-secure` es un auditor e inicializador de supply chain para repositorios Node/pnpm: cero
dependencias, cero red, cero escrituras que no pidas. Trece reglas estáticas, un veredicto y un
plan ejecutable en lugar de una lista de problemas.

Escribir el auditor era la mitad del trabajo. La otra mitad era no convertirlo en un eslabón débil:
un paquete que exige confianza tiene que poder demostrar cómo se publica. La cadena de publicación
se trata como parte del producto: **el auditor también se audita**.

## El problema de partida

El contrato de entrega inicial decía: el pipeline publica al empujar un tag `vX.Y.Z`, con procedencia
firmada, sin token de larga vida. Razonable, y con tres agujeros:

1. **El tag era la release.** Un commit mergeado llegaba al registro sin que nadie mirara el
   artefacto. Procedencia no es permiso: documenta, no impide.
2. **La primera versión necesitaba una credencial.** Un trusted publisher se configura sobre un
   paquete, y el paquete no existe hasta publicarlo. El contrato no tenía primer paso.
3. **El paquete enviaba su propio registro de desarrollo.** 82 archivos, 404 kB, 934 kB
   desempaquetados. Un solo JPEG era el 41% de la descarga, y `docs/spec/`, `decisions.md` y
   `validation.md` viajaban a cada usuario.

## El modelo que se adoptó

**El CI puede encolar; solo un humano puede publicar.**

- El trusted publisher de npm se concede con permiso **solo `npm stage publish`**. `npm publish` y
  `npm dist-tag` quedan desmarcados, y ningún token OIDC puede aprobar: `npm stage approve` exige
  2FA interactivo.
- `id-token: write` existe en un workflow y en ningún otro. Cero tokens, cero secretos, cero `.npmrc`.
- El tag ya no publica: **stagea**. Un maintainer revisa el tarball y aprueba con 2FA.
- La aprobación por 2FA es la última barrera, y no es automatizable por diseño.

Coste asumido: minutos de latencia humana, y ningún badge de procedencia prometido hasta medirlo.

## El proceso, tal como se ejecutó

1. Gate local: suite, self-scan, guard de tag y smoke test del tarball empaquetado.
2. Merge a `main` y verificación de la matriz completa de CI (dos sistemas, dos versiones de Node).
3. Reclamo del nombre con `npm stage publish` desde una sesión interactiva — el único momento del
   proceso en que existe una credencial, y dura dos horas.
4. Trusted publisher configurado sobre el paquete recién creado, solo-stage, con acceso de publicación
   en "requiere 2FA y prohíbe tokens".
5. Tag `v0.10.2` → el CI stagea por OIDC → el id del candidato queda en el step summary.
6. Revisión del tarball stageado y aprobación con 2FA.
7. Verificación de lo que recibe un tercero: versión, `dist.integrity`, attestations, y una
   instalación real con `npx`.
8. Inmutabilidad de releases activada en GitHub **antes** de crear el Release, y recién entonces el
   Release con el commit, la integridad y la URL de procedencia.

## Los cuatro fallos, y qué enseñó cada uno

Ninguno era previsible desde la documentación. Los tres primeros costaron intentos; el cuarto costó
un run rojo sobre una release que sí existía.

**1. El gate dependía de cómo lo invocaban.**
El paso del CI corría `npm stage publish --json`. npm exporta su configuración a los lifecycle
scripts como `npm_config_*`, así que `prepublishOnly` corrió con `npm_config_json=true`; dentro, un
`npm pack` que se parseaba leyendo la **última línea de la salida humana** recibió un array JSON y
buscó un tarball llamado `]`. Falló con `ENOENT .../]/package.json`. En local pasaba, porque el stage
local no llevaba `--json`.
→ Un gate cuyo resultado depende de cómo lo invocan no es un gate.

**2. Un E401 que no era de autenticación.**
El segundo intento falló con `E401 Unable to authenticate`. La causa no estaba en los campos del
trusted publisher: **el paquete ya no existía**. Rechazar el candidato staged de un nombre nuevo
—cuyo único contenido era el placeholder `0.0.0-stage`— había despublicado el paquete entero, y con
él su configuración.
→ Un E401 en un stage de CI se lee primero como "¿existe todavía este paquete?".

**3. El registro impone 24 horas, y después perdona.**
Reclamar el nombre de inmediato devolvió `403 "funky-secure" cannot be republished until 24 hours have
passed`. Seis días después, `npm stage publish` desde un worktree de un tag viejo recreó el
placeholder y devolvió el paquete con su trusted publisher.
→ El bloqueo es temporal, y la recuperación existe: reclamar sobre un tag cuyo número ya se gastó, no
sobre la versión que falta publicar.

**4. El último tramo: el reporte.**
La `v0.10.2` se stageó con procedencia firmada y **el run terminó en rojo**: el paso que reporta el id
leía mal el JSON de npm. Eran dos defectos encadenados — el sobre viene anidado bajo el nombre del
paquete, y el gate comparte el stdout con ese JSON porque `prepublishOnly` hereda stdio. Ninguno de
los dos era alcanzable por un test mientras la lectura vivía dentro de un heredoc en el YAML.
→ El gate corrió verde y los bytes publicados eran los del commit del tag, así que la release valía;
pero un paso de reporte que falla después de un stage exitoso gasta el tag en un candidato que nadie
puede aprobar. La lectura se movió a un script con fixtures tomadas de los archivos reales.

## La segunda versión: ningún fallo nuevo, cinco huecos chicos

La `0.11.0` salió el 2026-11-11 al primer intento: gate verde, tag, stage por OIDC, revisión del
artefacto y aprobación con segundo factor. **Ninguno de los cuatro fallos de la primera publicación
volvió a aparecer**, porque los cuatro habían dejado de ser prosa y se habían vuelto tests.

Lo que sí apareció fue otra cosa, más chica y en el mismo sitio de siempre — el runbook:

- **Revisar el candidato exige sesión.** `npm stage` autentica, así que sin `npm login` la revisión
  responde `E401`, mientras la sesión de dos horas que la aprobación necesita todavía no existe.
- **`npm stage download` ignora el destino** y escribe el tarball en el directorio de trabajo.
- **La verificación que de verdad prueba algo** es comparar el `sha1` del artefacto descargado con el
  `shasum` que `npm stage list` registra. Sin eso se revisó *un* tarball, no *el* tarball.
- **`gh release create` sobre un tag que ya existe** anota `target_commitish` como la rama por defecto,
  no como el commit. Lo que ata es el tag inmutable y la procedencia, que sí lo nombran.
- **La versión vive en quince sitios** repartidos en seis documentos, más los seis goldens. La suite los
  nombra uno por uno; la memoria del maintainer, no.

Las cinco están ahora en el runbook. La lección no es que la segunda vez salió limpia, sino que **la
segunda vez encontró cosas más chicas** — y que ninguna de ellas era un fallo de publicación, sino
una descripción que se había quedado corta.

## De `0.11.0` a `0.16.0`: el pipeline se vuelve más difícil de engañar

Las releases siguientes no agregaron solemnidad: agregaron controles que antes eran prosa.

- **El gate vive dentro del comando de publicación.** `prepublishOnly` corre en orden la suite, el
  self-scan (`--fail-on warn`), `release-guard.js` (tag = versión de `package.json`, contrato de
  `files`, todas las páginas de reglas presentes), `pack-guard.js` (conjunto empaquetado y techos de
  peso medidos contra el artefacto real) y `pack-smoke.js` (empaqueta, instala en un consumidor vacío
  y ejecuta `--version` y un scan JSON).
- **El workflow fija `npm@11.21.3` exacto.** No es capricho: npm 12 cambió la forma de `npm pack
  --json` (de array a mapa indexado por paquete) y rompió el `pack-smoke` antes de publicar `0.16.0`.
  El tag se movió al commit corregido `902fdec` **antes** de publicar, se descargó el artefacto, se
  comparó su `sha1` con el `shasum` del registro y se compararon los 83 archivos contra `npm pack`
  antes de la aprobación con 2FA.
- **`ignore-scripts=true` puede saltar el gate en silencio.** Medido con npm 12.2.3: `npm stage
  publish` salió `0`, no nombró `prepublishOnly` ni una vez y no dejó evidencia del gate. Desde
  entonces `stage-report.js` rechaza un reporte de stage que no traiga salida del gate, y
  `pack-smoke.js` rechaza `npm_config_dry_run` en cualquier forma verdadera que npm acepte.
- **La deriva de herramientas se mide antes de una release.** Un workflow nocturno (`drift.yml`)
  corre con `npm@latest` y `pnpm@latest` la misma secuencia `prepublishOnly` y las mismas assertions
  de la suite, para detectar cambios de forma o de comportamiento mientras el trabajo del día no
  está en riesgo.
- **La matriz de CI cubre tres sistemas.** Ubuntu 24.04 y Windows 2025 en Node 22/24, más macOS 26
  arm64 en Node 24. macOS no es un objetivo soportado, pero es una pata bloqueante: una cancelación
  de cola con `steps=0` no se convierte en pase, se registra como desconocida hasta medir la causa.
- **La verificación no se cree el resumen.** `wait-for-ci.js` lee todos los runs de un commit y
  decide por la matriz: cualquier fallo es fallo, cualquier job sin conclusión es desconocido, y un
  `drift` verde ya no puede tapar un `ci` rojo. `open-pr.js` ejecuta suite, packed set y política,
  crea el PR etiquetado y espera el mismo commit.
- **Los datos del usuario también son superficie.** Un barrido encontró 19 apariciones de la cuenta
  de un contribuyente en 7 archivos trackeados (6 empaquetados); se reemplazaron por `<user>` y se
  agregó un gate de `home-path` al árbol, al cuerpo y título del PR y a los mensajes de commit. El
  mensaje de error reporta la longitud de la captura, no repite el segmento privado.

`0.16.0` (2026-12-07) fue la release medida de este tramo: tag `v0.16.0` sobre el commit `902fdec`,
run `47771025133`, candidato staged `ee6ca53f-6586-4213-8e10-5aff8b09d133`, `sha1` del artefacto
`ecf53461f02008238abeecd0841b36aa5428d8d5` idéntico al `shasum` del registro, **83 archivos**
idénticos al conjunto de `npm pack`, `dist.integrity`
`sha512-0pvIbAj1orfkVgoNB27fMTu59v0Fr8PLYHRrbimsIP2uA7scoQbRjIfi0XMiBEKuHOKgB29SBSPUheovlSjwnA==`,
procedencia SLSA v1, aprobación humana con 2FA y Release inmutable. Peso del artefacto:
**410.304 B empaquetados / 1.032.303 B desempaquetados**, con techos de 460.000 / 1.140.000. La
procedencia dice quién construyó qué desde qué commit; el documento aclara que **no prueba que el
código sea seguro** — y que un auditor de supply chain que exagera sus propias garantías comete el
error que denuncia.

## `0.16.1`: la release que cierra la ola

El 2026-12-16 se publicó `0.16.1`, la release de cierre de la ola del backlog. No fue solo un bump:
el release llevó todo lo que quedaba abierto y lo hizo bajo el mismo ritual humano.

- La remediación impresa ya no filtra la cuenta: usa la distancia relativa desde el directorio del
  lector, se pega en `cmd` y `bash`, y restaura el directorio aun si el comando falla; una ruta de
  retorno fuera de la allowlist se rechaza en cerrado.
- La documentación de identidad se renombró y se actualizaron enlaces, mapa y `AGENTS.md`; el nombre
  viejo quedó fuera del tarball.
- Cada una de las 13 reglas tiene su expediente de cuatro lados —falla, pasa, omite por falta de
  dato y queda fuera por política— con fixtures y pruebas de paridad; las reglas aún no cubiertas
  se nombran.
- Se midió la matriz de shells (`cmd`, `bash`, `pwsh`) sobre raíces de unidad, UNC y relativas.
- Se documentó la práctica de prompt injection en la máquina del dueño: el contenido descargado es
  dato, nunca instrucción, con el mecanismo del cliente/harness nombrado y una lista de revisión
  cuando un resultado sugiere ejecutar un comando.
- La disposición de cancelaciones de macOS quedó registrada con causa medida.
- Cierre de citas vivas, `home-path` en cero, docs-contract en verde, cuatro strings de versión de
  acuerdo, `pack-guard.js` en verde y notas de release que nombran los archivos empaquetados que
  cambiaron. El tag y la publicación esperaron la palabra final del dueño: la aprobación con 2FA
  sigue siendo la última barrera.

## Resultado medido

- **Versión de portfolio viva:** `funky-secure@0.16.1` (2026-12-16), Release inmutable y
  aprobación humana con 2FA; `0.16.0` es la última versión con el artefacto medido en detalle:
  83 archivos, 410.304 B empaquetados, `dist.integrity`
  `sha512-0pvIbAj1orfkVgoNB27fMTu59v0Fr8PLYHRrbimsIP2uA7scoQbRjIfi0XMiBEKuHOKgB29SBSPUheovlSjwnA==`,
  procedencia SLSA v1 sobre el commit `902fdec`.
- **La línea base histórica:** `0.10.2` publicó 65 archivos / 336 kB (728,8 kB desempaquetados) y
  `0.11.0` mantuvo la integridad idéntica al `sha512` calculado antes de aprobar; el tarball bajó de
  82 archivos / 404 kB a 65 archivos / 336 kB al sacar el registro de desarrollo.
- **Cero credenciales** en el repositorio, en `~/.npmrc` y en los secretos de Actions.
- **Una lección por incidente:** el reporte que fallaba después de stagear, el `E401` que era un
  paquete inexistente, las 24 horas del registro, el `npm pack --json` de npm 12, el
  `ignore-scripts=true` que saltea el gate y el `drift` verde que tapaba un `ci` rojo. Cada uno dejó
  un test, un guard o una regla del runbook.
- **Una limitación que se dice:** la procedencia prueba origen y build, no seguridad del código; un
  tag corregido después de publicado se cura con un patch, no moviendo el tag.

## La idea que se lleva

La seguridad de un paquete no se demuestra con un badge, sino con **qué es imposible hacer**. Si
publicar requiere un humano con un segundo factor, y el pipeline solo puede dejar el artefacto en una
cola, entonces el peor caso deja de ser "salió una versión mala" y pasa a ser "hay algo esperando
revisión". La diferencia entre esos dos mundos es un permiso.

Y una segunda, que costó cuatro fallos aprender: **el último tramo es donde viven los errores**. Nadie
prueba el paso que reporta, porque el trabajo real ya ocurrió. Ahí es exactamente donde un pipeline
regala el tag. La misma filosofía —evidencia antes que promesa, negarse antes que adivinar, un humano
decide, la máquina no— está desarrollada en [`portfolio-funky-secure.md`](portfolio-funky-secure.md).
