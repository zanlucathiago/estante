import { el } from "./dom";
import { FONTES_DAS_FALAS, ehAlternativas, type Alternativa, type Alternativas, type Fala, type FalasDaEtapa, type Quem } from "./falas-da-missa";

/**
 * Desenha as falas de uma parada como um diálogo: "P." para o padre, "T."
 * para todos, como nos folhetos. Fórmulas alternativas ficam lado a lado,
 * na horizontal, para ler como escolhas e não como sequência.
 */

const SIGLAS: Readonly<Record<Quem, string>> = { padre: "P.", povo: "T.", leitor: "L.", ministro: "M.", rubrica: "" };
const TITULOS: Readonly<Record<Quem, string>> = {
  padre: "Padre (ou diácono)", povo: "Todos", leitor: "Leitor, salmista ou cantor", ministro: "Quem distribui a comunhão", rubrica: "Indicação",
};

function linhaDeFala(fala: Fala): HTMLElement {
  const linha = el("p", `fala fala-${fala.quem}`);
  if (fala.quem !== "rubrica") {
    const sigla = el("span", "quem", SIGLAS[fala.quem]);
    sigla.title = TITULOS[fala.quem];
    linha.append(sigla);
  }
  linha.append(el("span", "texto-fala", fala.texto));
  return linha;
}

function colunaDaOpcao(opcao: Alternativa): HTMLElement {
  return el("div", "opcao-fala", el("span", "nome-opcao", opcao.nome), ...opcao.falas.map(linhaDeFala),
    el("span", "fonte-etapa", opcao.fonte));
}

function alternativasLadoALado(bloco: Alternativas): HTMLElement {
  const colunas = bloco.opcoes.flatMap((o, i) => i === 0 ? [colunaDaOpcao(o)] : [el("span", "ou", "ou"), colunaDaOpcao(o)]);
  return el("div", "alternativas-falas", el("p", "rotulo-alternativas", bloco.rotulo), el("div", "opcoes-falas", ...colunas));
}

/**
 * Bloco "O que se diz" de uma parada.
 * Ex.: `cartao.append(dialogo(F_CREIO))`.
 */
export function dialogo(falas: FalasDaEtapa): HTMLElement {
  const blocos = falas.blocos.map((b) => ehAlternativas(b) ? alternativasLadoALado(b) : linhaDeFala(b));
  return el("div", "falas", el("p", "marca-dia", "O que se diz"), ...blocos, el("p", "fonte-etapa", falas.fonte));
}

/** Links dos folhetos citados nas falas, para o rodapé de fontes. */
export function fontesDasFalas(): ReadonlyArray<readonly [string, string]> {
  return Object.entries(FONTES_DAS_FALAS).map(([sigla, [nome, endereco]]) => [`${sigla}: ${nome}`, endereco] as const);
}
