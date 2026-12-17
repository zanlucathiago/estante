import { lerCanto, type Canto } from "./chordpro";
import { lerMissa, type Missa } from "./missa";

export interface Acervo { cantos: Map<string, Canto>; missas: Missa[]; erros: string[] }

type Arquivos = Readonly<Record<string, string>>;

function idDoCaminho(caminho: string): string {
  return (caminho.split("/").pop() ?? caminho).replace(/\.[^.]+$/, "");
}

/**
 * Monta o acervo a partir dos arquivos. Arquivo com erro vira aviso, para um
 * canto mal formatado não derrubar o app no meio da missa.
 * Ex.: `montarAcervo({ "a/santo.cho": "..." }, {})`.
 */
export function montarAcervo(cantosBrutos: Arquivos, missasBrutas: Arquivos): Acervo {
  const erros: string[] = [];
  const tentar = <T>(ler: () => T): T[] => {
    try { return [ler()]; } catch (erro) { erros.push(String(erro)); return []; }
  };
  const cantos = Object.entries(cantosBrutos)
    .flatMap(([caminho, fonte]) => tentar(() => lerCanto(idDoCaminho(caminho), fonte)))
    .sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
  const missas = Object.entries(missasBrutas)
    .flatMap(([caminho, fonte]) => tentar(() => lerMissa(idDoCaminho(caminho), fonte)))
    .sort((a, b) => b.data.localeCompare(a.data));
  return { cantos: new Map(cantos.map((canto) => [canto.id, canto])), missas, erros };
}
