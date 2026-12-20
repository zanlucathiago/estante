import { describe, expect, it } from "vitest";
import { AFINACOES, cifraDaNota, detectarFrequencia, lerAfinacao, midiDe, nomeDaNota } from "../src/afinador";
import { frequencia } from "../src/tocador";

const TAXA = 48_000;

/** Corda de verdade tem harmônicos mais fortes que a fundamental em graves. */
function corda(hz: number, tamanho = 4096): Float32Array {
  return Float32Array.from({ length: tamanho }, (_, i) => {
    const t = i / TAXA;
    return 0.3 * Math.sin(2 * Math.PI * hz * t) + 0.4 * Math.sin(4 * Math.PI * hz * t) + 0.2 * Math.sin(6 * Math.PI * hz * t);
  });
}

describe("afinador", () => {
  it.each([["Mi grave do violão", 82.41], ["Mi agudo", 329.63], ["Mi do baixo", 41.2], ["Si do baixo de 5", 30.87], ["Lá 440", 440]])(
    "acha a frequência: %s", (_, hz) => {
      expect(detectarFrequencia(corda(hz), TAXA)).toBeCloseTo(hz, 0);
    });
  it("ignora silêncio", () => {
    expect(detectarFrequencia(new Float32Array(4096), TAXA)).toBeNull();
  });
  it("diz a corda mais próxima e o desvio em centésimos", () => {
    const { violao } = AFINACOES;
    expect(lerAfinacao(frequencia(45) * 2 ** (-20 / 1200), violao!.cordas)).toMatchObject({ corda: 45, desvio: -20 });
    expect(lerAfinacao(frequencia(64), violao!.cordas)).toMatchObject({ corda: 64, desvio: 0 });
  });
  it("dá nome às notas", () => {
    expect([nomeDaNota(40), cifraDaNota(28), Math.round(midiDe(440))]).toEqual(["Mi 2", "E1", 69]);
  });
});
