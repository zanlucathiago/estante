import { el } from "./dom";
import { AVISOS_DO_TEMPO, ROTEIRO, TIPOS_DE_DIA, type ParteDoRoteiro, type PassoDaMissa, type TipoDeDia } from "./roteiro-missa";

/**
 * Roteiro da missa do início ao fim, com um seletor de tipo de dia que
 * mostra o que é sempre feito, o que depende e o que sai naquele dia.
 */

const LEGENDA: ReadonlyArray<readonly [string, string]> = [
  ["sempre", "Sempre"], ["depende", "Opcional ou depende"], ["nao", "Não se faz neste dia"],
];

function linhaDoPasso(passo: PassoDaMissa, tipo: TipoDeDia): HTMLElement {
  const [estado, nota] = passo.situacao(tipo);
  const texto = el("div", "", el("span", "nome-passo", passo.nome));
  if (nota) texto.append(el("span", "nota-passo", nota));
  return el("li", `passo-missa ${estado}`, el("span", "marca-passo"), texto, el("span", "ref-passo", passo.ref));
}

function blocoDaParte(parte: ParteDoRoteiro, tipo: TipoDeDia): HTMLElement {
  return el("section", "parte-roteiro",
    el("h3", "", parte.nome, " ", el("span", "ref-passo", parte.ref)),
    el("ol", "", ...parte.passos.map((p) => linhaDoPasso(p, tipo))));
}

function seletorDeDia(tipo: TipoDeDia, aoTrocar: (novo: TipoDeDia) => void): HTMLElement {
  const chips = (Object.keys(TIPOS_DE_DIA) as TipoDeDia[]).map((chave) => {
    const b = el("button", chave === tipo ? "chip ativo" : "chip", TIPOS_DE_DIA[chave]);
    b.type = "button";
    b.setAttribute("aria-pressed", String(chave === tipo));
    b.addEventListener("click", () => aoTrocar(chave));
    return b;
  });
  return el("div", "linha-filtro", ...chips);
}

function legenda(): HTMLElement {
  return el("ul", "legenda-roteiro", ...LEGENDA.map(([estado, texto]) =>
    el("li", `passo-missa ${estado}`, el("span", "marca-passo"), texto)));
}

/**
 * Roteiro interativo; começa no tipo do dia indicado.
 * Ex.: `roteiroDaMissa("adv")` mostra o domingo do Advento, sem Glória.
 */
export function roteiroDaMissa(inicial: TipoDeDia): HTMLElement {
  const caixa = el("section", "roteiro-missa");
  const desenhar = (tipo: TipoDeDia): void => {
    const aviso = AVISOS_DO_TEMPO[tipo];
    const partes = ROTEIRO.map((parte) => blocoDaParte(parte, tipo));
    caixa.replaceChildren(seletorDeDia(tipo, desenhar), legenda(), ...(aviso ? [el("p", "nota", aviso)] : []), ...partes);
  };
  desenhar(inicial);
  return caixa;
}
