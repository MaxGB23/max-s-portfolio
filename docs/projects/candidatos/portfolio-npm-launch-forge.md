# El segundo paquete: publicar cuando ya te enseñaron el precio

> Estado: **`funky-forge@0.2.0` publicado el 2026-11-11**, otra vez al primer intento. La `0.1.0` había
> salido el 2026-11-07.
> Revisado contra el registro, el repo y GitHub el 2026-11-18: cero claims falsos; el ranking vivo y el
> conteo de tests se actualizaron abajo.
> Documento de portfolio. Versionado en git como data inicial del proyecto.

## Qué es

`funky-forge` planifica y cotiza proyectos de software en cuatro fases con compuertas: problema, diseño,
estimación, propuesta. Es un método portable y un CLI chico que se niega a que el propio método se rompa
por accidente: ninguna fase aprueba su propio trabajo, y cada número se rastrea hasta un artefacto
escrito.

Escribirlo fue la mitad. La otra mitad era publicarlo sin abrir un agujero, otra vez.

## Lo que este lanzamiento tiene de distinto

El primer paquete costó cuatro fallos, un unpublish accidental y veinticuatro horas de espera. Este
salió **de una sola vez**: reclamo del nombre, tag, stage por OIDC, aprobación con segundo factor, y
verificado. Sin reintentos.

No fue suerte: fue que el pipeline llegó a este repo ya con las cicatrices del anterior convertidas en
código y en tests.

### Las piezas que se copiaron, y por qué copiarlas era el punto

1. **El guard del tag antes del stage.** `npm stage publish` empaqueta la versión de `package.json`, y el
   tag es la identidad completa del artefacto. Un `v0.2.0` sobre un manifiesto `0.1.0` stagea bytes que
   se describen como otra cosa, y una versión stageada ocupa el mismo índice que una publicada. El guard
   responde exit `2` y corre **antes**: después del stage, la única salida posible es un reject con 2FA.
2. **El reporte como módulo, jamás como heredoc.** Los dos defectos que rompieron la primera publicación
   del otro paquete vivían justo ahí: el JSON de `--json` viene anidado bajo el nombre del paquete, y
   `prepublishOnly` hereda stdio, así que la salida del gate aterriza en el mismo archivo antes que el
   JSON. Cualquiera de los dos solo hace fallar el reporte *después* de stagear: un run rojo sobre una
   release que sí ocurrió. Acá llegó ya resuelto, con fixtures tomadas de los archivos reales.
3. **El bootstrap documentado con su trampa.** Rechazar el único contenido de un paquete con solo el
   placeholder **despublica el paquete y se lleva su trusted publisher**. Por eso el reclamo se hizo con
   una versión que nunca va a salir (`0.0.1`), en un worktree separado, y el `reject` quedó esperando a
   que existiera una versión real.

### Las dos cosas que este repo enseñó y el otro no tenía

- **El lector YAML propio rechaza bloques escalares.** `run: |` no parsea, así que el workflow usa
  `run:` de una línea por paso. Y como los tests parsean el workflow **con el mismo lector que usa el
  producto**, reintroducir un bloque escalar falla en la suite y no en un tag.
- **No hay branch protection, a propósito.** Entonces la única barrera entre un pull request rojo y
  `main` es una regla escrita: los checks terminados, como lista de estados
  (`SUCCESS`/`SKIPPED`/`NEUTRAL`), nunca `--watch`, que sale `1` mientras todavía están pendientes.

## El proceso, tal como se ejecutó

1. Gate local verde: 180 tests —los de ese gate; la suite ya pasó de 289— y el contrato del set
   empaquetado.
2. Reclamo: `npm stage publish` con la versión puesta en `0.0.1` dentro de un worktree **detached** — el
   nombre queda reclamado y el placeholder `0.0.0-stage` aparece en el registro.
3. Trusted publisher configurado sobre el paquete recién creado: solo `npm stage publish`, environment
   vacío, y acceso de publicación en "requiere 2FA y prohíbe tokens".
4. Tag `v0.1.0` sobre el commit de `main`; la CI verifica el tag, stagea por OIDC y reporta el id.
5. Aprobación humana con segundo factor.
6. Verificación de lo que recibe un tercero: versión, `dist.integrity`, attestation y una instalación
   real con `npx`.
7. Rechazo del `0.0.1` colgado, ya con una versión real publicada.
8. Inmutabilidad de releases activada **antes** de crear el Release, y recién entonces el Release con el
   commit, la integridad y la URL de provenance.

## Resultado medido

- `funky-forge@0.1.0`: 38 archivos, 267.775 kB desempaquetados, `shasum` idéntico al del candidato
  stageado.
- La attestation es SLSA v1 y nombra `git+https://github.com/MaxGB23/funky-forge@refs/tags/v0.1.0` con
  su `gitCommit`: el único vínculo verificable entre el commit y lo que instala un usuario.
- Release de GitHub inmutable desde su creación.
- Cero credenciales en el repositorio y en los secretos de Actions.

## Publicado no es lo mismo que visible

Cuatro días después de publicar la `0.1.0`, el paquete **no existía para la búsqueda de npm**: la
consulta por su propio nombre exacto devolvía 6.398 resultados y no lo incluía en los primeros 250,
mientras su paquete hermano estaba en la posición 1 de la suya. La metadata estaba completa
—descripción, cinco keywords, `repository`, un README de 7.878 caracteres en el documento del
registro—, así que no faltaba nada que se pudiera arreglar arreglando archivos.

La conclusión que saqué primero fue que publicar otra versión no iba a servir. Era razonamiento
correcto sobre datos incompletos: cuatro días sin índice probaban que no había pasado todavía, no que
no fuera a pasar.

