export type Instrumento = "teclado" | "violao" | "baixo" | "voz";
export const INSTRUMENTOS: Readonly<Record<Instrumento, string>> = {
  teclado: "Teclado", violao: "Violão", baixo: "Baixo", voz: "Voz",
};

export interface Armazem {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
}

class ArmazemEmMemoria implements Armazem {
  private readonly valores = new Map<string, string>();
  getItem(chave: string): string | null { return this.valores.get(chave) ?? null; }
  setItem(chave: string, valor: string): void { this.valores.set(chave, valor); }
}

/**
 * Navegadores de celular podem negar o localStorage a arquivo local; sem a
 * reserva em memória o app nem abriria. Ex.: `abrirArmazem(() => localStorage)`.
 */
export function abrirArmazem(obter: () => Armazem): Armazem {
  try {
    const armazem = obter();
    armazem.setItem("teste", "1");
    return armazem;
  } catch {
    return new ArmazemEmMemoria();
  }
}

const FONTE_PADRAO = 24;
const FONTE_MIN = 14;
const FONTE_MAX = 60;

/** Escolhas que sobrevivem a recarregar a página. Ex.: `new Preferencias(localStorage)`. */
export class Preferencias {
  constructor(private readonly armazem: Armazem) {}

  get instrumento(): Instrumento {
    const salvo = this.armazem.getItem("instrumento") ?? "";
    return salvo in INSTRUMENTOS ? (salvo as Instrumento) : "teclado";
  }
  set instrumento(valor: Instrumento) { this.armazem.setItem("instrumento", valor); }

  get fonte(): number {
    return Number(this.armazem.getItem("fonte")) || FONTE_PADRAO;
  }
  set fonte(valor: number) {
    this.armazem.setItem("fonte", String(Math.min(FONTE_MAX, Math.max(FONTE_MIN, valor))));
  }

  /** `contexto` separa o tom de um canto avulso do tom dele em cada missa. */
  tom(contexto: string, padrao: string): string {
    return this.armazem.getItem(`tom:${contexto}`) ?? padrao;
  }
  salvarTom(contexto: string, tom: string): void { this.armazem.setItem(`tom:${contexto}`, tom); }

  get capo(): number { return Number(this.armazem.getItem("capo")) || 0; }
  set capo(casa: number) { this.armazem.setItem("capo", String(casa)); }
}
