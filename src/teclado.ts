export type Comando =
  | "avancar" | "recuar" | "proximo" | "anterior"
  | "tomAcima" | "tomAbaixo" | "fonteMaior" | "fonteMenor" | "sair";

// Pedais Bluetooth de virar página costumam enviar PageDown/PageUp ou as setas.
const COMANDOS: Readonly<Record<string, Comando>> = {
  " ": "avancar", PageDown: "avancar", ArrowDown: "avancar",
  PageUp: "recuar", ArrowUp: "recuar",
  ArrowRight: "proximo", ArrowLeft: "anterior",
  "+": "tomAcima", "=": "tomAcima", "-": "tomAbaixo",
  "]": "fonteMaior", "[": "fonteMenor", Escape: "sair",
};

/** Traduz a tecla. Ex.: `comandoDaTecla("PageDown")` → `"avancar"`. */
export function comandoDaTecla(tecla: string): Comando | undefined {
  return COMANDOS[tecla];
}

export interface AreaRolavel { scrollTop: number; clientHeight: number; scrollHeight: number }

/** Próxima posição de rolagem, ou `null` se o canto acabou. Mantém 15% da tela como contexto. */
export function proximaRolagem(area: AreaRolavel): number | null {
  const fim = area.scrollHeight - area.clientHeight;
  if (area.scrollTop >= fim - 2) return null;
  return Math.min(fim, area.scrollTop + area.clientHeight * 0.85);
}
