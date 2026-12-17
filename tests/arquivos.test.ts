import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { montarAcervo } from "../src/acervo";

// Lê os arquivos reais de propósito: pega erro de digitação antes da missa.
function lerPasta(pasta: string, extensao: string): Record<string, string> {
  const nomes = readdirSync(pasta).filter((nome) => nome.endsWith(extensao));
  return Object.fromEntries(nomes.map((nome) => [`${pasta}/${nome}`, readFileSync(`${pasta}/${nome}`, "utf8")]));
}

it("acervo e missas do repositório são válidos", () => {
  const cantos = { ...lerPasta("acervo/publico", ".cho"), ...lerPasta("acervo/privado", ".cho") };
  const { erros } = montarAcervo(cantos, { ...lerPasta("missas", ".json"), ...lerPasta("missas/privado", ".json") });
  expect(erros).toEqual([]);
});
