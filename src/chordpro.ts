import { lerNota } from "./notas";

/** Leitura do subconjunto de ChordPro usado no acervo (ver docs/04-acervo-e-direitos.md). */

export interface Trecho { acorde: string; texto: string }
export interface Estrofe { refrao: boolean; linhas: Trecho[][] }
export interface Canto {
  id: string;
  titulo: string;
  autor: string;
  /** Vazio quando só temos a letra: melhor mostrar sem cifra do que inventar um tom. */
  tom: string;
  /** Primeira nota da melodia no tom original, como "B3". Vazia sem partitura que a confirme. */
  notaInicial: string;
  metadados: Readonly<Record<string, string>>;
  estrofes: Estrofe[];
}

const DIRETIVA = /^\{\s*([^:}]+?)\s*(?::\s*(.*?))?\s*\}$/;
const INICIO_REFRAO = new Set(["start_of_chorus", "soc"]);
const FIM_REFRAO = new Set(["end_of_chorus", "eoc"]);
const TOM_VALIDO = /^[A-G][#b]?m?$/;

/** Separa acordes e letra. Ex.: `lerLinha("[G]Glo[D]ria")` → dois trechos. */
export function lerLinha(linha: string): Trecho[] {
  const partes = linha.split(/\[([^\]]*)\]/);
  const trechos: Trecho[] = partes[0] ? [{ acorde: "", texto: partes[0] }] : [];
  for (let i = 1; i < partes.length; i += 2) {
    trechos.push({ acorde: partes[i] ?? "", texto: partes[i + 1] ?? "" });
  }
  return trechos;
}

class LeitorDeCanto {
  readonly metadados: Record<string, string> = {};
  readonly estrofes: Estrofe[] = [];
  private atual: Estrofe = { refrao: false, linhas: [] };

  ler(linhaBruta: string): void {
    const linha = linhaBruta.trim();
    if (linha.startsWith("#")) return;
    const diretiva = DIRETIVA.exec(linha);
    if (diretiva) return this.aplicar(diretiva[1] ?? "", diretiva[2] ?? "");
    if (!linha) return this.fechar(this.atual.refrao);
    this.atual.linhas.push(lerLinha(linha));
  }

  fechar(proximaEhRefrao: boolean): void {
    if (this.atual.linhas.length) this.estrofes.push(this.atual);
    this.atual = { refrao: proximaEhRefrao, linhas: [] };
  }

  private aplicar(nome: string, valor: string): void {
    if (INICIO_REFRAO.has(nome)) return this.fechar(true);
    if (FIM_REFRAO.has(nome)) return this.fechar(false);
    if (nome !== "meta") { this.metadados[nome] = valor; return; }
    const [chave = "", ...resto] = valor.split(" ");
    this.metadados[chave] = resto.join(" ");
  }
}

function temAcorde(estrofes: readonly Estrofe[]): boolean {
  return estrofes.some(({ linhas }) => linhas.some((linha) => linha.some(({ acorde }) => acorde)));
}

/** Converte um arquivo `.cho` em canto. Ex.: `lerCanto("santo", "{title: Santo}\n{key: G}\n[G]Santo")`. */
export function lerCanto(id: string, fonte: string): Canto {
  const leitor = new LeitorDeCanto();
  fonte.split(/\r?\n/).forEach((linha) => leitor.ler(linha));
  leitor.fechar(false);
  const { title, t, key, composer } = leitor.metadados;
  const tom = key ?? "";
  if (!TOM_VALIDO.test(tom) && (tom || temAcorde(leitor.estrofes))) {
    throw new Error(`Tom inválido em "${id}.cho": "${tom}". Esperado {key: G}, {key: F#m} etc.`);
  }
  const { metadados, estrofes } = leitor;
  const notaInicial = metadados["nota_inicial"] ?? "";
  if (notaInicial) lerNota(notaInicial); // Falha ao carregar, não no meio do estudo.
  return { id, titulo: title ?? t ?? id, autor: composer ?? "", tom, notaInicial, metadados, estrofes };
}
