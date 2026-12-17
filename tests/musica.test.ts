import { describe, expect, it } from "vitest";
import { distancia, notaDoBaixo, transporAcorde, transporTom } from "../src/acorde";
import { lerCanto, lerLinha } from "../src/chordpro";
import { agruparPalavras, cifraParaInstrumento } from "../src/folha";
import { comandoDaTecla, proximaRolagem } from "../src/teclado";

describe("acordes", () => {
  it.each([
    ["D/F#", -2, "F", "C/E"], ["G", 1, "Ab", "Ab"], ["Em7", 2, "F#m", "F#m7"],
    ["C7/9", 2, "D", "D7/9"], ["Bm7(b5)", 1, "C", "Cm7(b5)"], ["A7M", -1, "Ab", "Ab7M"], ["N.C.", 3, "C", "N.C."],
  ])("transpõe %s em %i no tom %s", (acorde, passos, tom, esperado) => {
    expect(transporAcorde(acorde, passos, tom)).toBe(esperado);
  });
  it("volta ao original depois de 12 semitons", () => {
    const tom = Array.from({ length: 12 }).reduce<string>((atual) => transporTom(atual, 1), "Em");
    expect(tom).toBe("Em");
  });
  it("calcula a menor distância", () => {
    expect([distancia("G", "F"), distancia("B", "C"), distancia("C", "F#")]).toEqual([-2, 1, 6]);
  });
  it("acha a nota do baixo", () => {
    expect([notaDoBaixo("D7/F#"), notaDoBaixo("C7/9")]).toEqual(["F#", "C"]);
  });
  it("recusa nota inválida citando o valor", () => {
    expect(() => transporTom("H", 1)).toThrow('"H"');
  });
});

describe("cifra por instrumento", () => {
  const base = { tom: "A", capo: 2 } as const;
  it("aplica capo só no violão", () => {
    expect(cifraParaInstrumento("G/B", "G", { ...base, instrumento: "violao" })).toBe("G/B");
    expect(cifraParaInstrumento("G/B", "G", { ...base, instrumento: "teclado" })).toBe("A/C#");
  });
  it("mostra só a nota ao baixo e nada à voz", () => {
    expect(cifraParaInstrumento("G/B", "G", { ...base, instrumento: "baixo" })).toBe("C#");
    expect(cifraParaInstrumento("G/B", "G", { ...base, instrumento: "voz" })).toBe("");
  });
});

describe("ChordPro", () => {
  it("separa acorde e letra, inclusive antes do primeiro acorde", () => {
    expect(lerLinha("A[G]men")).toEqual([{ acorde: "", texto: "A" }, { acorde: "G", texto: "men" }]);
  });
  it("lê metadados, estrofe e refrão", () => {
    const canto = lerCanto("x", "{title: Um: dois}\n{key: G}\n{meta: tempo advento}\n# oculto\n[G]a\n\n{soc}\nb\n{eoc}\nc");
    expect(canto.titulo).toBe("Um: dois");
    expect(canto.metadados["tempo"]).toBe("advento");
    expect(canto.estrofes.map((e) => e.refrao)).toEqual([false, true, false]);
  });
  it("recusa cifra sem tom, mas aceita canto só com letra", () => {
    expect(() => lerCanto("santo", "{title: Santo}\n[G]Santo")).toThrow("santo.cho");
    expect(lerCanto("santo", "{title: Santo}\nSanto").tom).toBe("");
  });
});

describe("quebra de linha", () => {
  it("mantém juntos os pedaços da mesma palavra", () => {
    const palavras = agruparPalavras(lerLinha("[G]in ex[D]sili[A]o, fim"));
    expect(palavras.map((p) => p.map((t) => t.texto).join(""))).toEqual(["in ", "exsilio, ", "fim"]);
    expect(palavras[1]?.map((t) => t.acorde)).toEqual(["", "D", "A"]);
  });
  it("preserva acorde sem letra", () => {
    expect(agruparPalavras(lerLinha("[G][D]"))).toEqual([[{ acorde: "G", texto: "" }, { acorde: "D", texto: "" }]]);
  });
});

describe("tecla única", () => {
  it("aceita espaço e pedal", () => {
    expect([comandoDaTecla(" "), comandoDaTecla("PageDown"), comandoDaTecla("x")]).toEqual(["avancar", "avancar", undefined]);
  });
  it("rola antes de trocar de canto", () => {
    expect(proximaRolagem({ scrollTop: 0, clientHeight: 100, scrollHeight: 150 })).toBe(50);
    expect(proximaRolagem({ scrollTop: 50, clientHeight: 100, scrollHeight: 150 })).toBeNull();
  });
});
