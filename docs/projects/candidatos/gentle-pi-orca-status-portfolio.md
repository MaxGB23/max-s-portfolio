# Case study: Orca Status for Gentle Shell

**A one-person, evidence-first package that fixes a terminal status row — and the engineering
discipline built around it.**

`gentle-pi-orca-status` · npm `0.2.0` · MIT · TypeScript · zero runtime dependencies

---

## Snapshot

| | |
|---|---|
| **What it is** | A [pi](https://github.com/earendil-works/pi) extension that makes Orca's per-pane agent row tell the truth while background work is still pending |
| **Problem owner** | Me. I run several agent sessions in parallel and could not tell which pane still had work coming |
| **Published** | npm `0.2.0`, staged publish approved by a human under 2FA; `0.1.0` shipped 2026-12-15 |
| **Code** | `src/` 690 lines across 5 modules, TypeScript, no runtime dependencies |
| **Tests** | 97 tests, 7 suites, 1523 lines; plus a real-session harness with 5 assertions run twice |
| **Docs** | 5 reference documents plus a 193-line claim audit with 62 verdicts |
| **Process record** | 6 ODD task ledgers (1343 lines), 13 recorded decisions, 3 blind-judge checkpoints |
| **Repository history** | 122 commits in 11 days, 14 issues, 12 pull requests, 2 release tags |
| **CI** | 5 jobs: Ubuntu, Windows and macOS (arm64) on Node 22/24, typecheck + tests + a sensitive-data scan |
| **Install** | `gentle-shell install gentle-pi-orca-status` |

---

## 1. The problem

Orca paints a pane's agent row with one of four states: `working`, `blocked`, `waiting`, `done`.

Gentle Shell, running on pi, published `done` the moment a turn ended — **even when a background
subagent, a background job or a CI wait was about to resume that session.**

With one session that is a cosmetic annoyance. With several sessions in parallel it is how you lose
the thread: `done` that sometimes means *maybe done* is not a status, it is a guess. The remote view
made it worse, because Orca Relay faithfully replicates a wrong row to my phone.

> The real question a user has is not "did the last turn end". It is **"is this session still
> working?"**

That distinction is the whole product: **pi's `agent_settled` means "pi will not continue on its
own". It does not mean "no work is left".** One is a lifecycle event; the other is a fact about the
world. The gap between them is the defect.

## 2. Constraints that shaped the design

I read the installed builds before writing any code — Orca 1.4.292, pi 1.8.0, gentle-pi 5.1.0 — and
these are the facts that survived verification:

- **Orca validates a closed set of four row states.** No fifth state exists, so "working but with a
  child running" cannot be expressed as a new state. It has to be the `working` state, carrying a
  message.
- **No plugin API method sets a row state.** The host exposes 18 methods; the only one touching
  agents is the read-only `agents.list`. An "Orca plugin" was therefore never an option.
- **Rows are written only by the OSC 7501 report already emitted by pi.** Public, already parsed by
  Orca, no private protocol, no daemon.
- **`Terminal.setProgramStatus` is the single seam**, and it is reachable only from one of the five
  `ui.*` widget factories — never from `session_start`, which is where a naive extension would try.
- **Ordering is deterministic, not racy.** pi awaits the extension runner before emitting to the
  public bus, so a correction published *on* `agent_settled` is always overwritten by pi's own
  `done`. Only a wrapper at the seam wins. This single fact decided the architecture.

## 3. What it does

| Situation | Row without the package | Row with it |
|---|---|---|
| Turn ends, background subagent still running | `done` | `working` + "1 subagent" |
| Turn ends, background job or CI wait running | `done` | `working` + "1 job" |
| Host publishes `working` mid-turn with work pending | `working` + session name | `working` + counts |
| A permission dialog is open | `blocked` | unchanged |
| Turn ends, nothing pending | `done` | `done` (unchanged) |
| The turn failed | `done` + failure outcome | unchanged (never suppressed) |

The row answers the question you actually have. And because Orca renders it, the phone view is
correct too.

**What it deliberately does not do:** add a fifth state, set a state directly, persist job history,
require a daemon, touch another terminal, or change the pane's identity (`app: gentle-shell` must
survive — it is what makes Orca render the row as a gentle-shell agent at all).

## 4. Architecture: one interception point, no new machinery

