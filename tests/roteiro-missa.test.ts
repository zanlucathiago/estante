// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { diaLiturgico } from "../src/calendario";
import { ROTEIRO, ehBifurcacao, papeisNoDia, situacaoNaVisao, tipoDoDia, todasAsEtapas, type Etapa, type Visao } from "../src/roteiro-missa";
import { caminhoDaMissa } from "../src/tela-roteiro";

function etapaChamada(nome: string): Etapa {
  const achada = todasAsEtapas().find((e) => e.nome === nome);
  if (!achada) throw new Error(`etapa "${nome}" não existe; esperava um nome de todasAsEtapas()`);
  return achada;
}
const estado = (visao: Visao, nome: string): string => situacaoNaVisao(etapaChamada(nome), visao)[0];

describe("caminho da missa: dados", () => {
  it("tem as quatro partes e toda etapa diz o que os músicos fazem e de onde vem", () => {
    expect(ROTEIRO.map((p) => p.nome)).toEqual(["Ritos iniciais", "Liturgia da Palavra", "Liturgia eucarística", "Ritos finais"]);
    for (const e of todasAsEtapas()) {
      expect(e.musica.length, e.nome).toBeGreaterThan(10);
      expect(e.fontes, e.nome).toMatch(/IGMR|MS|Missal|Costume/);
    }
  });

  it("tira o Glória no Advento e na Quaresma (IGMR 53) e o marca como variável em todas", () => {
    expect(estado("adv", "Glória")).toBe("nao");
    expect(estado("qua", "Glória")).toBe("nao");
    expect(estado("dom", "Glória")).toBe("sempre");
    expect(estado("todos", "Glória")).toBe("depende");
    expect(estado("todos", "Cordeiro de Deus")).toBe("sempre");
  });

  it("dia de semana sem segunda leitura e sem Creio; Páscoa com sequência", () => {
    expect(estado("sem", "Segunda leitura")).toBe("nao");
    expect(estado("sem", "Creio")).toBe("nao");
    expect(estado("pas", "Sequência")).toBe("sempre");
  });

  it("a Quaresma troca o Aleluia e o dia de semana não tem aspersão", () => {
    const palavra = ROTEIRO[1]?.nos.find(ehBifurcacao);
    expect(palavra?.caminhos.map((c) => c.vale("qua"))).toEqual([false, true]);
    const perdao = ROTEIRO[0]?.nos.find(ehBifurcacao);
    expect(perdao?.caminhos.map((c) => c.vale("sem"))).toEqual([true, false]);
  });

  it("sem instrumental solo no Advento e na Quaresma (MS 66)", () => {
    const entrada = etapaChamada("Canto de entrada");
    expect(papeisNoDia(entrada, "dom")).toContain("solo");
    expect(papeisNoDia(entrada, "adv")).not.toContain("solo");
    expect(papeisNoDia(entrada, "qua")).not.toContain("solo");
  });

  it("escolhe o tipo pelo calendário", () => {
    expect(tipoDoDia(diaLiturgico("2026-12-20"))).toBe("adv");
    expect(tipoDoDia(diaLiturgico("2027-03-28"))).toBe("pas");
    expect(tipoDoDia(diaLiturgico("2027-03-21"))).toBe("qua");
    expect(tipoDoDia(diaLiturgico("2026-12-25"))).toBe("sol");
    expect(tipoDoDia({ data: "2027-07-07", tempo: "comum", ano: "A", cor: "verde", nome: "14ª Semana do Tempo Comum" })).toBe("sem");
  });
});

describe("caminho da missa: tela", () => {
  const paradaDe = (tela: HTMLElement, nome: string): Element | undefined =>
    [...tela.querySelectorAll(".parada")].find((p) => p.querySelector("h4")?.firstChild?.textContent === nome);
  const clicar = (tela: HTMLElement, rotulo: string): void =>
    [...tela.querySelectorAll("button")].find((b) => b.textContent === rotulo)?.click();

  it("desenha paradas com os papéis dos músicos e os ramos com \"ou\"", () => {
    const tela = caminhoDaMissa("todos");
    expect(tela.querySelectorAll(".bifurcacao").length).toBe(3);
    expect(tela.querySelectorAll(".ou").length).toBe(3);
    expect(paradaDe(tela, "Salmo responsorial")?.textContent).toContain("Salmista");
    expect(paradaDe(tela, "Oração eucarística")?.textContent).toContain("Silêncio");
  });

  it("ao escolher a Quaresma, risca o Glória e apaga o ramo do Aleluia", () => {
    const tela = caminhoDaMissa("todos");
    clicar(tela, "Quaresma");
    expect(paradaDe(tela, "Glória")?.classList.contains("nao")).toBe(true);
    const aleluia = [...tela.querySelectorAll(".ramo")].find((r) => r.querySelector(".nome-ramo")?.textContent === "Aleluia");
    expect(aleluia?.classList.contains("inativo")).toBe(true);
    expect(tela.textContent).toContain("MS 66");
  });
});
