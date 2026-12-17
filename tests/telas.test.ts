// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { montarAcervo, type Acervo } from "../src/acervo";
import { ModoMissa } from "../src/modo-missa";
import { Preferencias, type Armazem } from "../src/preferencias";
import { dataPorExtenso, normalizar, proximaMissa, telaInicial } from "../src/inicio";
import { telaDaMissa, telaDoCanto } from "../src/telas";

class ArmazemFalso implements Armazem {
  private readonly valores = new Map<string, string>();
  getItem(chave: string): string | null { return this.valores.get(chave) ?? null; }
  setItem(chave: string, valor: string): void { this.valores.set(chave, valor); }
}

const CANTOS = {
  "acervo/publico/santo.cho": "{title: Santo}\n{key: G}\n[G]Um [D]dois",
  "acervo/publico/gloria.cho": "{title: Glória}\n{key: C}\n[C]<b>x</b>",
};
const MISSA = JSON.stringify({ data: "2026-12-19", titulo: "Teste", itens: [
  { momento: "Entrada", canto: "santo", tom: "F" }, { momento: "Comunhão", canto: null, nota: "Aviso" },
] });

let acervo: Acervo;
let prefs: Preferencias;
beforeEach(() => {
  acervo = montarAcervo(CANTOS, { "missas/teste.json": MISSA });
  prefs = new Preferencias(new ArmazemFalso());
});

describe("acervo", () => {
  it("isola arquivo com erro sem perder os outros", () => {
    const misto = montarAcervo({ ...CANTOS, "a/ruim.cho": "[G]sem tom" }, { "m/ruim.json": "{}" });
    expect([misto.cantos.size, misto.erros.length]).toEqual([2, 2]);
  });
});

describe("início", () => {
  const missas = [
    { id: "a", data: "2026-12-13", titulo: "A", itens: [], exemplo: false },
    { id: "b", data: "2026-12-24", titulo: "B", itens: [], exemplo: false },
    { id: "c", data: "2026-12-19", titulo: "C", itens: [], exemplo: false },
    { id: "x", data: "2026-12-20", titulo: "X", itens: [], exemplo: true },
  ];
  it("destaca a missa de hoje ou a próxima; sem futuras, a última", () => {
    expect(proximaMissa(missas, "2026-12-19")?.id).toBe("c");
    expect(proximaMissa(missas, "2026-12-20")?.id).toBe("b");
    expect(proximaMissa(missas, "2027-01-01")?.id).toBe("b");
    expect(proximaMissa([], "2027-01-01")).toBeUndefined();
  });
  it("exemplo só vai ao destaque sem missa de verdade, e sem data", () => {
    expect(proximaMissa(missas, "2026-12-20")?.id).toBe("b");
    const soExemplo = montarAcervo({}, { "missas/x.json": '{"data":"2026-12-16","exemplo":true,"titulo":"X","itens":[]}' });
    const tela = telaInicial(soExemplo, "2027-01-01");
    expect(tela.querySelector(".destaque .sobretitulo")?.textContent).toBe("Roteiro de exemplo");
    expect(montarAcervo({}, { "m/y.json": '{"data":"x","exemplo":"sim","titulo":"Y","itens":[]}' }).erros).toHaveLength(1);
  });
  it("escreve a data por extenso e conta o que falta", () => {
    expect(dataPorExtenso("2026-12-19")).toBe("sábado, 19 de dezembro");
    const tela = telaInicial(acervo, "2026-12-17");
    expect(tela.querySelector(".destaque")?.textContent).toContain("Próxima missa · sábado, 19 de dezembro");
    expect(tela.querySelector(".resumo")?.textContent).toBe("2 momentos");
  });
});

describe("telas", () => {
  it("busca sem acento", () => {
    expect(normalizar("Glória")).toBe("gloria");
    const tela = telaInicial(acervo, "2026-12-17");
    const campo = tela.querySelector("input")!;
    campo.value = "gloria";
    campo.dispatchEvent(new Event("input"));
    expect(tela.querySelectorAll('a[href^="#/canto/"]')).toHaveLength(1);
  });
  it("não interpreta letra como HTML", () => {
    const tela = telaDoCanto(acervo.cantos.get("gloria")!, prefs, () => {});
    expect(tela.querySelector(".letra b")).toBeNull();
  });
  it("mostra canto só com letra sem seletor de tom nem espaço de cifra", () => {
    const semCifra = montarAcervo({ "a/x.cho": "{title: X}\nletra" }, {}).cantos.get("x")!;
    const tela = telaDoCanto(semCifra, prefs, () => {});
    expect([tela.querySelectorAll("select").length, tela.querySelector(".cifra")]).toEqual([1, null]);
    expect(tela.textContent).toContain("falta a cifra");
  });
  it("só reserva espaço de cifra nos versos que têm acorde", () => {
    const misto = montarAcervo({ "a/y.cho": "{title: Y}\n{key: C}\n[C]um\ndois" }, {}).cantos.get("y")!;
    const linhas = [...telaDoCanto(misto, prefs, () => {}).querySelectorAll(".linha")];
    expect(linhas.map((linha) => linha.querySelectorAll(".cifra").length)).toEqual([1, 0]);
  });
  it("monta o caderno com o tom do roteiro e os avisos", () => {
    const tela = telaDaMissa(acervo.missas[0]!, acervo.cantos, prefs, { redesenhar: () => {}, iniciar: () => {} });
    expect([...tela.querySelectorAll(".cifra")].map((c) => c.textContent)).toEqual(["F", "C"]);
    expect(tela.textContent).toContain("Aviso");
  });
});

describe("modo missa", () => {
  const sair = vi.fn();
  let modo: ModoMissa;
  const teclar = (key: string, repeat = false): void => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key, repeat, cancelable: true }));
  };
  beforeEach(() => {
    sair.mockClear();
    modo = new ModoMissa(acervo.missas[0]!, acervo.cantos, prefs, sair);
    modo.abrir(document.body);
  });
  afterEach(() => modo.fechar());

  it("avança com uma tecla e para no último", () => {
    teclar(" ");
    expect(document.body.textContent).toContain("2/2 · Comunhão");
    teclar(" ");
    expect(document.body.textContent).toContain("2/2 · Comunhão");
    teclar("ArrowLeft");
    expect(document.body.textContent).toContain("1/2 · Entrada");
  });
  it("ignora tecla presa", () => {
    teclar(" ", true);
    expect(document.body.textContent).toContain("1/2");
  });
  it("muda o tom e lembra da escolha", () => {
    teclar("+");
    expect(document.querySelector(".cifra")?.textContent).toBe("F#");
    expect(prefs.tom("teste:0:santo", "")).toBe("F#");
  });
  it("sai com Esc e deixa de escutar o teclado", () => {
    teclar("Escape");
    expect(sair).toHaveBeenCalledOnce();
    modo.fechar();
    teclar(" ");
    expect(document.body.textContent).toContain("1/2");
  });
});
