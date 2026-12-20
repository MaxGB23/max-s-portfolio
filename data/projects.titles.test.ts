/**
 * Contrato de titulos de las fichas de proyecto.
 *
 * El detalle parte el titulo por espacios y pinta la ultima palabra con acento
 * (components/project-detail.tsx). Un titulo de un solo token o con guion no
 * se puede partir; los titulos van en Title Case, sin guion, con dos o mas
 * palabras. El nodo raiz del grafo de arquitectura usa el mismo titulo
 * (RFC catalog-titles-graphs).
 */

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const PROJECTS_DIR = fileURLToPath(new URL("./projects/", import.meta.url));
const TITLE_RE =
  /title:\s*\{\s*(?:\/\/[^\n]*\n\s*)*es:\s*"([^"]+)",\s*en:\s*"([^"]+)"/;
const ARCH_ROOT_RE =
  /architecture:\s*\{\s*name:\s*\{([\s\S]*?)\n\s*\},/;

type LangPair = { es: string; en: string };

function langPair(block: string, label: string): LangPair {
  const es = /\bes:\s*"([^"]+)"/.exec(block)?.[1];
  const en = /\ben:\s*"([^"]+)"/.exec(block)?.[1];
  assert.ok(es && en, `${label}: no se encontro el par { es, en }`);
  return { es, en };
}

function readProjects(): Record<
  string,
  { title: LangPair; archRoot: LangPair | null }
> {
  const projects: Record<string, { title: LangPair; archRoot: LangPair | null }> = {};
  for (const file of readdirSync(PROJECTS_DIR).filter(
    (name) => name.endsWith(".ts") && name !== "types.ts",
  )) {
    const source = readFileSync(join(PROJECTS_DIR, file), "utf8");
    const titleMatch = TITLE_RE.exec(source);
    assert.ok(titleMatch, `${file}: no se encontro el bloque title { es, en }`);
    const archMatch = ARCH_ROOT_RE.exec(source);
    const id = file.replace(/\.ts$/, "");
    projects[id] = {
      title: { es: titleMatch[1], en: titleMatch[2] },
      archRoot: archMatch ? langPair(archMatch[1], `${id} architecture.name`) : null,
    };
  }
  return projects;
}

const projects = readProjects();

describe("titulos de fichas", () => {
  it("todos inician en mayuscula, tienen al menos dos palabras y no llevan guion", () => {
    for (const [id, { title }] of Object.entries(projects)) {
      for (const [lang, value] of [
        ["es", title.es],
        ["en", title.en],
      ] as const) {
        const words = value.trim().split(/\s+/);
        assert.ok(
          words.length >= 2,
          `${id} (${lang}): el titulo necesita dos o mas palabras: ${JSON.stringify(value)}`,
        );
        assert.equal(
          value.includes("-"),
          false,
          `${id} (${lang}): el titulo no lleva guion: ${JSON.stringify(value)}`,
        );
        assert.match(
          value,
          /^\p{Lu}/u,
          `${id} (${lang}): el titulo inicia en mayuscula: ${JSON.stringify(value)}`,
        );
      }
    }
  });

  it("el nodo raiz del grafo repite el titulo de la ficha", () => {
    for (const [id, { title, archRoot }] of Object.entries(projects)) {
      if (!archRoot) continue;
      assert.deepEqual(
        archRoot,
        title,
        `${id}: architecture.name debe igualar title en ES y EN`,
      );
    }
  });

  it("fija los titulos de Forge, Secure y Orca Status", () => {
    assert.deepEqual(projects["funky-forge"].title, {
      es: "Funky Forge",
      en: "Funky Forge",
    });
    assert.deepEqual(projects["funky-secure"].title, {
      es: "Funky Secure",
      en: "Funky Secure",
    });
    assert.deepEqual(projects["gentle-pi-orca-status"].title, {
      es: "Orca Status for Gentle Shell",
      en: "Orca Status for Gentle Shell",
    });
  });
});
