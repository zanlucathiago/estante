import { el } from "./dom";
import { ATORES, quemFazNa, type Ator, type Atuacao } from "./quem-faz";
import type { Etapa } from "./roteiro-missa";

/**
 * Bloco "Quem faz o quê" de uma parada: uma linha por participante (padre,
 * povo, músicos e os outros), na ordem de ATORES, cada ação com sua fonte.
 * O resumo da música da etapa entra como a primeira ação dos músicos.
 */

const ORDEM = Object.keys(ATORES) as Ator[];

function linhaDoAtor(ator: Ator, acoes: readonly Atuacao[]): HTMLElement {
  const itens = acoes.map((a) => el("li", "", `${a.faz} `, ...(a.ref ? [el("span", "fonte-etapa", a.ref)] : [])));
  return el("div", `atuacao ator-${ator}`, el("span", "nome-ator", ATORES[ator]), el("ul", "", ...itens));
}

/**
 * Ações da etapa agrupadas por participante.
 * Ex.: `cartao.append(quemFazOQue(etapaCreio))`.
 */
export function quemFazOQue(etapa: Etapa): HTMLElement {
  const daMusica: Atuacao = { ator: "musicos", faz: etapa.musica, ref: "" };
  const acoes = [daMusica, ...(quemFazNa(etapa.nome)?.acoes ?? [])];
  const linhas = ORDEM.flatMap((ator) => {
    const doAtor = acoes.filter((a) => a.ator === ator);
    return doAtor.length > 0 ? [linhaDoAtor(ator, doAtor)] : [];
  });
  return el("div", "atuacoes", el("p", "marca-dia", "Quem faz o quê"), ...linhas);
}

/** Selo com a postura do povo, para o título fechado do cartão. */
export function seloDePostura(etapa: Etapa): HTMLElement[] {
  const postura = quemFazNa(etapa.nome)?.postura;
  return postura ? [el("span", "postura", `povo ${postura}`)] : [];
}
