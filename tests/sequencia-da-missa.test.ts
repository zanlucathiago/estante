// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { FONTES_DAS_FALAS, type Fala } from "../src/falas-da-missa";
import {
  SEQUENCIAS, ehAlternativas, ehAto, ehFala, sequenciaDe, type Alternativa, type Passo,
} from "../src/sequencia-da-missa";
import { todasAsEtapas, type Etapa } from "../src/roteiro-missa";
import { passoAPasso, seloDePostura } from "../src/tela-sequencia";

const etapa = (nome: string): Etapa => {
  const achada = todasAsEtapas().find((e) => e.nome === nome);
  if (!achada) throw new Error(`Etapa "${nome}" não existe; esperava um nome de todasAsEtapas()`);
  return achada;
};
const passos = (nome: string): readonly Passo[] => sequenciaDe(nome)?.passos ?? [];
const achatar = (ps: readonly Passo[]): Passo[] => ps.flatMap((p) => ehAlternativas(p) ? p.opcoes.flatMap((o) => achatar(o.passos)) : [p]);
const opcoesDe = (nome: string): Alternativa[] => passos(nome).filter(ehAlternativas).flatMap((b) => b.opcoes);
const falasDe = (nome: string): Fala[] => achatar(passos(nome)).filter(ehFala);
const ordem = (nome: string, ...trechos: string[]): number[] => {
  const textos = achatar(passos(nome)).map((p) => ehFala(p) ? p.texto : ehAto(p) ? p.faz : "♪");
  return trechos.map((t) => textos.findIndex((x) => x.includes(t)));
};

describe("sequência da missa: dados", () => {
  it("toda etapa do caminho tem sequência, e toda chave é uma etapa", () => {
    const nomes = todasAsEtapas().map((e) => e.nome);
    for (const nome of nomes) expect(passos(nome).length, nome).toBeGreaterThan(1);
    for (const chave of Object.keys(SEQUENCIAS)) expect(nomes, chave).toContain(chave);
  });

  it("todo ato diz de onde vem, e toda etapa diz onde entra a música", () => {
    for (const [nome, s] of Object.entries(SEQUENCIAS)) {
      for (const a of achatar(s.passos).filter(ehAto)) expect(a.ref, `${nome}: ${a.faz}`).toMatch(/IGMR \d|Dir\. Toledo \d|LB \d|Folheto/);
      expect(achatar(s.passos).some((p) => "musica" in p), nome).toBe(true);
    }
  });

  it("toda fonte de fala é um folheto com link ou um número da IGMR", () => {
    const citadas = Object.keys(SEQUENCIAS).flatMap((n) => [sequenciaDe(n)?.fonte ?? "", ...opcoesDe(n).map((o) => o.fonte)]);
    const siglas = Object.keys(FONTES_DAS_FALAS);
    for (const c of citadas.flatMap((x) => x.split("; ")).filter(Boolean))
      expect(siglas.includes(c) || /^IGMR \d/.test(c), c).toBe(true);
  });

  it("segue a ordem do rito: cada coisa antes da seguinte", () => {
    const crescente = (xs: number[]): void => { expect(xs.every((x, i) => x >= 0 && (i === 0 || x > (xs[i - 1] ?? -1))), xs.join()).toBe(true); };
    crescente(ordem("Evangelho e homilia", "O Senhor esteja convosco.", "Proclamação", "traçam a cruz", "Palavra da Salvação.", "homilia"));
    crescente(ordem("Comunhão", "Eis o Cordeiro", "não sou digno", "Comunga o Corpo", "Só agora", "O Corpo de Cristo.", "consome"));
    crescente(ordem("Oração eucarística", "Enviai o vosso Espírito", "Ajoelha-se na consagração"));
    crescente(ordem("Mistério da fé e Amém", "Mistério da fé!", "Aceitai, ó Senhor", "Por Cristo, com Cristo"));
  });

  it("o povo responde como no Missal de 2023", () => {
    const respostas = (nome: string): string[] => falasDe(nome).filter((f) => f.quem === "povo").map((f) => f.texto);
    expect(respostas("Evangelho e homilia")).toContain("Ele está no meio de nós.");
    expect(respostas("Rito da paz")).toContain("O amor de Cristo nos uniu.");
    expect(respostas("Prefácio e Santo")).toContain("É nosso dever e nossa salvação.");
    expect(opcoesDe("Mistério da fé e Amém").length).toBe(3);
  });

  it("segue a IGMR 43 nas posturas", () => {
    expect(sequenciaDe("Primeira leitura")?.postura).toBe("sentados");
    expect(sequenciaDe("Oração eucarística")?.postura).toBe("de joelhos na consagração");
  });
});

describe("sequência da missa: tela", () => {
  it("mostra atos e falas numa só lista, na ordem, com a música da etapa no lugar dela", () => {
    const bloco = passoAPasso(etapa("Comunhão"));
    const linhas = [...bloco.children].map((c) => c.className);
    expect(linhas.indexOf("fala fala-padre")).toBeLessThan(linhas.indexOf("fala fala-povo"));
    expect(bloco.querySelector(".ator-musicos")?.textContent).toContain(etapa("Comunhão").musica);
  });

  it("põe as fórmulas alternativas lado a lado, com \"ou\"", () => {
    const lado = passoAPasso(etapa("Mistério da fé e Amém")).querySelector(".opcoes-falas");
    expect(lado?.querySelectorAll(".opcao-fala").length).toBe(3);
    expect(lado?.querySelectorAll(".ou").length).toBe(2);
  });

  it("põe a postura do povo no título do cartão", () => {
    expect(seloDePostura(etapa("Creio"))[0]?.textContent).toBe("povo de pé");
    expect(seloDePostura(etapa("Preparação"))).toEqual([]);
  });
});
