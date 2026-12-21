// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { ATORES, QUEM_FAZ, quemFazNa } from "../src/quem-faz";
import { todasAsEtapas, type Etapa } from "../src/roteiro-missa";
import { quemFazOQue, seloDePostura } from "../src/tela-quem-faz";

const etapa = (nome: string): Etapa => {
  const achada = todasAsEtapas().find((e) => e.nome === nome);
  if (!achada) throw new Error(`Etapa "${nome}" não existe; esperava um nome de todasAsEtapas()`);
  return achada;
};

describe("quem faz o quê: dados", () => {
  it("toda etapa do caminho tem quem faz o quê, e toda chave é uma etapa", () => {
    const nomes = todasAsEtapas().map((e) => e.nome);
    for (const nome of nomes) expect(quemFazNa(nome)?.acoes.length, nome).toBeGreaterThan(0);
    for (const chave of Object.keys(QUEM_FAZ)) expect(nomes, chave).toContain(chave);
  });

  it("toda ação diz de onde vem", () => {
    for (const [nome, q] of Object.entries(QUEM_FAZ))
      for (const a of q.acoes) expect(a.ref, `${nome}: ${a.faz}`).toMatch(/IGMR \d|Dir\. Toledo \d|LB \d|Folheto/);
  });

  it("segue a IGMR 43: de pé no Evangelho, sentado nas leituras, de joelhos na consagração", () => {
    expect(quemFazNa("Primeira leitura")?.postura).toBe("sentados");
    expect(quemFazNa("Evangelho e homilia")?.postura).toBe("de pé, depois sentados");
    expect(quemFazNa("Oração eucarística")?.postura).toBe("de joelhos na consagração");
    expect(quemFazNa("Comunhão")?.acoes.map((a) => a.ator)).toEqual(expect.arrayContaining(["padre", "povo", "musicos", "ministro"]));
  });
});

describe("quem faz o quê: tela", () => {
  it("mostra uma linha por participante, padre e povo antes dos músicos, com a música da etapa", () => {
    const bloco = quemFazOQue(etapa("Comunhão"));
    const atores = [...bloco.querySelectorAll(".nome-ator")].map((n) => n.textContent);
    expect(atores.slice(0, 3)).toEqual([ATORES.padre, ATORES.povo, ATORES.musicos]);
    expect(bloco.querySelector(".ator-musicos li")?.textContent).toContain(etapa("Comunhão").musica);
  });

  it("põe a postura do povo no título do cartão", () => {
    expect(seloDePostura(etapa("Creio"))[0]?.textContent).toBe("povo de pé");
    expect(seloDePostura(etapa("Preparação"))).toEqual([]);
  });
});
