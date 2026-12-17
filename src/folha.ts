import { distancia, notaDoBaixo, transporAcorde, transporTom } from "./acorde";
import type { Canto, Estrofe, Trecho } from "./chordpro";
import { botao, el } from "./dom";
import { lerNota, notasDoAcorde } from "./notas";
import type { Instrumento } from "./preferencias";
import type { Tocador } from "./tocador";

export interface OpcoesDaFolha {
  tom: string;
  instrumento: Instrumento;
  capo: number;
  /** Ausente no modo missa: um toque sem querer não pode soar na igreja. */
  tocador?: Tocador | undefined;
}

/** Só o violão usa capotraste; nos demais a cifra é o som real. */
function capoEfetivo({ instrumento, capo }: OpcoesDaFolha): number {
  return instrumento === "violao" ? capo : 0;
}

/** Cifra que o músico lê. Ex.: canto em G, capo 2 no violão: `"G"` → `"F"`. */
export function cifraParaInstrumento(acorde: string, tomOriginal: string, opcoes: OpcoesDaFolha): string {
  if (!acorde || opcoes.instrumento === "voz") return "";
  const capo = capoEfetivo(opcoes);
  const formato = transporTom(opcoes.tom, -capo);
  const transposto = transporAcorde(acorde, distancia(tomOriginal, opcoes.tom) - capo, formato);
  return opcoes.instrumento === "baixo" ? notaDoBaixo(transposto) : transposto;
}

/**
 * Agrupa trechos por palavra, para a quebra de linha em tela estreita nunca
 * cair no meio dela. Ex.: `"[G]Glo[D]ria a"` → `[[Glo, "ria "], [a]]`.
 */
export function agruparPalavras(linha: readonly Trecho[]): Trecho[][] {
  const pedacos = linha.flatMap(({ acorde, texto }) =>
    (texto.match(/\S*\s+|\S+/g) ?? [""]).map((parte, i) => ({ acorde: i ? "" : acorde, texto: parte })));
  const palavras: Trecho[][] = [[]];
  for (const pedaco of pedacos) {
    palavras.at(-1)?.push(pedaco);
    if (/\s$/.test(pedaco.texto)) palavras.push([]);
  }
  return palavras.filter((palavra) => palavra.length > 0);
}

/** Cifra tocável. O som é o real: com capo, difere do formato escrito. */
function desenharCifra(trecho: Trecho, canto: Canto, opcoes: OpcoesDaFolha): HTMLElement {
  const { tocador, tom, instrumento } = opcoes;
  const cifra = cifraParaInstrumento(trecho.acorde, canto.tom, opcoes);
  const notas = notasDoAcorde(transporAcorde(trecho.acorde, distancia(canto.tom, tom), tom));
  if (!tocador || !notas.length) return el("b", "cifra", cifra);
  const tecla = botao(cifra, () => tocador.tocar(instrumento === "baixo" ? notas.slice(0, 1) : notas), `Tocar ${cifra}`);
  tecla.className = "cifra";
  return tecla;
}

function desenharTrecho(trecho: Trecho, canto: Canto, opcoes: OpcoesDaFolha, comCifra: boolean): HTMLElement {
  if (!comCifra) return el("span", "trecho", trecho.texto);
  return el("span", "trecho", desenharCifra(trecho, canto, opcoes), el("span", "letra", trecho.texto));
}

function desenharEstrofe(estrofe: Estrofe, canto: Canto, opcoes: OpcoesDaFolha): HTMLElement {
  const linhas = estrofe.linhas.map((linha) => {
    // Verso sem acorde não reserva altura de cifra: cabe mais letra por tela.
    const comCifra = Boolean(canto.tom) && opcoes.instrumento !== "voz" && linha.some((trecho) => trecho.acorde);
    const desenharPalavra = (palavra: Trecho[]): HTMLElement =>
      el("span", "palavra", ...palavra.map((trecho) => desenharTrecho(trecho, canto, opcoes, comCifra)));
    return el("p", "linha", ...agruparPalavras(linha).map(desenharPalavra));
  });
  return el("section", estrofe.refrao ? "estrofe refrao" : "estrofe", ...linhas);
}

function descreverTom(opcoes: OpcoesDaFolha): string {
  if (!opcoes.tom) return "só letra, falta a cifra";
  const capo = capoEfetivo(opcoes);
  if (!capo) return `Tom: ${opcoes.tom}`;
  return `Tom: ${opcoes.tom} · capo ${capo}, formato de ${transporTom(opcoes.tom, -capo)}`;
}

/** Botão que dá o tom e, quando a partitura a informa, a primeira nota da voz. */
function desenharEntoacao(canto: Canto, { tocador, tom }: OpcoesDaFolha): HTMLElement[] {
  if (!tocador || !canto.tom) return [];
  const acorde = notasDoAcorde(tom);
  if (!canto.notaInicial) return [el("p", "entoacao", botao("♪ Dar o tom", () => tocador.tocar(acorde)))];
  const passos = distancia(canto.tom, tom);
  const nome = transporAcorde(canto.notaInicial.slice(0, -1), passos, tom);
  const tocar = (): void => tocador.tocar(acorde, [lerNota(canto.notaInicial) + passos]);
  return [el("p", "entoacao", botao(`♪ Dar o tom e a nota inicial (${nome})`, tocar))];
}

/** Desenha o canto completo. Ex.: `desenharFolha(canto, { tom: "F", instrumento: "voz", capo: 0 })`. */
export function desenharFolha(canto: Canto, opcoes: OpcoesDaFolha): HTMLElement {
  const aviso = canto.metadados["situacao"] === "conferir" ? " · cifra a conferir" : "";
  return el("article", "folha",
    el("h2", "", canto.titulo),
    el("p", "detalhe", `${canto.autor ? `${canto.autor} · ` : ""}${descreverTom(opcoes)}${aviso}`),
    ...desenharEntoacao(canto, opcoes),
    ...canto.estrofes.map((estrofe) => desenharEstrofe(estrofe, canto, opcoes)));
}
