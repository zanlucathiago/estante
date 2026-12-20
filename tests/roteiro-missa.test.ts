// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { diaLiturgico } from "../src/calendario";
import { ROTEIRO, tipoDoDia, type TipoDeDia } from "../src/roteiro-missa";
import { roteiroDaMissa } from "../src/tela-roteiro";

function estado(tipo: TipoDeDia, nome: string): string {
  const passo = ROTEIRO.flatMap((p) => p.passos).find((p) => p.nome === nome);
  if (!passo) throw new Error(`passo "${nome}" não existe no ROTEIRO`);
  return passo.situacao(tipo)[0];
}

describe("roteiro da missa", () => {
  it("tem as quatro partes na ordem e todo passo cita a fonte", () => {
    expect(ROTEIRO.map((p) => p.nome)).toEqual(["Ritos iniciais", "Liturgia da Palavra", "Liturgia eucarística", "Ritos finais"]);
    for (const passo of ROTEIRO.flatMap((p) => p.passos)) expect(passo.ref).toMatch(/IGMR|costume|Missal/);
  });

  it("tira o Glória nos domingos do Advento e da Quaresma (IGMR 53)", () => {
    expect(estado("adv", "Glória")).toBe("nao");
    expect(estado("qua", "Glória")).toBe("nao");
    expect(estado("dom", "Glória")).toBe("sempre");
  });

  it("dia de semana não tem segunda leitura nem Creio; Páscoa tem sequência", () => {
    expect(estado("sem", "Segunda leitura")).toBe("nao");
    expect(estado("sem", "Profissão de fé (Creio)")).toBe("nao");
    expect(estado("pas", "Sequência")).toBe("sempre");
    expect(estado("dom", "Sequência")).toBe("nao");
  });

  it("escolhe o tipo pelo calendário", () => {
    expect(tipoDoDia(diaLiturgico("2026-12-20"))).toBe("adv");
    expect(tipoDoDia(diaLiturgico("2027-03-28"))).toBe("pas");
    expect(tipoDoDia(diaLiturgico("2027-03-21"))).toBe("qua");
    expect(tipoDoDia(diaLiturgico("2026-12-25"))).toBe("sol");
    expect(tipoDoDia({ data: "2027-07-07", tempo: "comum", ano: "A", cor: "verde", nome: "14ª Semana do Tempo Comum" })).toBe("sem");
  });

  it("o seletor troca o dia e risca o que sai", () => {
    const tela = roteiroDaMissa("dom");
    const gloria = (): Element | undefined => [...tela.querySelectorAll(".passo-missa")].find((li) => li.textContent?.startsWith("Glória"));
    expect(gloria()?.classList.contains("sempre")).toBe(true);
    const quaresma = [...tela.querySelectorAll("button")].find((b) => b.textContent === "Domingo da Quaresma");
    quaresma?.click();
    expect(gloria()?.classList.contains("nao")).toBe(true);
    expect(tela.textContent).toContain("Sem Aleluia");
  });
});
