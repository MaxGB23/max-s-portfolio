// Ficha `gentle-pi-orca-status` en el shape bilingue `ProjectL`.
//
// FUENTE UNICA: docs/projects/candidatos/gentle-pi-orca-status-portfolio.md.
// Ese MD es INPUT del worktree y no se commitea (S16): esta ficha es la unica
// copia versionada de su data. Toda cifra, version, fecha, URL y licencia sale
// del MD (S9); lo que el MD no publica no se escribe. El MD fechan `0.1.0` el
// 2026-12-15; la fecha de `0.2.0` (2026-12-16) la confirmo el dueno con el
// historial de GitHub: commit `chore(release): 0.2.0` del 16 dic 2026.
//
// SIN `home` (S14): el dueno decidio que el proyecto quede fuera de la home y
// listado solo en el catalogo, con la decision de reemplazo aun pendiente. No
// toca los 3 destacados ni la grilla de 6.
//
// SIN `lineage` (T12): no hay ficha padre en el catalogo, asi que la ficha cae
// en el grupo "proyectos" por la regla de `lib/projects-catalog.ts` y no se
// declara una familia que no existe.
//
// `status: "active"` explicito: `0.2.0` esta publicado en npm, asi que la ficha
// no lleva sello: `pre-release` seria un claim falso y `finished` la mandaria a
// "Trabajo anterior".

import { MEDIA_FIT_CONTAIN, linkLabelCode, type ProjectL } from "./types";