```mermaid
flowchart LR
  subgraph proc["pi / gentle-shell process"]
    H["herdr:busy<br/>(subagents)"] --> E[gentle-pi-orca-status]
    J["gentle-ai:jobs-sidebar<br/>(jobs, CI waits)"] --> E
    E -->|"wrap, then correct"| S["Terminal.setProgramStatus"]
  end
  S -->|"OSC 7501"| T[PTY] --> O[Orca] --> D[(row)]
```

Four small modules, each with one job:

| Module | Responsibility | Notable constraint it encodes |
|---|---|---|
| **Seam** | Wrap `setProgramStatus` | Copies **only** `state` and `message` from a decision; `app`, `kind` and future fields come from the incoming status *by construction*. A buggy decider is structurally unable to corrupt the pane identity. |
| **Rollup** | Count pending work from two event channels | Counters, not booleans; defensive parsing; one bad payload changes nothing. |
| **Rule** | Apply the precedence table | A pure decision function with an injected publisher — no timer, no channel, no terminal, which is what makes a revert observable in a test. |
| **Wiring** | Subscribe to the two channels | Both unsubscribed on any exit path. |

**The subtle part is provenance.** When work drains, the extension must revert the row to what the
host last offered — but only if *it* corrected it. A naive implementation compares values: "is the
published status equal to the one I wrote?" That is wrong, and a judge found it: a host `working`
that happens to look identical would be mistaken for our correction and overridden forever. The rule
therefore remembers **that it wrote** the currently published status, and any later host status —
even an identical one — clears that memory and wins.

Four guards make the revert safe: revert only what this extension wrote; never a genuine `error`;
always through the seam; nothing when the terminal state was never corrected.

## 5. The engineering process (this is the part I would want reviewed)

### 5.1 Evidence before claims

Every version-bound statement in the docs carries a path and a line, and the
[claim audit](claim-audit.md) records what happened when I went looking:

| Verdict | Count | Meaning |
|---|---|---|
| `CONFIRMED` | 25 | reproduced in the build the document names |
| `PARTIAL` | 11 | the behaviour exists, the citation does not |
| `REFUTED` | 13 | **the document was wrong**; the correction is in the same row |
| `UNVERIFIABLE` | 13 | the evidence is not on this machine, stated as a limit, not as a fact |

Thirteen of my own planning claims were refuted by reading the shipped code, including two that
changed the design:

- *"An extension installs its wrapper on `session_start`"* — refuted. `session_start` hands over no
  TUI object; the terminal is reachable only from a widget factory. The architecture changed.
- *"Per-child records with `progress` are available"* — refuted for pi. `ProgramStatus` carries the
  root record only. A whole planned phase was moved to "out of scope until it has its own evidence"
  instead of being built on a description.

Two rules made this honest: **a claim confirmed against a different build than the document names is
`UNVERIFIABLE(stale)`, never `CONFIRMED`**, and **a claim only a live session can settle is
`needs-runtime-run`** — it does not get promoted to a pass because the rest looks right.

### 5.2 Verification that does not rely on screenshots

Orca writes every agent status into its own SQLite database, so the defect and the fix are both
readable as rows. RED is a stored `state: "done"` with a subagent still running; GREEN is a
non-terminal state, with `agentType: "gentle-shell"` unchanged. `tools/status-db.mjs` reads the
store read-only through `node:sqlite`, always from a snapshot copy taken with its `-wal` and `-shm`
files — reading the live file while Orca holds it open is the trap, and it is documented.

The database proves what Orca *stored*. It cannot prove what the terminal *received*. A second probe
extension logs every `setProgramStatus` call forwarded at the seam, so one GREEN run shows both the
corrected state and the preserved identity.

### 5.3 A harness that caught what 97 tests could not

`npm run harness` builds a real pi `AgentSession` with an in-memory settings/session manager, fakes
only the UI, and keeps pi's real loader, real lifecycle binding and real event bus. It runs the same
five assertions twice — once through the shipped entry exactly as `pi -e` loads it, once through the
real bus.

That harness caught a **shipping-blocking defect**: the default export returned a factory instead of
being one. pi calls whatever the default export is and discards the return value, so a real session
registered *nothing at all* — silently, with no load error, while every unit test passed because
each one called the factory itself.

