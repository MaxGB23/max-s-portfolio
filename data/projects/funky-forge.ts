// Ficha `funky-forge` en el shape bilingue `ProjectL`.
//
// FUENTE UNICA: docs/projects/candidatos/portfolio-funky-forge.md y
// docs/projects/candidatos/portfolio-npm-launch-forge.md (data 0.4.0, revisada
// contra el registro, el repo y GitHub el 2026-12-16). Son INPUT del worktree,
// sin commitear (S16): esta ficha es la unica copia versionada de esa data. La
// hoja ES ordena y traduce el material; la `en` va al lado. No se reescribe la
// ficha del hub (S6).
//
// CIFRAS (S9): todas salen de los dos MD. Las cuatro metricas son hechos
// medidos: fases con compuerta, archivos del paquete 0.4.0, tests de la suite y
// dependencias. Queda fuera lo que ningun MD publica; el "~50% faster" del
// borrador viejo era estimacion del autor, no medicion.
//
// SIN `home` (S2): forge vive en el catalogo y no en la home. La media es el
// diagrama del flujo de propuesta y estimacion, dibujado para esta ficha, y la
// galeria son los tres stills que ya vivian en
// `public/images/projects/funky-forge/`; no reusa nada del hub (S7).

import { MEDIA_FIT_CONTAIN, linkLabelCode, type ProjectL } from "./types";