export const gentlePiOrcaStatus: ProjectL = {
  id: "gentle-pi-orca-status",
  title: {
    // Titulo de producto en Title Case, sin guion y de dos o mas palabras para
    // el split de acento del detalle; nombra gentle-shell, que es el lugar donde
    // la ficha debe decirlo de entrada (RFC catalog-titles-graphs).
    es: "Orca Status for Gentle Shell",
    en: "Orca Status for Gentle Shell",
  },
  category: {
    // Misma familia que el hub: herramienta para arneses de agentes en la
    // terminal. "Dev Tools / AI Engineering" ya son los terminos del sector en
    // ingles, traducirlos seria inventar jerga.
    es: "Dev Tools / AI Engineering",
    en: "Dev Tools / AI Engineering",
  },
  hook: {
    es: "Extensión de pi que corrige la fila de agente de cada panel de Orca: si un turno termina pero sigue habiendo un subagente, un job o una espera de CI pendiente, la fila dice `working` con el conteo en vez de `done`.",
    en: "A pi extension that corrects Orca's per-pane agent row: when a turn ends but a background subagent, job or CI wait is still pending, the row says `working` with the count instead of `done`.",
  },
  metric: {
    es: "La fila de estado dice la verdad",
    en: "The status row tells the truth",
  },
  // Stack names: no se traducen.
  tags: ["TypeScript", "Node.js", "pi", "Orca", "gentle-shell"],
  image: "/images/projects/gentle-pi-orca-status/main.jpg",
  imageAlt: {
    es: "Arte de portada de gentle-pi-orca-status: una rosa de neón rosa junto al logotipo de gentle-shell y una ventana oscura con cinco agentes de Orca en estados working, done, blocked, waiting y working",
    en: "Cover art for gentle-pi-orca-status: a pink neon rose next to the gentle-shell logotype and a dark window with five Orca agents in the states working, done, blocked, waiting and working",
  },
  // La media es un arte con texto legible, no una captura de producto:
  // recortarla corta el titulo y las filas de agentes. `contain` la muestra
  // entera, sin recortar.
  mediaFit: MEDIA_FIT_CONTAIN,
  // Publicado: `0.2.0` en npm. Sin sello (ni `pre-release` ni `finished`).
  status: "active",
  links: [
    {
      label: linkLabelCode,
      kind: "code",
      url: "https://github.com/MaxGB23/gentle-pi-orca-status",
      external: true,
    },
    {
      // Sin `kind`: no es un demo ni un landing, y un kind desconocido cae al
      // icono generico de enlace externo (project-detail, `linkIcon`).
      label: { es: "Ver en npm", en: "View on npm" },
      url: "https://www.npmjs.com/package/gentle-pi-orca-status",
      external: true,
    },
    {
      label: { es: "Ver en la galería de pi", en: "View in the pi packages gallery" },
      url: "https://pi.dev/packages/gentle-pi-orca-status",
      external: true,
    },
  ],
  detail: {
    headline: {
      es: "Un evento de ciclo de vida no es un hecho sobre el trabajo pendiente",
      en: "A lifecycle event is not a fact about pending work",
    },
    summary: {
      es: "gentle-pi-orca-status es una extensión de pi que corrige la fila de agente que Orca pinta en cada panel. Orca valida un conjunto cerrado de cuatro estados —`working`, `blocked`, `waiting` y `done`— y Gentle Shell publicaba `done` en el momento en que terminaba un turno, aunque un subagente en segundo plano, un job o una espera de CI estuviera a punto de reanudar esa sesión: `agent_settled` significa que pi no va a continuar por su cuenta, no que no quede trabajo. La extensión envuelve `Terminal.setProgramStatus`, que es el único punto alcanzable porque ninguna API de plugin escribe el estado de una fila y el host expone el método solo en las fábricas de widgets `ui.*`; cuenta el trabajo pendiente de dos canales y publica `working` con el conteo cuando corresponde, conservando `app: gentle-shell` por construcción. No agrega un quinto estado, no persiste historial de jobs, no necesita demonio y no toca otra terminal.",
      // La copia ES no lleva pares `**`: el EN tampoco los inventa (docs/i18n.md:25).
      en: "gentle-pi-orca-status is a pi extension that corrects the agent row Orca paints in each pane. Orca validates a closed set of four states — `working`, `blocked`, `waiting` and `done` — and Gentle Shell published `done` the moment a turn ended, even when a background subagent, a job or a CI wait was about to resume that session: `agent_settled` means pi will not continue on its own, not that no work is left. The extension wraps `Terminal.setProgramStatus`, the single reachable seam because no plugin API method sets a row state and the host exposes the method only from the `ui.*` widget factories; it counts pending work from two channels and publishes `working` with the counts when it applies, keeping `app: gentle-shell` by construction. It adds no fifth state, persists no job history, needs no daemon and does not touch another terminal.",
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
          es: "estados de fila que Orca acepta: working, blocked, waiting y done",
          en: "row states Orca accepts: working, blocked, waiting and done",
        },
      },
      {
        value: {
          es: "97",
          en: "97",
        },
        label: {
          es: "tests en 7 suites, más un arnés de sesión real con 5 aserciones corrido dos veces",
          en: "tests across 7 suites, plus a real-session harness with 5 assertions run twice",
        },
      },
      {
        value: {
          es: "5 módulos",
          en: "5 modules",
        },
        label: {
          es: "690 líneas en `src/`, en TypeScript",
          en: "690 lines in `src/`, in TypeScript",
        },
      },
      {
        value: {
          es: "Cero",
          en: "Zero",
        },
        label: {
          es: "dependencias de runtime",
          en: "runtime dependencies",
        },
      },
    ],
    problem: {
      es: "Orca pinta la fila de agente de cada panel con uno de cuatro estados: `working`, `blocked`, `waiting` o `done`. Gentle Shell, corriendo sobre pi, publicaba `done` en el instante en que terminaba un turno, incluso cuando un subagente en segundo plano, un job o una espera de CI estaba a punto de reanudar esa sesión. Con una sola sesión es una molestia cosmética; con varias sesiones en paralelo es como se pierde el hilo: un `done` que a veces significa tal vez hecho no es un estado, es una suposición. La vista remota lo empeora, porque Orca Relay replica fielmente una fila equivocada al teléfono. La pregunta real no es si terminó el último turno sino si la sesión sigue trabajando, y la distancia entre las dos es un desajuste semántico: `agent_settled` es un evento de ciclo de vida y que no quede trabajo es un hecho sobre el mundo. Ese hueco es el defecto.",
      en: "Orca paints each pane's agent row with one of four states: `working`, `blocked`, `waiting` or `done`. Gentle Shell, running on pi, published `done` the instant a turn ended, even when a background subagent, a job or a CI wait was about to resume that session. With one session that is a cosmetic annoyance; with several sessions in parallel it is how you lose the thread: a `done` that sometimes means maybe done is not a status, it is a guess. The remote view makes it worse, because Orca Relay faithfully replicates a wrong row to the phone. The real question is not whether the last turn ended but whether the session is still working, and the gap between the two is a semantic mismatch: `agent_settled` is a lifecycle event, and no work being left is a fact about the world. That gap is the defect.",
    },
    role: [
      {
        es: "Leí las builds instaladas antes de escribir código —Orca 1.4.292, pi 1.8.0, gentle-pi 5.1.0— y descarté por evidencia las dos ideas que parecían obvias: un plugin de Orca, que no puede escribir el estado de una fila, y un envoltorio en `session_start`, que no recibe ningún objeto de terminal.",
        en: "Read the installed builds before writing any code — Orca 1.4.292, pi 1.8.0, gentle-pi 5.1.0 — and ruled out, on evidence, the two ideas that looked obvious: an Orca plugin, which cannot set a row state, and a wrapper on `session_start`, which is handed no terminal object.",
      },
      {
        es: "Diseñé la extensión alrededor de un solo punto de intercepción: un envoltorio en `Terminal.setProgramStatus` que copia solo `state` y `message` de la decisión, para que un decisor defectuoso no pueda corromper la identidad del panel ni por construcción.",
        en: "Designed the extension around a single interception point: a wrapper on `Terminal.setProgramStatus` that copies only `state` and `message` from the decision, so a buggy decider is structurally unable to corrupt the pane identity.",
      },
      {
        es: "Separé la regla en cuatro módulos con un trabajo cada uno —el punto de intercepción, el rollup de contadores, la tabla de precedencia pura y el wiring de los dos canales— y le inyecté el publicador, para que un revert quede observable en un test sin temporizador, sin canal y sin terminal.",
        en: "Split the rule into four modules with one job each — the seam, the counter rollup, the pure precedence table and the wiring of the two channels — and injected the publisher, so a revert is observable in a test with no timer, no channel and no terminal.",
      },
      {
        es: "Construí la verificación sobre Orca real: un lector de solo lectura de su base SQLite de estados sobre una copia tomada con su `-wal` y su `-shm`, una extensión sonda que registra cada `setProgramStatus`, y un arnés de sesión real de pi con cinco aserciones corridas dos veces, que encontró un defecto bloqueante que 97 tests no veían.",
        en: "Built verification on real Orca: a read-only reader of its status SQLite database over a snapshot copy taken with its `-wal` and `-shm`, a probe extension that logs every `setProgramStatus`, and a real pi session harness with five assertions run twice, which caught a shipping-blocking defect that 97 tests did not see.",
      },
      {
        es: "Llevé la publicación a una cadena sin tokens de larga vida: el CI solo encola candidatos con `npm stage publish` por OIDC, verifica el tag contra la versión del manifiesto y el conjunto empaquetado de ocho archivos, y una persona revisa y aprueba con 2FA.",
        en: "Moved publishing to a chain with no long-lived tokens: CI only stages candidates with `npm stage publish` through OIDC, checks the tag against the manifest version and the packed set of eight files, and a human reviews and approves under 2FA.",
      },
    ],
    solution: [
      {
        // Cada `**Label**` abre y cierra aqui, igual que en el ES.
        es: "**Un solo punto de intercepción** — `Terminal.setProgramStatus` envuelto por la extensión. Orca valida un conjunto cerrado de cuatro estados, ninguna API de plugin escribe la fila y el reporte OSC 7501 que ya emite pi es lo único que la escribe: la extensión corrige ahí, sin protocolo privado, sin parchear el host y sin demonio.",
        en: "**One interception point** — `Terminal.setProgramStatus` wrapped by the extension. Orca validates a closed set of four states, no plugin API writes the row and the OSC 7501 report pi already emits is the only thing that does: the extension corrects there, with no private protocol, no patched host and no daemon.",
      },
      {
        es: "**La procedencia decide el revert** — la regla recuerda que escribió ella el estado publicado, en vez de comparar valores: un estado del host idéntico limpia esa memoria y gana, así que un `working` legítimo no se confunde con una corrección propia. Cuatro guardas sostienen el revert: revertir solo lo que escribió la extensión, nunca un `error` genuino, siempre a través del punto de intercepción y nada cuando la fila nunca se corrigió.",
        en: "**Provenance decides the revert** — the rule remembers that it wrote the published status instead of comparing values: an identical host status clears that memory and wins, so a legitimate `working` is never mistaken for our own correction. Four guards make the revert safe: revert only what the extension wrote, never a genuine `error`, always through the seam, and nothing when the row was never corrected.",
      },
      {
        es: "**Contadores, no booleanos** — el rollup cuenta el trabajo pendiente de los dos canales con parseo defensivo: un payload malo no cambia nada. Ambos canales se desuscriben en cualquier ruta de salida, y el estado que la extensión publica lleva el conteo en el mensaje de la fila.",
        en: "**Counters, not booleans** — the rollup counts pending work from the two channels with defensive parsing: one bad payload changes nothing. Both channels are unsubscribed on any exit path, and the status the extension publishes carries the counts in the row's message.",
      },
      {
        es: "**Verificación observable, no capturas de pantalla** — Orca escribe el estado de cada agente en su propia base SQLite, así que RED es una fila con `state: \"done\"` y un subagente todavía corriendo, y GREEN es un estado no terminal con `agentType: \"gentle-shell\"` intacto. La base prueba lo que Orca guardó; la extensión sonda prueba lo que recibió la terminal.",
        en: "**Observable verification, not screenshots** — Orca writes every agent status into its own SQLite database, so RED is a row with `state: \"done\"` and a subagent still running, and GREEN is a non-terminal state with `agentType: \"gentle-shell\"` intact. The database proves what Orca stored; the probe extension proves what the terminal received.",
      },
      {
        es: "**Publicación sin credenciales permanentes** — el workflow de release solo encola candidatos, comprueba que el tag iguale la versión del manifiesto, verifica el conjunto empaquetado de ocho archivos y elige el dist-tag; no tiene token de npm y una persona aprueba bajo 2FA. La release `0.2.0` salió por esa cadena el 2026-12-16 y `0.1.0` se publicó el 2026-12-15.",
        en: "**Publishing with no permanent credentials** — the release workflow only stages candidates, checks that the tag equals the manifest version, verifies the packed set of eight files and picks the dist-tag; it holds no npm token and a human approves under 2FA. Release `0.2.0` shipped through that chain on 2026-12-16 and `0.1.0` was published on 2026-12-15.",
      },
      {
        es: "**Lo que deliberadamente no hace** — no agrega un quinto estado, no escribe un estado directamente, no persiste historial de jobs, no requiere demonio y no toca otra terminal. El piso de `gentle-pi` `5.1.0` se declara pero no se puede imponer, porque pi no instala peers: un host con una versión anterior carga como un no-op silencioso, y el README lo dice.",
        en: "**What it deliberately does not do** — it adds no fifth state, sets no state directly, persists no job history, requires no daemon and touches no other terminal. The `gentle-pi` floor of `5.1.0` is declared but cannot be enforced, because pi does not install peers: a host with an older version loads as a silent no-op, and the README says so.",
      },
    ],
    stack: [
      {
        es: "Entorno: pi sobre gentle-shell",
        en: "Runtime: pi on gentle-shell",
      },
      {
        es: "Lenguaje: TypeScript",
        en: "Language: TypeScript",
      },
      {
        es: "Dependencias de runtime: 0",
        en: "Runtime dependencies: 0",
      },
      {
        es: "Licencia: MIT",
        en: "License: MIT",
      },
      {
        es: "Distribución: npm `gentle-pi-orca-status` `0.2.0`",
        en: "Distribution: npm `gentle-pi-orca-status` `0.2.0`",
      },
      {
        es: "Superficie: extensión de pi para la fila de agente de Orca",
        en: "Surface: pi extension for the Orca agent row",
      },
      {
        es: "Instalación: `gentle-shell install gentle-pi-orca-status`",
        en: "Install: `gentle-shell install gentle-pi-orca-status`",
      },
      {
        es: "CI: 5 jobs en Ubuntu, Windows y macOS (arm64) sobre Node 22/24",
        en: "CI: 5 jobs on Ubuntu, Windows and macOS (arm64) on Node 22/24",
      },
    ],
    // Cuatro artes propias colocadas para esta ficha (T4/T12): el diagrama de
    // arquitectura, el panel de estados, el flujo de estados y el tablero del
    // ecosistema. Ninguna se reusa de otra ficha (S7).
    gallery: [
      {
        src: "/images/projects/gentle-pi-orca-status/architecture.jpg",
        alt: {
          es: "Diagrama \"How it works\": gentle-shell como entrada y disparadores, el Orca Status Daemon en el centro y el panel de monitoreo de agentes con los estados working, done, blocked y waiting",
          en: "Diagram titled \"How it works\": gentle-shell as the entry point and triggers, the Orca Status Daemon in the center and the agent monitoring panel with the states working, done, blocked and waiting",
        },
      },
      {
        src: "/images/projects/gentle-pi-orca-status/status-board.jpg",
        alt: {
          es: "Ventana oscura con cuatro agentes en estados working, done, blocked y waiting junto a la rosa de neón",
          en: "Dark window with four agents in the states working, done, blocked and waiting next to the neon rose",
        },
      },
      {
        src: "/images/projects/gentle-pi-orca-status/status-flow-neon.jpg",
        alt: {
          es: "Rosa de neón isométrica sobre un chip con líneas hacia las cinco tarjetas de estado: working, done, blocked, waiting e idle",
          en: "Isometric neon rose on a chip with lines running to the five status cards: working, done, blocked, waiting and idle",
        },
      },
      {
        src: "/images/projects/gentle-pi-orca-status/ecosystem-board.jpg",
        alt: {
          es: "Rosa de neón junto al logotipo de gentle-shell y un panel con cuatro agentes en estados working, done, blocked y waiting",
          en: "Neon rose next to the gentle-shell logotype and a panel with four agents in the states working, done, blocked and waiting",
        },
      },
    ],
    cta: {
      es: "¿Tu fila de estado dice que la sesión terminó mientras todavía queda trabajo que la va a reanudar?",
      en: "Does your status row say the session finished while work that will resume it is still pending?",
    },
  },
  // Topologia real tomada de la seccion de arquitectura del MD: extension de
  // pi para gentle-shell; dos canales de trabajo pendiente, cuatro modulos, la
  // procedencia del revert y la cadena de salida hasta la fila de Orca.
  architecture: {
    name: {
      es: "Orca Status for Gentle Shell",
      en: "Orca Status for Gentle Shell",
    },
    description: {
      es: "Extensión de pi para gentle-shell: un solo punto de intercepción, sin demonio, sin protocolo privado y sin parchear el host",
      en: "pi extension for gentle-shell: one interception point, no daemon, no private protocol and no host patching",
    },
    children: [
      {
        name: {
          es: "Canales de trabajo pendiente",
          en: "Pending-work channels",
        },
        description: {
          es: "Dos fuentes que siguen vivas cuando un turno termina: subagentes, jobs y esperas de CI",
          en: "Two sources still alive when a turn ends: subagents, jobs and CI waits",
        },
        children: [
          {
            name: {
              es: "Canal `herdr:busy`",
              en: "`herdr:busy` channel",
            },
            description: {
              es: "Subagentes en segundo plano",
              en: "Background subagents",
            },
          },
          {
            name: {
              es: "Canal `gentle-ai:jobs-sidebar`",
              en: "`gentle-ai:jobs-sidebar` channel",
            },
            description: {
              es: "Jobs y esperas de CI",
              en: "Jobs and CI waits",
            },
          },
        ],
      },
      {
        name: {
          es: "Cuatro módulos",
          en: "Four modules",
        },
        description: {
          es: "Cuatro responsabilidades separadas con un publicador inyectado",
          en: "Four separate responsibilities with an injected publisher",
        },
        children: [
          {
            name: {
              es: "Seam (envuelve `setProgramStatus`)",
              en: "Seam (wraps `setProgramStatus`)",
            },
            description: {
              es: "Copia solo `state` y `message`: `app` y `kind` vienen del estado entrante",
              en: "Copies only `state` and `message`: `app` and `kind` come from the incoming status",
            },
          },
          {
            name: {
              es: "Rollup (cuenta el trabajo pendiente)",
              en: "Rollup (counts pending work)",
            },
            description: {
              es: "Contadores con parseo defensivo: un payload malo no cambia nada",
              en: "Counters with defensive parsing: one bad payload changes nothing",
            },
          },
          {
            name: {
              es: "Rule (tabla de precedencia pura)",
              en: "Rule (pure precedence table)",
            },
            description: {
              es: "Decisión pura con publicador inyectado: sin temporizador, sin canal y sin terminal",
              en: "Pure decision function with an injected publisher: no timer, no channel and no terminal",
            },
          },
          {
            name: {
              es: "Wiring (suscripción a los dos canales)",
              en: "Wiring (subscribes to the two channels)",
            },
            description: {
              es: "Ambos canales se desuscriben en cualquier ruta de salida",
              en: "Both channels are unsubscribed on any exit path",
            },
          },
        ],
      },
      {
        name: {
          es: "Procedencia del revert",
          en: "Revert provenance",
        },
        description: {
          es: "La regla recuerda que ella escribió el estado publicado; no compara valores",
          en: "The rule remembers that it wrote the published status; it does not compare values",
        },
        children: [
          {
            name: {
              es: "Revertir solo lo que escribió la extensión",
              en: "Revert only what the extension wrote",
            },
          },
          {
            name: {
              es: "Nunca un `error` genuino",
              en: "Never a genuine `error`",
            },
          },
          {
            name: {
              es: "Siempre a través del punto de intercepción",
              en: "Always through the interception point",
            },
          },
          {
            name: {
              es: "Nada si la fila nunca se corrigió",
              en: "Nothing when the row was never corrected",
            },
          },
        ],
      },
      {
        name: {
          es: "Cadena de salida",
          en: "Output chain",
        },
        description: {
          es: "Del reporte OSC 7501 que ya emite pi hasta la fila que Orca guarda en su base SQLite",
          en: "From the OSC 7501 report pi already emits to the row Orca stores in its SQLite database",
        },
        children: [
          {
            name: {
              es: "`Terminal.setProgramStatus` (reporte OSC 7501)",
              en: "`Terminal.setProgramStatus` (OSC 7501 report)",
            },
            description: {
              es: "El host emite el estado con `app` y `kind` intactos",
              en: "The host emits the status with `app` and `kind` intact",
            },
          },
          {
            name: {
              es: "PTY del panel de Orca",
              en: "PTY of the Orca pane",
            },
            description: {
              es: "El panel recibe el reporte OSC 7501 en su terminal",
              en: "The pane receives the OSC 7501 report in its terminal",
            },
          },
          {
            name: {
              es: "Fila de agente en Orca",
              en: "Agent row in Orca",
            },
            description: {
              es: "Orca pinta `working` con el conteo mientras queda trabajo pendiente, en vez de `done`",
              en: "Orca paints `working` with the count while work is pending, instead of `done`",
            },
          },
        ],
      },
    ],
  },
};
