// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { lerCanto } from "../src/chordpro";
import { buscaNoYoutube, desenharMidia, resolverAnexo } from "../src/midia";
import { notasDaMelodia } from "../src/partitura";
import { filtrarCantos, filtroVazio, telaDeCantos } from "../src/tela-cantos";
import type { NotaNoTempo, TocadorDeMelodia } from "../src/tocador";

class TocadorDeMelodiaFalso implements TocadorDeMelodia {
  tocadas: readonly NotaNoTempo[] = [];
  parou = false;
  tocarMelodia(notas: readonly NotaNoTempo[]): void { this.tocadas = notas; }
  parar(): void { this.parou = true; }
}

const ABC = "X:1\nM:4/4\nL:1/4\nQ:1/4=60\nK:G\nG A B2|]";
const CANTO = lerCanto("x", [
  "{title: Ó luz do Senhor}", "{key: G}", "{meta: momento comunhão}", "{meta: tempo advento}", "{meta: origem equipe}",
  "{meta: audio x.mp3}", "{meta: audio https://youtu.be/abcdefghijk}", "{meta: partitura x.pdf}", "{meta: link https://www.hinariovirtual.com.br/musics/1}",
  "{start_of_abc}", ...ABC.split("\n"), "{end_of_abc}", "[G]Ó luz",
].join("\n"));
const OUTRO = lerCanto("y", "{title: Glória}\n{meta: momento glória}\n{meta: tempo ordinário}\nGlória a Deus");

describe("leitura de mídia no ChordPro", () => {
  it("guarda metadados repetidos e a melodia, sem virar letra", () => {
    expect(CANTO.listas["audio"]).toEqual(["x.mp3", "https://youtu.be/abcdefghijk"]);
    expect(CANTO.abc).toBe(ABC);
    expect(CANTO.estrofes).toHaveLength(1);
  });
});

describe("filtro de cantos", () => {
  it("filtra por momento sem acento, tempo, equipe e termos da letra", () => {
    const todos = [CANTO, OUTRO];
    expect(filtrarCantos(todos, { ...filtroVazio(), momento: "comunhao" })).toEqual([CANTO]);
    expect(filtrarCantos(todos, { ...filtroVazio(), tempo: "ordinário" })).toEqual([OUTRO]);
    expect(filtrarCantos(todos, { ...filtroVazio(), soEquipe: true })).toEqual([CANTO]);
    expect(filtrarCantos(todos, { ...filtroVazio(), busca: "gloria deus" })).toEqual([OUTRO]);
  });
  it("a tela troca o filtro ao tocar no chip", () => {
    const filtro = filtroVazio();
    const tela = telaDeCantos([CANTO, OUTRO], filtro);
    [...tela.querySelectorAll<HTMLButtonElement>(".chip")].find((c) => c.textContent === "Glória")!.click();
    expect([filtro.momento, tela.querySelector(".contagem")?.textContent]).toEqual(["glória", "1 canto"]);
  });
});

describe("ouvir e partitura", () => {
  const anexos = new Map([["x.mp3", "/assets/x.mp3"], ["x.pdf", "/assets/x.pdf"]]);
  it("resolve arquivo local pelo nome e deixa URL como está", () => {
    expect([resolverAnexo("pasta/x.mp3", anexos), resolverAnexo("https://a.b/c", anexos), resolverAnexo("y.mp3", anexos)])
      .toEqual(["/assets/x.mp3", "https://a.b/c", undefined]);
    expect(buscaNoYoutube("Santo")).toContain("Santo%20canto%20cat%C3%B3lico");
  });
  it("mostra player, vídeo sob demanda, PDF, links e melodia tocável", () => {
    const tocador = new TocadorDeMelodiaFalso();
    const midia = desenharMidia(CANTO, { anexos, passos: 2, tocador });
    expect(midia.querySelector("audio")?.getAttribute("src")).toBe("/assets/x.mp3");
    expect(midia.querySelector("iframe")).toBeNull();
    [...midia.querySelectorAll("button")].find((b) => b.textContent === "▶ Ver vídeo aqui")!.click();
    expect(midia.querySelector("iframe")?.src).toBe("https://www.youtube-nocookie.com/embed/abcdefghijk");
    expect(midia.textContent).toContain("Hinário Virtual");
    [...midia.querySelectorAll("button")].find((b) => b.textContent === "▶ Tocar melodia")!.click();
    expect(tocador.tocadas.map((n) => n.midi)).toEqual([69, 71, 73]);
  });
  it("calcula o tempo das notas em segundos", () => {
    expect(notasDaMelodia(ABC, 0)).toEqual([
      { midi: 67, inicio: 0, duracao: 1 }, { midi: 69, inicio: 1, duracao: 1 }, { midi: 71, inicio: 2, duracao: 2 }]);
  });
});