export const funkyForge: ProjectL = {
  id: "funky-forge",
  title: {
    // Nombre propio del producto en Title Case, dos palabras y sin guion para
    // el split de acento del detalle (RFC catalog-titles-graphs).
    es: "Funky Forge",
    en: "Funky Forge",
  },
  category: {
    // Misma familia que el hub: "Dev Tools" y "AI Engineering" ya son los
    // terminos del sector en ingles, traducirlos seria inventar jerga.
    es: "Dev Tools / AI Engineering",
    en: "Dev Tools / AI Engineering",
  },
  hook: {
    es: "Método portable y CLI determinista que planifica y cotiza un proyecto en cuatro fases con compuerta —problema, diseño, estimación y propuesta—: cada número se rastrea hasta un artefacto escrito, una revisión independiente y una decisión humana.",
    en: "Portable method and deterministic CLI that plans and prices a project in four gated phases — problem, design, estimation and proposal: every number traces back to a written artifact, an independent review and a human decision.",
  },
  metric: {
    es: "Precio defendible · 4 compuertas",
    en: "Defensible price · 4 gates",
  },
  // Stack names: no se traducen.
  tags: ["Node.js", "JavaScript", "JSDoc", "CLI", "pnpm", "Markdown"],
  image: "/images/projects/funky-forge/main.jpg",
  imageAlt: {
    es: "Diagrama del flujo de propuesta y estimación de funky-forge: cuatro artefactos, revisión independiente y ciega, checklist automático de integridad, cobertura y aritmética, y motor de precios PERT hasta la propuesta final aprobada",
    en: "Diagram of the funky-forge proposal and estimation workflow: four artifacts, independent blind review, automated checklist for integrity, coverage and arithmetic, and a PERT pricing engine up to the approved final proposal",
  },
  // La media es un diagrama con texto legible, no una captura: recortarla corta
  // el titulo a mitad de palabra. `contain` la muestra entera, sin recortar.
  mediaFit: MEDIA_FIT_CONTAIN,
  // Publicado: `funky-forge@0.4.0` es `latest` en el registro desde el
  // 2026-12-16, asi que el estado es el default (`active`) y no lleva sello.
  // `pre-release` describia la etapa previa a publicar; hoy seria un claim falso.
  lineage: "funky-ai",
  links: [
    {
      label: linkLabelCode,
      kind: "code",
      url: "https://github.com/MaxGB23/funky-forge",
      external: true,
    },
    {
      // Sin `kind`: no es un demo ni un landing, y un kind desconocido cae al
      // icono generico de enlace externo (project-detail, `linkIcon`).
      label: { es: "Ver en npm", en: "View on npm" },
      url: "https://www.npmjs.com/package/funky-forge",
      external: true,
    },
    {
      label: { es: "Ver release v0.4.0", en: "View release v0.4.0" },
      url: "https://github.com/MaxGB23/funky-forge/releases/tag/v0.4.0",
      external: true,
    },
  ],
  detail: {
    headline: {
      es: "De la idea al plan cotizado, con cada número rastreable hasta su fuente",
      en: "From the idea to the priced plan, with every number traceable to its source",
    },
    summary: {
      es: "funky-forge es un método portable en forma de skill para cualquier arnés de agente, más un CLI pequeño y determinista que se niega a que el método se rompa por accidente. Planifica y cotiza un proyecto en cuatro fases con compuerta —problema, diseño, estimación y propuesta—: cada fase deja un artefacto Markdown, pasa `check`, recibe la revisión de un revisor independiente, ciego y de solo lectura, y solo avanza cuando una persona la aprueba. La aprobación no es un flag: es el `approved_hash` del cuerpo normalizado, así que editar un artefacto aprobado lo devuelve a `APPROVED_CONTENT_CHANGED` y deja a sus dependientes en `STALE_ARTIFACT`. El paquete no tiene dependencias, ni de runtime ni de desarrollo, no abre sockets y corre en Node.js 22 o superior; el precio se calcula con horas PERT y cada número se rastrea hacia un artefacto, una revisión independiente y una decisión humana.",
      // La copia ES no lleva pares `**`: el EN tampoco los inventa (docs/i18n.md:25).
      en: "funky-forge is a portable method in the shape of a skill for any agent harness, plus a small deterministic CLI that refuses to let the method break by accident. It plans and prices a project in four gated phases — problem, design, estimation and proposal: each phase leaves a Markdown artifact, passes `check`, receives a review from an independent, blind, read-only reviewer, and only advances when a human approves it. Approval is not a flag: it is the `approved_hash` of the normalized body, so editing an approved artifact returns it to `APPROVED_CONTENT_CHANGED` and leaves its dependents in `STALE_ARTIFACT`. The package has no dependencies, runtime or development, opens no sockets and runs on Node.js 22 or newer; the price is computed with PERT hours and every number traces back to an artifact, an independent review and a human decision.",
    },
    // metrics[0] = metrica RAIZ del detail (nodo raiz de la topologia).
    metrics: [
      {
        value: {
          // Cifra pura: se traduce por identidad.
          es: "4",
          en: "4",
        },
        label: {
          es: "fases con compuerta: problema, diseño, estimación y propuesta",
          en: "gated phases: problem, design, estimation and proposal",
        },
      },
      {
        value: {
          es: "42",
          en: "42",
        },
        label: {
          es: "archivos en el paquete publicado, versión 0.4.0",
          en: "files in the published package, version 0.4.0",
        },
      },
      {
        value: {
          es: "376",
          en: "376",
        },
        label: {
          es: "tests en 26 archivos, 0 fallos, 0 omitidos",
          en: "tests across 26 files, 0 failures, 0 skipped",
        },
      },
      {
        value: {
          es: "0",
          en: "0",
        },
        label: {
          es: "dependencias de runtime y de desarrollo",
          en: "runtime and development dependencies",
        },
      },
    ],
    problem: {
      es: "Cotizar software a mano falla siempre en los mismos sitios: el alcance se negocia en una conversación y cada lado lo recuerda distinto; la estimación vive en una hoja de cálculo sin procedencia, con horas PERT por tarifa y sin saber de dónde sale cada hora ni cuándo dejó de ser cierta; la propuesta repite el precio viejo cuando la estimación cambia; el precio no lo firma nadie, así que si se mueve no hay registro de quién lo autorizó ni de cuándo; y el proceso de revisión se vuelve un bucle caro, con decenas de revisiones para cuatro documentos y hallazgos que oscilan en lugar de converger. La respuesta es un trato incómodo pero honesto: un artefacto que cambió después de ser aprobado no está aprobado.",
      en: "Pricing software by hand fails in the same places every time: scope is negotiated in a conversation and each side remembers it differently; the estimate lives in a spreadsheet without provenance, PERT hours times a rate, with no record of where each hour came from or when it stopped being true; the proposal repeats the old price when the estimate changes; nobody signs the price, so when it moves there is no record of who authorized it or when; and the review process turns into an expensive loop, with dozens of reviews for four documents and findings that oscillate instead of converging. The answer is an uncomfortable but honest deal: an artifact that changed after it was approved is not approved.",
    },
    role: [
      {
        es: "Diseñé el método como skill portable y el CLI que hace ejecutables sus reglas: una regla que no se puede violar es ejecutable y el resto es un prompt, así que `check` se niega en vez de advertir y seguir.",
        en: "Designed the method as a portable skill and the CLI that makes its rules executable: a rule that cannot be violated is executable and the rest is a prompt, so `check` refuses instead of warning and moving on.",
      },
      {
        es: "Implementé la compuerta por hash: `approve` escribe el `approved_hash` del cuerpo normalizado y re-lee el archivo para verificar el hash en vez de creer en su propio éxito; editar un artefacto aprobado lo devuelve a `APPROVED_CONTENT_CHANGED` y marca `STALE_ARTIFACT` a los dependientes que estaban aprobados.",
        en: "Implemented the hash gate: `approve` writes the `approved_hash` of the normalized body and re-reads the file to verify the hash instead of trusting its own success; editing an approved artifact returns it to `APPROVED_CONTENT_CHANGED` and marks the dependents that were approved as `STALE_ARTIFACT`.",
      },
      {
        es: "Construí la publicación sin credenciales: stage por OIDC, aprobación humana con 2FA, dos atestaciones (npm publish v0.1 y SLSA provenance v1), GitHub Release inmutable y un guard que sale con código `2` si el tag no nombra la versión del manifiesto.",
        en: "Built the credential-free publishing chain: OIDC staging, human approval with 2FA, two attestations (npm publish v0.1 and SLSA provenance v1), an immutable GitHub Release and a guard that exits with code `2` if the tag does not name the manifest version.",
      },
      {
        es: "Escribí la política de pruebas y su deuda: 376 tests en 26 archivos que recorren el contrato —código de salida, bytes impresos, estado del árbol— y una sección que nombra con archivo y línea cada aserción débil que se aceptó.",
        en: "Wrote the test policy and its debt: 376 tests across 26 files that exercise the contract — exit code, printed bytes, tree state — and a section naming, with file and line, every weak assertion that was accepted.",
      },
      {
        es: "Publiqué las validaciones con sus huecos: seis corridas documentadas, con los tokens y el tiempo declarados `not measured` y `not recorded` en vez de taparse con estimaciones.",
        en: "Published the validations with their gaps: six documented runs, with tokens and time declared `not measured` and `not recorded` instead of being papered over with estimates.",
      },
    ],
    solution: [
      {
        // Cada `**Label**` abre y cierra aqui, igual que en el ES.
        es: "**Cuatro fases con compuerta** — `problem` produce `brief.md`, `design` produce `design.md`, `estimate` produce `estimate.md` y `proposal` produce `proposal.md`; una fase avanza solo cuando `check` pasa, el informe de compuerta no dice `BLOCK` y una persona la aprueba.",
        en: "**Four gated phases** — `problem` produces `brief.md`, `design` produces `design.md`, `estimate` produces `estimate.md` and `proposal` produces `proposal.md`; a phase advances only when `check` passes, the gate report does not say `BLOCK` and a human approves it.",
      },
      {
        es: "**Seis comandos y tres códigos de salida** — `install`, `init`, `check`, `approve`, `stale` y `calc`; `0` pasó, `1` falló y `2` es una decisión que solo una persona puede tomar. Los 51 códigos de error con nombre propio están catalogados en `docs/cli.md`.",
        en: "**Six commands and three exit codes** — `install`, `init`, `check`, `approve`, `stale` and `calc`; `0` passed, `1` failed and `2` is a decision only a human can make. The 51 named error codes are catalogued in `docs/cli.md`.",
      },
      {
        es: "**Aprobación por hash, no por flag** — la aprobación es el `approved_hash` del cuerpo normalizado; editar un artefacto aprobado lo devuelve a `APPROVED_CONTENT_CHANGED` y deja a sus dependientes en `STALE_ARTIFACT` hasta que alguien vuelva a pasar por la compuerta.",
        en: "**Approval by hash, not by flag** — approval is the `approved_hash` of the normalized body; editing an approved artifact returns it to `APPROVED_CONTENT_CHANGED` and leaves its dependents in `STALE_ARTIFACT` until someone goes through the gate again.",
      },
      {
        es: "**El costo del flujo sigue al proyecto** — el riesgo decide la profundidad de la revisión (`light` o `deep` por disparadores explícitos) y el dinero en juego decide cuántas rondas puede correr: dos rondas por defecto por fase, y una tercera es decisión humana registrada en `decisions.md`.",
        en: "**The cost of the flow follows the project** — risk decides the depth of the review (`light` or `deep` by explicit triggers) and the money at stake decides how many rounds it can run: two rounds per phase by default, and a third is a human decision recorded in `decisions.md`.",
      },
      {
        es: "**La tarifa es una decisión humana con base registrada** — `calc` se niega con `RATE_MISSING` mientras `hourly_rate` no sea numérico, y el registro distingue `user-provided` de `market-reference` con referencias fechadas.",
        en: "**The rate is a human decision with a recorded basis** — `calc` refuses with `RATE_MISSING` while `hourly_rate` is not numeric, and the record distinguishes `user-provided` from `market-reference` with dated references.",
      },
      {
        es: "**Informe de compuerta v2** — `schema: 1` y `method_version: 1` obligatorios, `artifact_hash` para el cuerpo que leyó la revisión y `approved_hash` para el que queda en pie; un valor ausente o desconocido se rechaza con un mensaje de cuatro partes, sin lectura dual ni migración automática.",
        en: "**Gate report v2** — `schema: 1` and `method_version: 1` are mandatory, `artifact_hash` covers the body the review read and `approved_hash` the body that stands; a missing or unknown value is rejected with a four-part message, with no dual read and no automatic migration.",
      },
    ],
    stack: [
      {
        es: "Entorno de ejecución: Node.js 22 o superior",
        en: "Runtime: Node.js 22 or newer",
      },
      {
        es: "Lenguaje: JavaScript ESM con JSDoc",
        en: "Language: JavaScript ESM with JSDoc",
      },
      {
        es: "Superficie: CLI sin interfaz gráfica",
        en: "Surface: CLI with no graphical interface",
      },
      {
        es: "Pruebas: `node --test` con `node:assert/strict`, sin build ni `dist/`",
        en: "Tests: `node --test` with `node:assert/strict`, no build and no `dist/`",
      },
      {
        es: "Dependencias: cero de runtime y cero de desarrollo",
        en: "Dependencies: zero runtime and zero development",
      },
      {
        es: "Gestor de paquetes: pnpm",
        en: "Package manager: pnpm",
      },
      {
        es: "Artefactos: documentos Markdown por fase en `.funky-forge/`",
        en: "Artifacts: Markdown documents per phase in `.funky-forge/`",
      },
      {
        es: "Licencia: MIT",
        en: "License: MIT",
      },
    ],
    // Tres stills que ya existian para esta ficha (commit 59f802a): el metodo de
    // compuertas, la aprobacion por huella y la procedencia del precio.
    gallery: [
      {
        src: "/images/projects/funky-forge/gate-method.jpg",
        alt: {
          es: "Diagrama del método de compuertas de funky-forge: cuatro fases —problema, diseño, estimación y propuesta—, cada una con su artefacto, su compuerta y su huella SHA-256, más el contrato de códigos de salida 0, 1 y 2",
          en: "Diagram of the funky-forge gate method: four phases — problem, design, estimation and proposal — each with its artifact, its gate and its SHA-256 fingerprint, plus the exit-code contract 0, 1 and 2",
        },
      },
      {
        src: "/images/projects/funky-forge/approved-fingerprint.jpg",
        alt: {
          es: "Portada del concepto de aprobación de funky-forge: aprobado es una huella y no una promesa, con un `proposal.md` aprobado y su hash SHA-256",
          en: "Cover of the funky-forge approval idea: approved is a fingerprint, not a promise, with an approved `proposal.md` and its SHA-256 hash",
        },
      },
      {
        src: "/images/projects/funky-forge/price-provenance-neon.jpg",
        alt: {
          es: "Diagrama de procedencia del precio: cada número del precio llega desde `brief.md`, `design.md`, `estimate.md`, `proposal.md`, el informe de compuerta y una huella SHA-256",
          en: "Price provenance diagram: every number in the price comes from `brief.md`, `design.md`, `estimate.md`, `proposal.md`, the gate report and a SHA-256 fingerprint",
        },
      },
    ],
    cta: {
      es: "¿Tienes una idea que todavía no se convierte en un plan con precio, y quieres poder defender cada número ante un cliente?",
      en: "Have an idea that has not yet become a priced plan, and want to defend every number in front of a client?",
    },
  },
  // Topologia de la seccion "Como esta construido" del MD: cuatro capas sin
  // estado oculto; la capa, donde vive y quien la lee salen de esa tabla (S9).
  // Los hijos de cada capa salen de las fases, artefactos y contrato del doc.
  architecture: {
    name: {
      es: "Funky Forge",
      en: "Funky Forge",
    },
    description: {
      es: "Cuatro capas sin estado oculto: el método, el CLI, los artefactos y los informes de compuerta. Todo lo que un proyecto sabe vive en archivos Markdown; no hay base de datos, servicio ni estado oculto.",
      en: "Four layers with no hidden state: the method, the CLI, the artifacts and the gate reports. Everything a project knows lives in Markdown files; there is no database, service or hidden state.",
    },
    children: [
      {
        name: {
          es: "Pack del método",
          en: "Method pack",
        },
        description: {
          es: "`skill/` · lo lee el agente en el proyecto donde se instaló",
          en: "`skill/` · read by the agent in the project where it was installed",
        },
        children: [
          {
            name: {
              es: "Cuatro fases: problem → design → estimate → proposal",
              en: "Four phases: problem → design → estimate → proposal",
            },
          },
          {
            name: {
              es: "Revisores independientes, ciegos y de solo lectura",
              en: "Independent, blind, read-only reviewers",
            },
          },
          {
            name: {
              es: "Compuerta: check + informe sin BLOCK + aprobación humana",
              en: "Gate: check + report without BLOCK + human approval",
            },
          },
        ],
      },
      {
        name: {
          es: "CLI",
          en: "CLI",
        },
        description: {
          es: "`bin/` y `src/` · lo lee el agente a través del shell",
          en: "`bin/` and `src/` · read by the agent through the shell",
        },
        children: [
          {
            name: {
              es: "Seis comandos: install, init, check, approve, stale y calc",
              en: "Six commands: install, init, check, approve, stale and calc",
            },
          },
          {
            name: {
              es: "Tres códigos de salida: 0 pasó, 1 falló, 2 es decisión humana",
              en: "Three exit codes: 0 passed, 1 failed, 2 is a human decision",
            },
          },
          {
            name: {
              es: "51 códigos de error con nombre propio",
              en: "51 named error codes",
            },
          },
        ],
      },
      {
        name: {
          es: "Artefactos del proyecto",
          en: "Project artifacts",
        },
        description: {
          es: "`.funky-forge/*.md` · los lee la persona, el agente, el revisor y el CLI",
          en: "`.funky-forge/*.md` · read by the person, the agent, the reviewer and the CLI",
        },
        children: [
          {
            name: {
              es: "`brief.md` · fase problem",
              en: "`brief.md` · problem phase",
            },
          },
          {
            name: {
              es: "`design.md` · fase design",
              en: "`design.md` · design phase",
            },
          },
          {
            name: {
              es: "`estimate.md` · fase estimate",
              en: "`estimate.md` · estimate phase",
            },
          },
          {
            name: {
              es: "`proposal.md` · fase proposal",
              en: "`proposal.md` · proposal phase",
            },
          },
        ],
      },
      {
        name: {
          es: "Informes de compuerta",
          en: "Gate reports",
        },
        description: {
          es: "`.funky-forge/gates/*.md` · los lee el CLI y quien audita la decisión",
          en: "`.funky-forge/gates/*.md` · read by the CLI and whoever audits the decision",
        },
        children: [
          {
            name: {
              es: "Un informe por fase en `gates/<n>-<fase>.md`",
              en: "One report per phase in `gates/<n>-<phase>.md`",
            },
          },
          {
            name: {
              es: "Formato v2: schema, method_version y hashes explícitos",
              en: "v2 format: schema, method_version and explicit hashes",
            },
          },
          {
            name: {
              es: "`approved_hash` ata el cuerpo aprobado y detecta ediciones",
              en: "`approved_hash` binds the approved body and detects edits",
            },
          },
        ],
      },
    ],
  },
};