The lesson is not "write a harness". It is **the test that mocks the host can never verify the
contract with the host.**

### 5.4 Adversarial review: blind judges, adjudicated findings

Three checkpoints used a blind dual-review: two judges answered the same enumerated questions from
the same frozen commit, without seeing each other or my reasoning, and every finding was reproduced
before it was accepted.

- **J1 — the plan**, before the first source write. Three rounds, nineteen findings.
- **J2 — the implementation.** 29 rows between two judges, two different CRITICALs that neither I nor
  the suite had found:

| Finding | Why it mattered |
|---|---|
| **Relabel flipped the row terminal** | gentle-pi emits `{active:false}` immediately followed by `{active:true,label}` in one synchronous step. Applying each event independently made the revert publish `done` **while three subagents were running**, with nothing left to re-correct it. Fixed with an `unref()`ed macrotask that coalesces the pair — and the harness gained an assertion over the real bus. |
| **A presence file pinned the row at `working` forever** | The cross-session snapshot was mixed into the counts permanently, so one stale entry made the revert unreachable — the exact defect the revert exists to prevent. Removed; the fallback is consulted only while no channel has spoken. |

A later round found a third CRITICAL: **`/reload` stranded a corrected row at `working`**, because
the host disposes the widget without a `session_shutdown`. The fix hands the row back to the host
while the seam still exists, and keeps the terminal's cached identity in either wrapper order.

Every round is recorded with its cap, its adjudications, and what was **not** judged. When a
correction round exceeded the two-round budget, the ledger says so instead of implying the corrected
code was cleared.

### 5.5 Mutation testing, because a green suite is not proof

Eight targeted mutations of the corrected rule were run; all eight were fatal, which is the only
reason to believe the suite is load-bearing. One test was added *because* the first version of the
session-reset survived mutation.

### 5.6 Test discipline that a reviewer can check

- The suite is named file by file in `package.json`, and a test asserts that every `test/*.test.mjs`
  is listed — a glob that matches nothing exits 0 and would be a green CI that ran zero tests.
- The CI workflow is **pinned by tests**: an action allowlist (so a publish-ish step cannot be added
  silently) and the exact ordered `- run:` steps.
- The package manifest is pinned: published file list, peer ranges, lockfile agreement.
- `check:sensitive` fails the build if a machine-local path, credential or token enters the
  repository. A review found six advisories against the first version of that scan; all six were
  resolved and pinned by tests rather than waived.

## 6. Release engineering

A release is not "run `npm publish`". The path is:

1. **Tag the gated commit** — `vX.Y.Z`.
2. **CI stages a candidate**: the release workflow triggers on the tag, holds `id-token: write` and
   **no npm token**, checks that the tag equals the `package.json` version, gates the packed set
   (exactly 8 files: `LICENSE`, `README.md`, `package.json` and the 5 modules of `src/`), picks the
   dist-tag (`next` for prereleases, `latest` otherwise) and runs `npm stage publish`. It never
   publishes.
3. **A human reviews and approves under 2FA** — `npm stage approve <id>`. The only step I cannot do
   for the project, by design.
4. **GitHub Release** mirrors the notes.

What is deliberately absent: no long-lived npm token anywhere, no `prepublishOnly` gate (CI is the
gate), no helper scripts, no publish step that depends on my laptop. The trusted publisher is bound
to one repository and one workflow file.

## 7. CI

Five jobs, one per OS/Node combination: Ubuntu 22/24, Windows 22/24, macOS 24.

The macOS leg is the interesting one, and it exists for a reason a reviewer should be able to check:
macOS is the only leg that combines **POSIX userland, a case-insensitive-by-default filesystem
(APFS) and arm64** at the same time. Windows gives case-insensitivity without the POSIX userland;
Ubuntu gives POSIX on a case-sensitive filesystem. It is added as a matrix `include` entry rather
than as another `os` value — because `os` would produce *two* macOS jobs (Node 22 and 24) that repeat
the same filesystem and libc. An `include` entry that would overwrite an existing matrix value is
added as a new combination, so the run grows by one job, not two. A test asserts `macos-latest`
appears exactly once in the workflow, so moving it into the `os` list fails the suite instead of
silently doubling the costly leg.

