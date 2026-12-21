/**
 * Abre e fecha um painel por um botão. O painel começa fechado; a caixa que
 * envolve os dois ganha a classe "recolhido" enquanto ele está fechado.
 * Ex.: `const painel = abreEFecha(botao, lista, caixa); painel.mostrar(true);`
 */

export interface PainelRecolhivel {
  aberto: () => boolean;
  mostrar: (abrir: boolean) => void;
}

export function abreEFecha(botao: HTMLButtonElement, painel: HTMLElement, caixa: HTMLElement): PainelRecolhivel {
  let aberto = false;
  const mostrar = (abrir: boolean): void => {
    aberto = abrir;
    painel.hidden = !abrir;
    caixa.classList.toggle("recolhido", !abrir);
    botao.setAttribute("aria-expanded", String(abrir));
  };
  botao.type = "button";
  // stopPropagation: um painel dentro de outro não pode abrir ou fechar o de fora.
  botao.addEventListener("click", (evento) => { evento.stopPropagation(); mostrar(!aberto); });
  mostrar(false);
  return { aberto: () => aberto, mostrar };
}
