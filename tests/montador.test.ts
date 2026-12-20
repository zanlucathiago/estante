// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { montarAcervo } from "../src/acervo";
import { lerMissa } from "../src/missa";
import { domingoSeguinte, momentoPeloNome, rascunhoPara, refazerMomentos, telaMontador } from "../src/montador";
import type { Armazem } from "../src/preferencias";
import { idDoRoteiro, paraJson, Roteiros } from "../src/roteiros";

class ArmazemFalso implements Armazem {
  readonly valores = new Map<string, string>();
  getItem(chave: string): string | null { return this.valores.get(chave) ?? null; }
  setItem(chave: string, valor: string): void { this.valores.set(chave, valor); }
}

const CANTOS = montarAcervo({
  "a/entrada.cho": "{title: Vem, Senhor}\n{key: D}\n{meta: momento entrada}\n{meta: tempo advento}\n[D]Vem",
  "a/natal.cho": "{title: Noite feliz}\n{key: C}\n{meta: momento entrada}\n{meta: tempo natal}\n[C]Noite",
}, {}).cantos;

describe("montar missa", () => {
  it("sugere os momentos do dia: sem Glória no Advento, com coroa", () => {
    const advento = rascunhoPara("2026-12-20");
    expect(advento.titulo).toBe("4º Domingo do Advento, Ano B");
    expect(advento.itens.map((i) => i.momento)).toContain("Coroa do Advento");
    expect(advento.itens.map((i) => i.momento)).not.toContain("Glória");
    expect(rascunhoPara("2027-01-17").itens.map((i) => i.momento)).toContain("Glória");
  });
  it("avisa da Quaresma na aclamação", () => {
    const quaresma = rascunhoPara("2027-02-21");
    expect(quaresma.itens.find((i) => i.momento === "Aclamação ao Evangelho")?.nota).toContain("não se canta Aleluia");
  });
  it("acha o momento pelo nome livre e guarda os cantos ao refazer", () => {
    expect([momentoPeloNome("Salmo 88(89)")?.chave, momentoPeloNome("Cordeiro de Deus")?.chave, momentoPeloNome("Ofertório")?.chave])
      .toEqual(["salmo", "cordeiro", "ofertório"]);
    const comCanto = rascunhoPara("2026-12-20");
    comCanto.itens[0]!.canto = "entrada";
    const natal = refazerMomentos(comCanto, "2026-12-27");
    expect([natal.titulo, natal.itens[0]?.canto, natal.itens.some((i) => i.momento === "Glória")]).toEqual(["Sagrada Família", "entrada", true]);
  });
  it("começa pelo próximo domingo", () => {
    expect([domingoSeguinte("2026-12-19"), domingoSeguinte("2026-12-20")]).toEqual(["2026-12-20", "2026-12-20"]);
  });
  it("escolhe canto filtrado pelo tempo do dia e salva no aparelho", () => {
    const roteiros = new Roteiros(new ArmazemFalso());
    let salvo = "";
    const tela = telaMontador(undefined, { cantos: CANTOS, roteiros, hoje: "2026-12-17", aoSalvar: (id) => { salvo = id; } });
    [...tela.querySelectorAll("button")].find((b) => b.textContent === "Escolher canto")!.click();
    const opcoes = [...tela.querySelectorAll(".seletor-de-canto .cartao")];
    expect(opcoes.map((o) => o.querySelector("strong")?.textContent)).toEqual(["Vem, Senhor"]);
    (opcoes[0] as HTMLElement).click();
    [...tela.querySelectorAll("button")].find((b) => b.textContent === "Salvar")!.click();
    expect(salvo).toBe("2026-12-20-4-domingo-do-advento-ano-b");
    expect(roteiros.ler(salvo)?.itens[0]).toEqual({ momento: "Entrada", canto: "entrada" });
  });
});

describe("roteiros no aparelho", () => {
  const missa = lerMissa("x", '{"data":"2026-12-24","titulo":"Natal (Noite)","itens":[{"momento":"Entrada","canto":"natal","tom":"D"}]}');
  it("salva, renomeia sem deixar cópia e apaga", () => {
    const roteiros = new Roteiros(new ArmazemFalso());
    const id = roteiros.salvar(missa);
    expect(id).toBe(idDoRoteiro("2026-12-24", "Natal (Noite)"));
    const novo = roteiros.salvar({ ...missa, titulo: "Natal" }, id);
    expect(roteiros.listar().map((m) => [m.id, m.local])).toEqual([[novo, true]]);
    roteiros.apagar(novo);
    expect(roteiros.listar()).toEqual([]);
  });
  it("exporta no formato de missas/ e ignora índice corrompido", () => {
    expect(lerMissa("y", paraJson(missa)).itens).toEqual(missa.itens);
    const armazem = new ArmazemFalso();
    armazem.setItem("roteiros", "{quebrado");
    expect(new Roteiros(armazem).listar()).toEqual([]);
  });
});
