import { el } from "./dom";
import { FONTES_DAS_FALAS, type Fala, type Quem } from "./falas-da-missa";

/**
 * Uma fala como nos folhetos: "P." para o padre, "T." para todos.
 * As falas entram na sequência da missa em tela-sequencia.ts.
 */

const SIGLAS: Readonly<Record<Quem, string>> = { padre: "P.", povo: "T.", leitor: "L.", ministro: "M.", rubrica: "" };
const TITULOS: Readonly<Record<Quem, string>> = {
  padre: "Padre (ou diácono)", povo: "Todos", leitor: "Leitor, salmista ou cantor", ministro: "Quem distribui a comunhão", rubrica: "Indicação",
};

/**
 * Linha de uma fala, com a sigla de quem diz.
 * Ex.: `lista.append(linhaDeFala({ quem: "povo", texto: "Amém." }))`.
 */
export function linhaDeFala(fala: Fala): HTMLElement {
  const linha = el("p", `fala fala-${fala.quem}`);
  if (fala.quem !== "rubrica") {
    const sigla = el("span", "quem", SIGLAS[fala.quem]);
    sigla.title = TITULOS[fala.quem];
    linha.append(sigla);
  }
  linha.append(el("span", "texto-fala", fala.texto));
  return linha;
}

/** Links dos folhetos citados nas falas, para o rodapé de fontes. */
export function fontesDasFalas(): ReadonlyArray<readonly [string, string]> {
  return Object.entries(FONTES_DAS_FALAS).map(([sigla, [nome, endereco]]) => [`${sigla}: ${nome}`, endereco] as const);
}
