import type { Canto } from "./chordpro";
import { el } from "./dom";
import type { Etapa } from "./roteiro-missa";
import { cartaoDeCanto, doTempo, servePara } from "./tela-cantos";

/**
 * Os cantos do acervo que servem a uma parada do caminho da missa, abertos
 * ao tocar no cartão. Os do tempo da próxima celebração vêm primeiro.
 */

const POR_VEZ = 10;

export interface OpcoesDosCantos {
  cantos: readonly Canto[];
  tempo: string;
}

/**
 * Cantos da etapa, primeiro os do tempo pedido, depois por título.
 * Ex.: `cantosParaEtapa(comunhao, cantos, "advento")`.
 */
export function cantosParaEtapa(etapa: Etapa, cantos: readonly Canto[], tempo: string): Canto[] {
  const servem = cantos.filter((c) => etapa.momentos.some((m) => servePara(c, m)));
  const peso = (c: Canto): number => doTempo(c, tempo) ? 0 : 1;
  return servem.sort((a, b) => peso(a) - peso(b) || a.titulo.localeCompare(b.titulo, "pt-BR"));
}

function listaPaginada(cantos: readonly Canto[]): HTMLElement {
  const lista = el("ul", "lista-cantos");
  const caixa = el("div", "cantos-etapa", lista);
  const mostrarMais = (): void => {
    const inicio = lista.children.length;
    lista.append(...cantos.slice(inicio, inicio + POR_VEZ).map((c) => cartaoDeCanto(c)));
    caixa.querySelector(".mais")?.remove();
    const faltam = cantos.length - lista.children.length;
    if (faltam <= 0) return;
    const mais = el("button", "mais", `Mostrar mais ${Math.min(faltam, POR_VEZ)} de ${faltam}`);
    mais.type = "button";
    mais.addEventListener("click", (evento) => { evento.stopPropagation(); mostrarMais(); });
    caixa.append(mais);
  };
  mostrarMais();
  return caixa;
}

function rotulo(total: number, aberto: boolean): string {
  if (total === 0) return "Nenhum canto no acervo para este momento";
  const quantos = total === 1 ? "1 canto" : `${total} cantos`;
  return `♪ ${quantos} para este momento ${aberto ? "▴" : "▾"}`;
}

/**
 * Botão e lista que abrem ao tocar no cartão. Devolve os elementos para
 * acrescentar ao cartão; a lista só é montada na primeira abertura.
 */
export function cantosDaEtapa(etapa: Etapa, cartao: HTMLElement, opcoes: OpcoesDosCantos): HTMLElement[] {
  const cantos = cantosParaEtapa(etapa, opcoes.cantos, opcoes.tempo);
  const botao = el("button", "abrir-cantos", rotulo(cantos.length, false));
  botao.type = "button";
  botao.disabled = cantos.length === 0;
  botao.setAttribute("aria-expanded", "false");
  if (cantos.length === 0) return [botao];
  cartao.classList.add("tocavel");
  let lista: HTMLElement | undefined;
  const alternar = (): void => {
    const abrir = botao.getAttribute("aria-expanded") !== "true";
    lista ??= cartao.appendChild(listaPaginada(cantos));
    lista.hidden = !abrir;
    botao.setAttribute("aria-expanded", String(abrir));
    botao.textContent = rotulo(cantos.length, abrir);
  };
  cartao.addEventListener("click", (evento) => {
    // Ler as falas (ou rolar as alternativas) não deve abrir a lista de cantos.
    if ((evento.target as HTMLElement).closest(".cantos-etapa, .falas")) return;
    alternar();
  });
  return [botao];
}