Everything else stays boring on purpose: one job block, four steps, `fail-fast: false`, major-tag
action pins. SHA-pinning actions and pinning runner images were considered and **rejected as
overengineering with no observed failure they prevent** — recorded as such, so it is not
re-litigated.

## 8. Working with the community, not against it

- **Built on public surfaces only.** Orca's OSC 7501 parsing, pi's extension API, gentle-pi's event
  channels. No private protocol, no patched host, no vendor cooperation required.
- **No upstream pull request, and that is a decision, not an omission.** The gap is the shell's scope
  to decide (D5). If gentle-pi ever exposes the busy rollup as a supported API, this package shrinks
  to a few lines — and then reconsidering upstream is the right move.
- **Listed in the [pi packages gallery](https://pi.dev/packages/gentle-pi-orca-status)** and tagged
  for Gentle Hub discovery.
- **Issue-first contribution policy** with real templates, conventional commits, one logical change
  each, and two open investigations recorded rather than answered prematurely.
- **Stated non-affiliation** with both upstreams, and a stated dependency risk: these are internal
  channels that may change without notice.

## 9. What I would not claim

Honesty is a feature, and this project spends real documentation budget on limits:

- The `gentle-pi` floor of `5.1.0` is declared but **cannot be enforced** — pi does not install
  peers. A host with an older gentle-pi loads as a silent no-op, and the README says so.
- Whether Orca **persists** the message field has not been observed in a fresh capture; the docs mark
  it `not yet observed` rather than assuming it.
- One Orca install on my machine is **incomplete** (3542 of 7291 unpacked files missing), which is
  why several claims stay `UNVERIFIABLE` instead of being reported as confirmed.
- A fully isolated agent home cannot run a turn here without copying a credential file, so that path
  is covered by a unit test and a documented owner-run procedure, not by a headless run.
- Owner decisions that changed direction (a deferred npm release until a real-pane verdict, then the
  release) are recorded verbatim in the ledger, not smoothed over.

## 10. What this demonstrates

| Skill | Evidence in this repository |
|---|---|
| **Root-cause analysis over symptom patching** | The defect is a semantic mismatch between a lifecycle event and a fact about pending work; the fix sits at the single seam, not on five call sites |
| **Architecture under hard constraints** | Four-state enum, no plugin write path, one reachable seam, deterministic event ordering — four constraints that each eliminated a design |
| **Reverse-engineering discipline** | 62 audited claims with paths and lines, 13 of my own claims refuted and corrected |
| **Verification design** | Observational RED/GREEN through Orca's own database, a terminal-level probe, a real-session harness, mutation testing |
| **Adversarial review culture** | Blind dual judges at plan, implementation and release checkpoints; three CRITICAL defects found by reviewers, not by the suite; findings adjudicated, caps respected, unjudged work labelled |
| **Release engineering** | OIDC trusted publishing, staged candidates, human approval under 2FA, tag/version gate, packed-set gate, no long-lived tokens |
| **CI as an invariant, not a formality** | Five jobs across three OSes; the workflow itself pinned by tests; a sensitive-data gate |
| **Writing for engineers** | Five reference docs that each answer a question someone asks twice; a decision log of rejected alternatives; a ledger that records what was not judged |
| **Scope discipline** | A named "what it does not do" section, and three rejected features with reasons |

## 11. Reproduce it

```bash
git clone https://github.com/MaxGB23/gentle-pi-orca-status
cd gentle-pi-orca-status
npm ci
npm run typecheck     # tsc --noEmit
npm test              # 97 tests
npm run check:sensitive
npm run harness       # real pi AgentSession, 5 assertions, twice
```

Then, in a real Orca pane: snapshot `last-status.db` with its `-wal`/`-shm`, end a turn with a
background subagent running, and compare `payload.state` before and after installing the extension.
RED and GREEN are both rows in a database, not screenshots.

---

**Links:** [repository](https://github.com/MaxGB23/gentle-pi-orca-status) ·
[npm](https://www.npmjs.com/package/gentle-pi-orca-status) ·
[pi packages gallery](https://pi.dev/packages/gentle-pi-orca-status) ·
[architecture](architecture.md) · [state model](state-model.md) · [verification](verification.md) ·
[claim audit](claim-audit.md) · [decisions](decisions.md)

*Not affiliated with Stably (Orca) or Gentle Programming (gentle-shell, gentle-pi).*
