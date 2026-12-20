/** Roteiro de uma missa: a sequência de momentos e o canto de cada um. */

export interface ItemDeMissa { momento: string; canto: string | null; tom?: string; nota?: string }
export interface Missa {
  id: string;
  data: string;
  titulo: string;
  itens: ItemDeMissa[];
  /** Roteiro de demonstração: não é uma celebração, então não tem data para mostrar. */
  exemplo: boolean;
  /** Montada no app e guardada no aparelho, não em `missas/`. */
  local?: boolean;
}

function ehItem(valor: unknown): valor is ItemDeMissa {
  if (typeof valor !== "object" || valor === null) return false;
  const item = valor as Partial<Record<keyof ItemDeMissa, unknown>>;
  const opcional = (campo: unknown): boolean => campo === undefined || typeof campo === "string";
  return typeof item.momento === "string" && opcional(item.tom) && opcional(item.nota)
    && (item.canto === null || typeof item.canto === "string");
}

/** Lê e valida um arquivo de `missas/`. Ex.: `lerMissa("natal", '{"data":"2026-12-25",...}')`. */
export function lerMissa(id: string, fonte: string): Missa {
  const bruto = JSON.parse(fonte) as Partial<Record<keyof Missa, unknown>>;
  const { data, titulo, itens, exemplo = false } = bruto;
  const valido = typeof data === "string" && typeof titulo === "string" && typeof exemplo === "boolean"
    && Array.isArray(itens) && itens.every(ehItem);
  if (!valido) {
    throw new Error(`Missa inválida em "${id}.json": ${fonte.slice(0, 80)}. Esperado { data, titulo, itens: [{ momento, canto }], exemplo?: true }.`);
  }
  return { id, data, titulo, itens, exemplo };
}
