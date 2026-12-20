// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { telaAfinador, type Microfone } from "../src/tela-afinador";
import type { Armazem } from "../src/preferencias";
import type { Tocador } from "../src/tocador";

class ArmazemFalso implements Armazem {
  private readonly valores = new Map<string, string>();
  getItem(chave: string): string | null { return this.valores.get(chave) ?? null; }
  setItem(chave: string, valor: string): void { this.valores.set(chave, valor); }
}

class TocadorFalso implements Tocador {
  readonly tocados: number[][] = [];
  tocar(...grupos: ReadonlyArray<readonly number[]>): void { this.tocados.push(...grupos.map((g) => [...g])); }
}

/** Microfone que "ouve" uma corda fixa, um pouco abaixo do Lá (A2 = 110 Hz). */
class MicrofoneFalso implements Microfone {
  fechado = false;
  constructor(private readonly hz: number) {}
  async abrir() {
    const amostras = Float32Array.from({ length: 4096 }, (_, i) => Math.sin((2 * Math.PI * this.hz * i) / 48_000));
    return { taxa: 48_000, ler: () => amostras, fechar: () => { this.fechado = true; } };
  }
}

class MicrofoneNegado implements Microfone {
  async abrir(): Promise<never> { throw new Error("NotAllowedError"); }
}

const esperar = (): Promise<void> => new Promise((pronto) => setTimeout(pronto, 0));

describe("tela do afinador", () => {
  it("mostra a corda e manda apertar quando está abaixo", async () => {
    const microfone = new MicrofoneFalso(108);
    const { tela, encerrar } = telaAfinador(new ArmazemFalso(), new TocadorFalso(), microfone);
    await esperar();
    expect(tela.querySelector(".afinador-nota")?.textContent).toBe("A2");
    expect(tela.querySelector(".afinador-estado")?.textContent).toContain("abaixo: aperte");
    encerrar();
    expect(microfone.fechado).toBe(true);
  });
  it("toca a nota de referência e troca de instrumento", () => {
    const armazem = new ArmazemFalso();
    const tocador = new TocadorFalso();
    const { tela, encerrar } = telaAfinador(armazem, tocador, new MicrofoneFalso(110));
    tela.querySelector<HTMLButtonElement>(".cordas button")?.click();
    const lista = tela.querySelector("select")!;
    lista.value = "baixo4";
    lista.dispatchEvent(new Event("change"));
    expect([tocador.tocados, armazem.getItem("afinacao"), tela.querySelectorAll(".cordas button").length]).toEqual([[[40]], "baixo4", 4]);
    encerrar();
  });
  it("explica quando o microfone é negado", async () => {
    const { tela } = telaAfinador(new ArmazemFalso(), new TocadorFalso(), new MicrofoneNegado());
    await esperar();
    expect(tela.querySelector(".afinador-estado")?.textContent).toContain("Permita o acesso ao microfone");
  });
});
