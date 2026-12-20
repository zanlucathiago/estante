// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { FONTES_DAS_FALAS, ehAlternativas, type Alternativa, type BlocoDeFalas, type Fala } from "../src/falas-da-missa";
import { todasAsEtapas, type Etapa } from "../src/roteiro-missa";
import { dialogo } from "../src/tela-falas";

const comFalas = (): Etapa[] => todasAsEtapas().filter((e) => e.falas);
const etapa = (nome: string): Etapa => {
  const achada = todasAsEtapas().find((e) => e.nome === nome);
  if (!achada) throw new Error(`Etapa "${nome}" não existe no roteiro; esperava um nome de todasAsEtapas()`);
  return achada;
};
const opcoesDe = (blocos: readonly BlocoDeFalas[]): Alternativa[] => blocos.filter(ehAlternativas).flatMap((b) => b.opcoes);
const linhas = (blocos: readonly BlocoDeFalas[]): Fala[] =>
  blocos.flatMap((b) => ehAlternativas(b) ? b.opcoes.flatMap((o) => o.falas) : [b]);
const SIGLA_DE_FOLHETO = /[A-ZÀ-ú][\wÀ-ú]+ \d{2}\/\d{2}\/\d{4}/g;

describe("falas da missa: dados", () => {
  it("as etapas faladas têm falas, e toda fala é de alguém e não está vazia", () => {
    expect(comFalas().length).toBeGreaterThanOrEqual(24);
    for (const e of comFalas()) for (const f of linhas(e.falas?.blocos ?? [])) expect(f.texto.trim().length, e.nome).toBeGreaterThan(2);
  });

  it("cada folheto citado tem nome e link na lista de fontes", () => {
    const citadas = comFalas().flatMap((e) => [e.falas?.fonte ?? "", ...opcoesDe(e.falas?.blocos ?? []).map((o) => o.fonte)]);
    const siglas = new Set(citadas.flatMap((c) => c.match(SIGLA_DE_FOLHETO) ?? []));
    expect(siglas.size).toBeGreaterThan(5);
    for (const s of siglas) expect(FONTES_DAS_FALAS[s]?.[1], s).toMatch(/^https:\/\//);
  });

  it("o povo responde como no Missal de 2023", () => {
    const respostas = (nome: string): string[] => linhas(etapa(nome).falas?.blocos ?? []).filter((f) => f.quem === "povo").map((f) => f.texto);
    expect(respostas("Evangelho e homilia")).toContain("Ele está no meio de nós.");
    expect(respostas("Rito da paz")).toContain("O amor de Cristo nos uniu.");
    expect(respostas("Prefácio e Santo")).toContain("É nosso dever e nossa salvação.");
  });

  it("as fórmulas que se excluem são alternativas, cada uma com fonte", () => {
    expect(opcoesDe(etapa("Mistério da fé e Amém").falas?.blocos ?? []).map((o) => o.falas[0]?.texto))
      .toEqual(["Mistério da fé!", "Mistério da fé e do amor!", "Mistério da fé para a salvação do mundo!"]);
    expect(opcoesDe(etapa("Creio").falas?.blocos ?? []).length).toBe(2);
    for (const o of comFalas().flatMap((e) => opcoesDe(e.falas?.blocos ?? []))) expect(o.fonte.length, o.nome).toBeGreaterThan(3);
  });
});

describe("falas da missa: tela", () => {
  it("mostra P. e T. e põe as alternativas lado a lado, separadas por \"ou\"", () => {
    const falas = etapa("Mistério da fé e Amém").falas;
    if (!falas) throw new Error("Mistério da fé sem falas; esperava F_MISTERIO");
    const bloco = dialogo(falas);
    expect(bloco.querySelector(".fala-padre .quem")?.textContent).toBe("P.");
    expect(bloco.querySelector(".fala-povo .quem")?.textContent).toBe("T.");
    const lado = bloco.querySelector(".opcoes-falas");
    expect(lado?.querySelectorAll(".opcao-fala").length).toBe(3);
    expect(lado?.querySelectorAll(".ou").length).toBe(2);
  });
});
