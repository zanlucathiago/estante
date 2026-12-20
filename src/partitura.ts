import abcjs from "abcjs";
import { botao, el } from "./dom";
import type { NotaNoTempo, TocadorDeMelodia } from "./tocador";

/**
 * Melodia em notação ABC (https://abcnotation.com/wiki/abc:standard:v2.1):
 * desenha a partitura e toca no aparelho, sem internet.
 *
 * abcjs (MIT, https://github.com/paulrosen/abcjs) só desenha e calcula as
 * notas; o som é o do nosso tocador, porque o da biblioteca baixa timbres
 * da internet e precisamos funcionar offline.
 */

const SEGUNDOS_POR_SEMIBREVE_A_UMA_SEMINIMA_POR_MINUTO = 240;

/** Notas com tempo, já transpostas. Ex.: `notasDaMelodia("X:1\nK:C\nC D", 2)` → Ré e Mi. */
export function notasDaMelodia(abc: string, passos: number): NotaNoTempo[] {
  const [tune] = abcjs.renderAbc(document.createElement("div"), abc, {});
  if (!tune) return [];
  const { tempo, tracks } = tune.setUpAudio({ midiTranspose: passos });
  const segundos = SEGUNDOS_POR_SEMIBREVE_A_UMA_SEMINIMA_POR_MINUTO / (tempo || 80);
  return tracks.flatMap((faixa) => faixa.flatMap((item) =>
    item.cmd === "note" ? [{ midi: item.pitch, inicio: item.start * segundos, duracao: item.duration * segundos }] : []));
}

/**
 * Partitura desenhada no tom escolhido, com botões de tocar e parar.
 * Ex.: `desenharMelodia(canto.abc, 2, tocador)`.
 */
export function desenharMelodia(abc: string, passos: number, tocador?: TocadorDeMelodia): HTMLElement {
  const pauta = el("div", "pauta");
  const caixa = el("section", "melodia", pauta);
  // Desenha só depois de entrar na página: a largura vem do contêiner.
  queueMicrotask(() => abcjs.renderAbc(pauta, abc, { responsive: "resize", visualTranspose: passos, add_classes: true }));
  if (!tocador) return caixa;
  const tocar = botao("▶ Tocar melodia", () => tocador.tocarMelodia(notasDaMelodia(abc, passos)));
  caixa.prepend(el("div", "acoes-midia", tocar, botao("■ Parar", () => tocador.parar())));
  return caixa;
}
