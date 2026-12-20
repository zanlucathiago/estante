import type { Armazem } from "./preferencias";
import { lerMissa, type ItemDeMissa, type Missa } from "./missa";

/**
 * Roteiros montados no próprio app, guardados no aparelho (localStorage).
 * O formato é o mesmo de `missas/*.json`: dá para exportar e versionar.
 */

const PREFIXO = "roteiro:";
const INDICE = "roteiros";

function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Identificador estável a partir da data e do título. Ex.: `idDoRoteiro("2026-12-19", "Natal")` → `"2026-12-19-natal"`. */
export function idDoRoteiro(data: string, titulo: string): string {
  const resumo = semAcento(titulo).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return `${data}-${resumo || "missa"}`;
}

/** Texto do arquivo, igual aos de `missas/`. Ex.: `paraJson(missa)`. */
export function paraJson({ data, titulo, itens }: Missa): string {
  const limpos: ItemDeMissa[] = itens.map(({ momento, canto, tom, nota }) =>
    ({ momento, canto, ...(tom ? { tom } : {}), ...(nota ? { nota } : {}) }));
  return `${JSON.stringify({ data, titulo, itens: limpos }, null, 2)}\n`;
}

/** Guarda e lê os roteiros locais. Ex.: `new Roteiros(localStorage).listar()`. */
export class Roteiros {
  constructor(private readonly armazem: Armazem) {}

  private ids(): string[] {
    try {
      const lidos: unknown = JSON.parse(this.armazem.getItem(INDICE) ?? "[]");
      return Array.isArray(lidos) ? lidos.filter((id): id is string => typeof id === "string") : [];
    } catch {
      return [];
    }
  }

  listar(): Missa[] {
    return this.ids().flatMap((id) => {
      const fonte = this.armazem.getItem(PREFIXO + id);
      if (!fonte) return [];
      // Roteiro corrompido não derruba a tela inicial; só some da lista.
      try { return [{ ...lerMissa(id, fonte), local: true }]; } catch { return []; }
    });
  }

  ler(id: string): Missa | undefined {
    return this.listar().find((missa) => missa.id === id);
  }

  /** Salva e devolve o id; trocar data ou título muda o id e apaga o antigo. */
  salvar(missa: Missa, idAntigo?: string): string {
    const id = idDoRoteiro(missa.data, missa.titulo);
    this.armazem.setItem(PREFIXO + id, paraJson(missa));
    const ids = this.ids().filter((outro) => outro !== id && outro !== idAntigo);
    this.armazem.setItem(INDICE, JSON.stringify([...ids, id]));
    if (idAntigo && idAntigo !== id) this.armazem.setItem(PREFIXO + idAntigo, "");
    return id;
  }

  apagar(id: string): void {
    this.armazem.setItem(INDICE, JSON.stringify(this.ids().filter((outro) => outro !== id)));
    this.armazem.setItem(PREFIXO + id, "");
  }
}
