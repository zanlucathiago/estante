// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { lerCanto } from "../src/chordpro";
import { desenharFolha, type OpcoesDaFolha } from "../src/folha";
import { lerNota, notasDoAcorde } from "../src/notas";
import { frequencia, TocadorWebAudio, type Tocador } from "../src/tocador";

class TocadorFalso implements Tocador {
  readonly tocados: number[][] = [];
  tocar(...grupos: ReadonlyArray<readonly number[]>): void { this.tocados.push(...grupos.map((g) => [...g])); }
}

describe("notas", () => {
  it.each([
    ["C", [48, 60, 64, 67]], ["Am", [57, 60, 64, 69]], ["D/F#", [54, 62, 66, 69]],
    ["C7", [48, 60, 64, 67, 70]], ["F#m7", [54, 61, 64, 66, 69]], ["Dm6", [50, 62, 65, 69, 71]],
    ["C7M", [48, 60, 64, 67, 71]], ["Cmaj7", [48, 60, 64, 67, 71]], ["Cm7(b5)", [48, 60, 63, 66, 70]],
    ["C°", [48, 60, 63, 66]], ["Csus4", [48, 60, 65, 67]], ["C7/9", [48, 60, 62, 64, 67, 70]], ["N.C.", []],
  ])("acorde %s", (acorde, notas) => expect(notasDoAcorde(acorde)).toEqual(notas));
  it("lê nota com oitava e recusa o resto", () => {
    expect(["C4", "B3", "A4", "Cb4", "B#3"].map(lerNota)).toEqual([60, 59, 69, 59, 60]);
    expect(() => lerNota("H9")).toThrow("H9");
    expect(() => lerCanto("x", "{key: C}\n{meta: nota_inicial C}")).toThrow('"C"');
    expect(frequencia(69)).toBe(440);
  });
});

describe("folha tocável", () => {
  const CANTO = lerCanto("x", "{key: E}\n{meta: nota_inicial B3}\n[E]Um [B7]dois");
  const tocarTudo = (opcoes: Partial<OpcoesDaFolha>): number[][] => {
    const tocador = new TocadorFalso();
    const folha = desenharFolha(CANTO, { tom: "F", instrumento: "teclado", capo: 0, tocador, ...opcoes });
    folha.querySelectorAll("button").forEach((b) => b.click());
    return tocador.tocados;
  };
  const F = [53, 60, 65, 69];
  const C7 = [48, 60, 64, 67, 70];
  it("dá o tom, a nota inicial e os acordes no tom escolhido", () => {
    expect(tocarTudo({})).toEqual([F, [60], F, C7]);
  });
  it("com capo toca o som real, e o baixo só a nota dele", () => {
    expect(tocarTudo({ instrumento: "violao", capo: 1 })).toEqual([F, [60], F, C7]);
    expect(tocarTudo({ instrumento: "baixo" }).slice(2)).toEqual([[53], [48]]);
  });
  it("voz recebe só o tom, e sem tocador nada é tocável", () => {
    expect(tocarTudo({ instrumento: "voz" })).toEqual([F, [60]]);
    expect(desenharFolha(CANTO, { tom: "E", instrumento: "teclado", capo: 0 }).querySelector("button")).toBeNull();
  });
});

describe("TocadorWebAudio", () => {
  it("só abre o áudio no primeiro toque", () => {
    let aberturas = 0;
    const tocador = new TocadorWebAudio(() => { aberturas++; throw new Error("sem áudio"); });
    expect(aberturas).toBe(0);
    expect(() => tocador.tocar([60])).toThrow("sem áudio");
    expect(aberturas).toBe(1);
  });
});
