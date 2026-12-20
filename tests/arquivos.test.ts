import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { montarAcervo } from "../src/acervo";

// Lê os arquivos reais de propósito: pega erro de digitação antes da missa.
// Recursivo: o acervo privado é separado por fonte (equipe/, toledo/...).
function lerPasta(pasta: string, extensao: string): Record<string, string> {
  const nomes = readdirSync(pasta, { recursive: true, encoding: "utf8" }).filter((nome) => nome.endsWith(extensao));
  return Object.fromEntries(nomes.map((nome) => [join(pasta, nome), readFileSync(join(pasta, nome), "utf8")]));
}

it("acervo e missas do repositório são válidos", () => {
  const cantos = { ...lerPasta("acervo/publico", ".cho"), ...lerPasta("acervo/privado", ".cho") };
  const { erros } = montarAcervo(cantos, { ...lerPasta("missas", ".json"), ...lerPasta("missas/privado", ".json") });
  expect(erros).toEqual([]);
});
