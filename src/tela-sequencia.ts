import { el } from "./dom";
import { linhaDeFala } from "./tela-falas";
import type { Etapa } from "./roteiro-missa";
import {
  ATORES, ehAlternativas, ehAto, ehFala, sequenciaDe,
  type Alternativa, type Alternativas, type Ato, type Passo,
} from "./sequencia-da-missa";

/**
 * O passo a passo de uma parada, de cima para baixo na ordem em que
 * acontece: atos de cada participante (com a fonte) e falas (P., T.)
 * intercalados. Fórmulas que se excluem ficam lado a lado, com "ou".
 */

function linhaDeAto(ato: Ato): HTMLElement {
  const fonte = ato.ref ? [el("span", "fonte-etapa", ato.ref)] : [];
  return el("p", `ato ator-${ato.ator}`, el("span", "nome-ator", ATORES[ato.ator]), el("span", "texto-ato", `${ato.faz} `, ...fonte));
}

function colunaDaOpcao(opcao: Alternativa, etapa: Etapa): HTMLElement {
  return el("div", "opcao-fala", el("span", "nome-opcao", opcao.nome), ...opcao.passos.map((p) => linhaDoPasso(p, etapa)),
    el("span", "fonte-etapa", opcao.fonte));
}

function alternativasLadoALado(bloco: Alternativas, etapa: Etapa): HTMLElement {
  const colunas = bloco.opcoes.flatMap((o, i) => {
    const coluna = colunaDaOpcao(o, etapa);
    return i === 0 ? [coluna] : [el("span", "ou", "ou"), coluna];
  });
  return el("div", "alternativas-falas", el("p", "rotulo-alternativas", bloco.rotulo), el("div", "opcoes-falas", ...colunas));
}

function linhaDoPasso(passo: Passo, etapa: Etapa): HTMLElement {
  if (ehAlternativas(passo)) return alternativasLadoALado(passo, etapa);
  if (ehFala(passo)) return linhaDeFala(passo);
  if (ehAto(passo)) return linhaDeAto(passo);
  return linhaDeAto({ ator: "musicos", faz: etapa.musica, ref: "" });
}

/**
 * Bloco "Passo a passo" de uma parada.
 * Ex.: `cartao.append(passoAPasso(etapaCreio))`.
 */
export function passoAPasso(etapa: Etapa): HTMLElement {
  const sequencia = sequenciaDe(etapa.nome);
  if (!sequencia) throw new Error(`Etapa "${etapa.nome}" sem sequência; esperava uma chave em SEQUENCIAS`);
  const fonte = sequencia.fonte ? [el("p", "fonte-etapa", `Falas conferidas em: ${sequencia.fonte}`)] : [];
  return el("div", "sequencia", el("p", "marca-dia", "Passo a passo"), ...sequencia.passos.map((p) => linhaDoPasso(p, etapa)), ...fonte);
}

/** Selo com a postura do povo, para o título fechado do cartão. */
export function seloDePostura(etapa: Etapa): HTMLElement[] {
  const postura = sequenciaDe(etapa.nome)?.postura;
  return postura ? [el("span", "postura", `povo ${postura}`)] : [];
}
