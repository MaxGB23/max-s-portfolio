// Ficha `funky-secure` en el shape bilingue `ProjectL`.
//
// FUENTE: docs/projects/candidatos/portfolio-funky-secure.md (producto,
// reglas, arquitectura y filosofia) y portfolio-npm-launch-secure.md (0.16.1
// publicada el 2026-12-16 y su cadena de publicacion). Toda cifra, version,
// fecha, URL y licencia sale de esos dos documentos (S9).
//
// `funky-secure@0.16.1` esta publicado y `latest` en npm desde el 2026-12-16,
// asi que `status` vuelve al default explicitado (`active`) y no lleva sello de
// `pre-release`.
//
// SIN `home` (S2): secure vive en el catalogo y no en la home. `lineage` se
// mantiene en `funky-ai` (S8). La media es un diagrama propio de esta ficha,
// no una captura reusada del hub (S7).

import { MEDIA_FIT_CONTAIN, linkLabelCode, type ProjectL } from "./types";

export const funkySecure: ProjectL = {
  id: "funky-secure",
  title: {
    // Nombre propio del producto en Title Case, dos palabras y sin guion para
    // el split de acento del detalle (RFC catalog-titles-graphs).
    es: "Funky Secure",
    en: "Funky Secure",
  },
  category: {
    // Categoria propia: no hereda "AI Engineering" porque el producto cuida la
    // cadena de suministro de dependencias, no el flujo de IA.
    es: "Dev Tools / Seguridad de la cadena de suministro",
    en: "Dev Tools / Supply Chain Security",
  },
  hook: {
    es: "CLI que audita e inicializa la postura de supply chain de un repositorio Node/pnpm: trece reglas estáticas, un veredicto y un plan ejecutable; no instala, no usa la red y no escribe salvo que se lo pidan.",
    en: "CLI that audits and initializes the supply-chain posture of a Node/pnpm repository: thirteen static rules, a verdict and an executable plan; it does not install, does not use the network and writes nothing unless asked.",
  },
  metric: {
    es: "13 reglas · veredicto · plan ejecutable",
    en: "13 rules · verdict · executable plan",
  },
  // Stack names: no se traducen.
  tags: ["Node.js", "TypeScript", "CLI", "pnpm"],
  image: "/images/projects/funky-secure/main.jpg",
  imageAlt: {
    es: "Diagrama del auditor de supply chain de funky-secure: las fuentes que lee, las trece reglas estáticas, el veredicto y el plan de hallazgos",
    en: "Diagram of the funky-secure supply-chain auditor: the sources it reads, the thirteen static rules, the verdict and the findings plan",
  },
  // La media es un diagrama con texto legible, no una captura: recortarla corta
  // el titulo a mitad de palabra. `contain` la muestra entera, sin recortar.
  mediaFit: MEDIA_FIT_CONTAIN,
  // Publicado: `funky-secure@0.16.1` es `latest` en npm desde el 2026-12-16.
  status: "active",
  lineage: "funky-ai",
  links: [
    {
      label: linkLabelCode,
      kind: "code",
      url: "https://github.com/MaxGB23/funky-secure",
      external: true,
    },
    {
      // Sin `kind`: no es un demo ni un landing, y un kind desconocido cae al
      // icono generico de enlace externo (project-detail, `linkIcon`).
      label: { es: "Ver en npm", en: "View on npm" },
      url: "https://www.npmjs.com/package/funky-secure",
      external: true,
    },
  ],
  detail: {
    headline: {
      es: "La seguridad se demuestra con lo que es imposible hacer",
      en: "Security is proven by what is impossible to do",
    },
    summary: {
      es: "funky-secure es un auditor de supply chain para repositorios Node: trece reglas estáticas que responden una sola pregunta — ¿este repositorio y la máquina que lo construye están configurados como decidimos, y si no, qué hago exactamente ahora? Cada regla es una función pura sobre hechos recolectados; un dato faltante degrada a `skip`, nunca a `pass`. El CLI no instala, no consulta la red, no resuelve versiones y no escribe durante un scan. Los siete comandos son `start`, `scan`, `init`, `pin`, `migrate`, `explain` y `skill`; `init`, `pin` y `migrate` solo escriben al repositorio con `--apply` después de mostrar un plan, y `skill --install` es la única escritura externa. La publicación también es parte del producto: el pipeline solo puede encolar un candidato y un humano con 2FA revisa el tarball y aprueba. La release `0.16.1` se publicó el 2026-12-16 y es `latest` en npm.",
      // La copia ES no lleva pares `**`: el EN tampoco los inventa (docs/i18n.md:25).
      en: "funky-secure is a supply-chain auditor for Node repositories: thirteen static rules that answer a single question — are this repository and the machine that builds it configured the way we decided, and if not, what exactly do I do now? Each rule is a pure function over collected facts; a missing fact degrades to `skip`, never to `pass`. The CLI does not install, does not query the network, does not resolve versions and does not write during a scan. The seven commands are `start`, `scan`, `init`, `pin`, `migrate`, `explain` and `skill`; `init`, `pin` and `migrate` only write to the repository with `--apply` after showing a plan, and `skill --install` is the only external write. Publishing is part of the product too: the pipeline can only enqueue a candidate and a human with 2FA reviews the tarball and approves. Release `0.16.1` was published on 2026-12-16 and is `latest` on npm.",
    },
    // metrics[0] = metrica RAIZ del detail (nodo raiz de la topologia).
    metrics: [
      {
        value: {
          es: "13 reglas",
          en: "13 rules",
        },
        label: {
          es: "estáticas, cada una atada a un ataque concreto",
          en: "static, each tied to a concrete attack",
        },
      },
      {
        value: {
          es: ">1.170",
          en: ">1,170",
        },
        label: {
          es: "commits medidos contra el repositorio",
          en: "commits measured against the repository",
        },
      },
      {
        value: {
          es: "1.223",
          en: "1,223",
        },
        label: {
          es: "casos pasan en la última corrida completa (9 omitidos, 0 fallan)",
          en: "cases pass in the last full run (9 skipped, 0 fail)",
        },
      },
      {
        value: {
          es: "83 archivos",
          en: "83 files",
        },
        label: {
          es: "en el artefacto medido de la 0.16.0: 410.304 B empaquetados / 1.032.303 B desempaquetados",
          en: "in the measured 0.16.0 artifact: 410,304 B packed / 1,032,303 B unpacked",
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
      {
        value: {
          es: "10 repositorios",
          en: "10 repositories",
        },
        label: {
          es: "reales clonados y escaneados sin tocar un byte",
          en: "real ones cloned and scanned without touching a byte",
        },
      },
    ],
    problem: {
      es: "La cadena de suministro ya no se rompe solo en el código que escribimos: se rompe en la configuración que decide qué código corre, con qué permisos y desde dónde. Hay tres maneras de entrar. La ruta de instalación: un gusano como Shai-Hulud comprometió cuentas de npm y llegó a más de 500 paquetes afectados reportados por CISA en septiembre de 2025; `npm audit` mira demasiado tarde, cuando el script de lifecycle ya se ejecutó. La ruta del pipeline: la campaña Megalodon empujó workflows maliciosos a más de 5.500 repositorios en menos de seis horas en mayo de 2026. Y la credencial robada: una página de phishing cosechó el login de un mantenedor de npm y publicó 18 paquetes, entre ellos `chalk`, `debug` y `ansi-styles`. En la era de la IA el volumen de dependencias, workflows y cambios generados por agentes crece más rápido que la revisión humana, y una defensa que nadie verifica deja de funcionar en silencio.",
      en: "The software supply chain no longer breaks only in the code we write: it breaks in the configuration that decides which code runs, with which permissions and from where. There are three ways in. The install route: a worm like Shai-Hulud compromised npm accounts and reached more than 500 affected packages reported by CISA in September 2025; `npm audit` looks too late, once the lifecycle script has already run. The pipeline route: the Megalodon campaign pushed malicious workflows to more than 5,500 repositories in under six hours in May 2026. And the stolen credential: a phishing page harvested an npm maintainer's login and published 18 packages, including `chalk`, `debug` and `ansi-styles`. In the age of AI the volume of dependencies, workflows and agent-generated changes grows faster than human review, and a defense nobody verifies silently stops working.",
    },
    role: [
      {
        es: "Escribí el auditor con una arquitectura de cuatro capas en una sola dirección —targets, collectors, reglas puras y reporte— y el catálogo de trece reglas como única fuente de verdad.",
        en: "Wrote the auditor with a four-layer architecture in one direction —targets, collectors, pure rules and reporting— and the thirteen-rule catalog as the single source of truth.",
      },
      {
        es: "Implementé el contrato JSON determinista (orden fijo scope, target, rule, path y line; NFC y sin timestamp por defecto) y los cuatro códigos de salida para personas, CI y agentes.",
        en: "Implemented the deterministic JSON contract (fixed order scope, target, rule, path and line; NFC and no timestamp by default) and the four exit codes for people, CI and agents.",
      },
      {
        es: "Construí la cadena de publicación que solo encola: trusted publisher solo para `npm stage publish`, `id-token: write` en un único workflow y cero tokens, secretos o `.npmrc`.",
        en: "Built the stage-only publishing chain: trusted publisher limited to `npm stage publish`, `id-token: write` in a single workflow and zero tokens, secrets or `.npmrc`.",
      },
      {
        es: "Llevé la verificación al producto: seis fixtures golden byte a byte con su gate de drift, el contrato de documentación de 22 casos, pruebas de efecto con hash del árbol antes y después, mutaciones y `pack-smoke.js` instalando el tarball en un consumidor vacío.",
        en: "Brought verification into the product: six byte-for-byte golden fixtures with their drift gate, the 22-case documentation contract, effect tests with tree hashes before and after, mutations and `pack-smoke.js` installing the tarball in an empty consumer.",
      },
      {
        es: "Convertí cada fallo de publicación en un test, un guard o una regla del runbook: el reporte que falló tras stagear, el `E401` de un paquete inexistente, las 24 horas del registro, `npm pack --json` de npm 12, `ignore-scripts=true` saltando el gate y el `drift` verde tapando un `ci` rojo.",
        en: "Turned every publishing failure into a test, a guard or a runbook rule: the report that failed after staging, the `E401` from a nonexistent package, the registry's 24-hour wait, npm 12's `npm pack --json`, `ignore-scripts=true` skipping the gate and a green `drift` hiding a red `ci`.",
      },
    ],
    solution: [
      {
        // Cada `**Label**` abre y cierra aqui, igual que en el ES.
        es: "**Trece reglas estáticas** — cada regla es una función pura sobre hechos recolectados; ninguna lee los hallazgos de otra, ninguna hace I/O y ninguna convierte una ausencia en `PASS`: un dato faltante degrada a `skip`. El catálogo cubre `package-manager-pin`, `lockfile-committed`, `foreign-lockfile`, `quarantine`, `exact-versions`, `env-not-tracked`, `sensitive-ignored`, `actions-pinned-sha`, `no-bot-auto-merge`, `ci-no-safety-overrides`, `pull-request-target`, `workflow-permissions` y `workflow-run-artifact`.",
        en: "**Thirteen static rules** — each rule is a pure function over collected facts; none reads another's findings, none does I/O and none turns an absence of data into a `PASS`: a missing fact degrades to `skip`. The catalog covers `package-manager-pin`, `lockfile-committed`, `foreign-lockfile`, `quarantine`, `exact-versions`, `env-not-tracked`, `sensitive-ignored`, `actions-pinned-sha`, `no-bot-auto-merge`, `ci-no-safety-overrides`, `pull-request-target`, `workflow-permissions` and `workflow-run-artifact`.",
      },
      {
        es: "**Se niega a ser instalador, red o escritura silenciosa** — ningún comando ejecuta `pnpm install`, un lifecycle script ni un build; no consulta la red, no resuelve versiones, no tiene estado, caché, base de datos, `.funky/` ni daemon. Solo `init --apply`, `pin --apply` y `migrate --apply` escriben en el repositorio, después de mostrar un plan y sin pisar un conflicto; `skill --install` es la única escritura externa y un scan nunca escribe.",
        en: "**Refuses to be an installer, a network client or a silent writer** — no command runs `pnpm install`, a lifecycle script or a build; it does not query the network, does not resolve versions and has no state, cache, database, `.funky/` or daemon. Only `init --apply`, `pin --apply` and `migrate --apply` write to the repository, after showing a plan and without overwriting a conflict; `skill --install` is the only external write and a scan never writes.",
      },
      {
        es: "**Siete comandos y un contrato para personas, CI y agentes** — `start`, `scan`, `init`, `pin`, `migrate`, `explain` y `skill`; `explain <regla>` imprime fricción, severidad, pregunta, detección, evidencia, remediación, límites y página. El JSON versionado y determinista ordena por scope, target, rule, path y line, usa NFC y no lleva timestamp por defecto; los códigos de salida son `0`, `1`, `2` y `3`, y `--require-verified` convierte un `skip` en fallo cuando el consumidor lo decide.",
        en: "**Seven commands and a contract for people, CI and agents** — `start`, `scan`, `init`, `pin`, `migrate`, `explain` and `skill`; `explain <rule>` prints friction, severity, question, detection, evidence, remediation, limits and page. The versioned, deterministic JSON orders by scope, target, rule, path and line, uses NFC and carries no timestamp by default; exit codes are `0`, `1`, `2` and `3`, and `--require-verified` turns a `skip` into a failure when the consumer decides so.",
      },
      {
        es: "**La publicación es parte del producto** — el trusted publisher solo concede `npm stage publish`, el CI encola un candidato y un humano con 2FA revisa el tarball y aprueba. El workflow fija `npm@11.21.3` y un `drift` nocturno corre con `npm@latest` y `pnpm@latest`; `prepublishOnly` ejecuta la suite, self-scan con `--fail-on warn`, `release-guard.js`, `pack-guard.js` con techos medidos y `pack-smoke.js`.",
        en: "**Publishing is part of the product** — the trusted publisher only grants `npm stage publish`, CI enqueues a candidate and a human with 2FA reviews the tarball and approves. The workflow pins `npm@11.21.3` and a nightly `drift` runs with `npm@latest` and `pnpm@latest`; `prepublishOnly` runs the suite, self-scan with `--fail-on warn`, `release-guard.js`, `pack-guard.js` with measured caps and `pack-smoke.js`.",
      },
      {
        es: "**Evidencia medida y fallos públicos** — diez repositorios reales clonados y escaneados con hash del árbol antes y después; 6.411 archivos en 0,38 s y 79 MB de RSS; 206 rangos flotantes en `shadcn-ui/ui` con cero desincronizaciones sobre 245 especificadores; 121 archivos de workflow medidos, con tres workflows reales fallando. Tres rondas de campo a ciegas (11 sesiones) y una ronda adversaria de 19 directorios y 80 comandos encontraron siete defectos que se volvieron RFC 0027; la procedencia prueba origen y build, no que el código sea seguro.",
        en: "**Measured evidence and public failures** — ten real repositories cloned and scanned with tree hashes before and after; 6,411 files in 0.38 s and 79 MB of RSS; 206 floating ranges in `shadcn-ui/ui` with zero desynchronizations over 245 specifiers; 121 workflow files measured, with three real workflows failing. Three blind field rounds (11 sessions) and an adversarial round of 19 directories and 80 commands found seven defects that became RFC 0027; provenance proves origin and build, not that the code is secure.",
      },
    ],
    stack: [
      {
        es: "Entorno de ejecución: Node.js 22+",
        en: "Runtime: Node.js 22+",
      },
      {
        es: "Lenguaje: TypeScript",
        en: "Language: TypeScript",
      },
      {
        es: "Gestor de paquetes: pnpm",
        en: "Package manager: pnpm",
      },
      {
        es: "Dependencias de runtime: 0",
        en: "Runtime dependencies: 0",
      },
      {
        es: "Dependencias de desarrollo: 0",
        en: "Development dependencies: 0",
      },
      {
        es: "Licencia: MIT",
        en: "License: MIT",
      },
      {
        es: "Superficie: CLI sin interfaz gráfica",
        en: "Surface: CLI with no graphical interface",
      },
      {
        es: "Contrato: JSON versionado y determinista con cuatro códigos de salida",
        en: "Contract: versioned, deterministic JSON with four exit codes",
      },
    ],
    // Sin captura propia todavia: el fallback de la ficha es render-safe.
    gallery: [],
    cta: {
      es: "¿Tu repositorio y la máquina que lo construye están configurados como decidiste, y si no, qué haces exactamente ahora?",
      en: "Are your repository and the machine that builds it configured the way you decided, and if not, what exactly do you do now?",
    },
  },
  // Topologia de la seccion "Ingenieria" del MD: cuatro capas en una sola
  // direccion, targets -> collectors -> reglas puras -> reporte/render.
  // Los hijos de cada capa salen del contrato de reglas y salida del doc.
  architecture: {
    name: {
      es: "Funky Secure",
      en: "Funky Secure",
    },
    description: {
      es: "Cuatro capas en una sola dirección: targets → collectors → reglas puras → reporte/render. El catálogo de reglas es la única fuente de verdad y ninguna regla hace I/O.",
      en: "Four layers in one direction only: targets → collectors → pure rules → report/render. The rule catalog is the single source of truth and no rule does I/O.",
    },
    children: [
      {
        name: {
          es: "targets",
          en: "targets",
        },
        description: {
          es: "Lo que el scan lee en solo lectura, sin instalar ni consultar la red",
          en: "What the scan reads read-only, without installing or querying the network",
        },
        children: [
          {
            name: {
              es: "Manifiesto y lockfile",
              en: "Manifest and lockfile",
            },
          },
          {
            name: {
              es: "Workflows y permisos de CI",
              en: "Workflows and CI permissions",
            },
          },
          {
            name: {
              es: "Entorno, `.npmrc` y archivos sensibles",
              en: "Environment, `.npmrc` and sensitive files",
            },
          },
        ],
      },
      {
        name: {
          es: "collectors",
          en: "collectors",
        },
        description: {
          es: "Recolectan los hechos que consumen las reglas puras",
          en: "Collect the facts consumed by the pure rules",
        },
        children: [
          {
            name: {
              es: "Recolección de solo lectura, sin red ni escritura",
              en: "Read-only collection, no network and no writes",
            },
          },
          {
            name: {
              es: "Un dato faltante degrada a `skip`, nunca a `PASS`",
              en: "A missing fact degrades to `skip`, never to `PASS`",
            },
          },
        ],
      },
      {
        name: {
          es: "reglas puras",
          en: "pure rules",
        },
        description: {
          es: "Trece reglas estáticas, cada una función pura sobre los hechos recolectados",
          en: "Thirteen static rules, each a pure function over the collected facts",
        },
        children: [
          {
            name: {
              es: "Cero I/O y ninguna regla lee hallazgos de otra",
              en: "Zero I/O and no rule reads another's findings",
            },
          },
          {
            name: {
              es: "`explain <regla>` imprime fricción, evidencia y remediación",
              en: "`explain <rule>` prints friction, evidence and remediation",
            },
          },
        ],
      },
      {
        name: {
          es: "reporte/render",
          en: "report/render",
        },
        description: {
          es: "JSON determinista y salida humana por columnas; el color solo vive en TTY",
          en: "Deterministic JSON and human column output; color only lives in TTY",
        },
        children: [
          {
            name: {
              es: "Orden fijo scope → target → rule → path → line",
              en: "Fixed order scope → target → rule → path → line",
            },
          },
          {
            name: {
              es: "NFC y sin timestamp por defecto",
              en: "NFC and no timestamp by default",
            },
          },
          {
            name: {
              es: "Cuatro códigos de salida: 0, 1, 2 y 3",
              en: "Four exit codes: 0, 1, 2 and 3",
            },
          },
        ],
      },
    ],
  },
};