La `0.2.0` se publicó el 2026-11-11 y el documento de índice apareció: el paquete salió **primero** en
la búsqueda por su nombre, y décimo octavo en la consulta genérica `funky` (una semana después ya era
decimoséptimo de veinte: el ranking del índice es vivo, se vuelve a medir, no se vuelve a afirmar).
Nada más cambió — mismo
repositorio, misma metadata, el mismo README. Un paquete publicado por el flujo de stage y aprobación
puede quedar **sin documento de índice**, y un publish posterior lo crea.

→ Estar publicado y estar visible son dos hechos distintos, y el segundo se mide. La ausencia en una
búsqueda no prueba que el paquete esté mal: prueba que el índice no lo tiene todavía.

## La `0.2.0`, primera versión de comportamiento

La `0.2.0` no fue cosmética: el pack pasó a declarar su propia versión, y `install` empezó a compararla y
a actuar sobre el veredicto —copia ausente, idéntica, con cambios locales o de otra versión— en vez de
sobrescribir. Una copia **más nueva** que el binario se rechaza sin preguntar, porque ninguna respuesta
ayudaría: un validador no acepta un protocolo más nuevo que él mismo.

Y el bump encontró lo suyo: un test armaba «una copia más nueva que el binario» escribiendo `0.2.0` a
mano, que era más nueva solo mientras el binario fuera `0.1.0`. Al subir de versión la copia dejó de ser
más nueva, la negativa se convirtió en reemplazo, y el test **siguió pasando con su nombre** mientras
comprobaba el caso contrario. Ahora deriva un patch por encima de lo que lea el manifiesto, y pasa en
las dos versiones: eso es lo que demuestra que no depende del número.

→ Un test que escribe a mano el número que vigila termina vigilando otra cosa.

## Resultado medido de la `0.2.0`

- 39 archivos, `dist.integrity`
  `sha512-6glDrnM5POPPUFh7cPf1Lh7kFMKt9D8tQLSG5Jf5X5evlzthVZkdqmO/OfAinF4bcSdEiGj1wE0xl+7ETTPUag==`,
  procedencia SLSA v1 sobre `refs/tags/v0.2.0` y el commit `0001bcb…`, Release inmutable.
- La integridad publicada coincide con el `sha512` calculado sobre el artefacto stageado que se revisó
  antes de aprobarlo.
- El runbook de release recibió cinco líneas que la `0.1.0` no le había enseñado: la sesión para
  revisar, el destino que `npm stage download` ignora, la comparación del `sha1` contra el `shasum`
  registrado, el `target_commitish` que apunta a la rama, y dónde vive la versión.

## Una semana después: la política de tests que se mide a sí misma

El runbook de release dice cómo sale una versión; nada decía cuándo un cambio **debe** traer un test, ni
qué hace que un test sea admisible. Ese hueco se cerró con `docs/testing.md`, y la forma de cerrarlo es
lo que vale: la página no es una guía de estilo, es un contrato enunciado **cierto de esta suite tal como
está** —hoy 289 tests en 24 archivos, cero skips, cero relojes, cero azar, medidos con comandos que la
misma página nombra—, y donde la suite la viola, la violación está escrita con `path:line` como deuda,
no como precedente. Las ocho aserciones más débiles del repo (las que solo comprueban un `typeof`) están
nombradas una por una. Y las negativas llevan su razón: sin porcentaje de cobertura (premia el archivo
equivocado), sin topes de longitud (la longitud no es una promesa), sin meta-test que policie nombres
(falla en un rename, pasa en una mentira).

Tampoco es huérfana: está enlazada desde las tres superficies que la fuerzan — los checks de
`CONTRIBUTING.md`, la fila del mapa en `AGENTS.md`, la tabla de `README.md` — y la fila del mapa la hace
cumplir un test nuevo: `tests/docs.test.js` falla si una ruta del mapa de `AGENTS.md` no existe. El
forcing function es código, no costumbre. El RED se observó con una fila falsa antes del verde.

Y el proceso cuenta tanto como la página: el plan se refutó **antes** de escribir la primera línea. Dos
jueces ciegos —sin ver mi defensa ni entre sí— lo auditaron claim por claim contra el repo; uno encontró
que la primera versión habría roto la suite (creaba una página que un test existente exigía enlazar
desde el `README.md`, y ningún paso lo hacía), y el otro, que citaba el comando de gate en el archivo
equivocado. Corregido, merge con historial preservado, las cuatro patas de CI verdes. Issue aprobado por
su maintainer antes de que el trabajo existiera, PR abierto por un script propio que decide sobre el
conjunto de corridas — nunca sobre el resumen.

→ La tesis de este documento aplicada al propio repo: cada fallo se convierte en una aserción, incluso
el fallo del plan. Y el repo post-lanzamiento no se congela en la `0.2.0`: sigue en `main`, con su política
escrita, sus números re-medidos y su suite creciendo.

## La idea que se lleva

Un pipeline no se vuelve confiable porque lo probaste una vez, sino porque **cada fallo se convierte en
una aserción**. El segundo paquete no fue más fácil: fue el mismo trabajo, hecho antes.

Y una segunda, sobre el nombre de las cosas: la mayor parte de este lanzamiento fue decidir qué *no*
escribir. No un badge de cobertura (no hay instrumentación), no un badge de descargas (en la semana de
lanzamiento dice debilidad), no un `publishConfig` que repita banderas que el workflow ya pasa y los
tests ya afirman. Dos fuentes para el mismo hecho es cómo dos respuestas empiezan a diferir.
