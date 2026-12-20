import type { Canto } from "./chordpro";
import { el } from "./dom";
import { MOMENTOS } from "./estrutura-missa";

/** Ignora acento e maiúscula: "gloria" encontra "Glória". */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const ORDEM_DOS_TEMPOS = ["advento", "natal", "quaresma", "semana santa", "páscoa", "comum", "nossa senhora", "festas", "ordinário", "diversos", "crianças"];
const POR_PAGINA = 40;

export interface FiltroDeCantos { busca: string; momento: string; tempo: string; soEquipe: boolean }

export function filtroVazio(): FiltroDeCantos {
  return { busca: "", momento: "", tempo: "", soEquipe: false };
}

const textosDeBusca = new WeakMap<Canto, string>();

/** Título, autor, metadados e letra, sem acento. Guardado: a lista tem centenas de cantos. */
export function textoDeBusca(canto: Canto): string {
  const pronto = textosDeBusca.get(canto);
  if (pronto) return pronto;
  const letra = canto.estrofes.flatMap((e) => e.linhas.map((l) => l.map((t) => t.texto).join("")));
  const texto = normalizar([canto.titulo, canto.autor, ...Object.values(canto.metadados), ...letra].join(" "));
  textosDeBusca.set(canto, texto);
  return texto;
}

/** O canto serve ao momento? Compara sem acento: "comunhao" = "comunhão". */
export function servePara(canto: Canto, momento: string): boolean {
  return normalizar(canto.metadados["momento"] ?? "") === normalizar(momento);
}

export function doTempo(canto: Canto, tempo: string): boolean {
  return normalizar(canto.metadados["tempo"] ?? "") === normalizar(tempo);
}

/** Aplica o filtro. Ex.: `filtrarCantos(cantos, { ...filtroVazio(), momento: "santo" })`. */
export function filtrarCantos(cantos: readonly Canto[], filtro: FiltroDeCantos): Canto[] {
  const termos = normalizar(filtro.busca).split(/\s+/).filter(Boolean);
  return cantos.filter((canto) => (!filtro.momento || servePara(canto, filtro.momento))
    && (!filtro.tempo || doTempo(canto, filtro.tempo))
    && (!filtro.soEquipe || Boolean(canto.metadados["origem"]))
    && termos.every((termo) => textoDeBusca(canto).includes(termo)));
}

function ancora(destino: string, classe: string, ...filhos: Array<Node | string>): HTMLAnchorElement {
  const elemento = el("a", classe, ...filhos);
  elemento.href = destino;
  return elemento;
}

/** Cartão de um canto na lista. Com `aoEscolher`, o toque escolhe em vez de abrir. */
export function cartaoDeCanto(canto: Canto, aoEscolher?: (canto: Canto) => void): HTMLLIElement {
  const etiquetas = [canto.metadados["momento"], canto.metadados["tempo"], canto.metadados["origem"] ? "equipe" : ""]
    .filter(Boolean).map((texto) => el("span", texto === "equipe" ? "etiqueta equipe" : "etiqueta", texto ?? ""));
  const tom = el("span", canto.tom ? "tom" : "tom vazio", canto.tom || "letra");
  const cartao = ancora(`#/canto/${canto.id}`, "cartao", tom,
    el("span", "corpo", el("strong", "", canto.titulo), el("span", "etiquetas", ...etiquetas)));
  if (aoEscolher) cartao.addEventListener("click", (evento) => { evento.preventDefault(); aoEscolher(canto); });
  return el("li", "", cartao);
}

function chip(rotulo: string, ativo: boolean, aoClicar: () => void): HTMLButtonElement {
  const b = el("button", ativo ? "chip ativo" : "chip", rotulo);
  b.type = "button";
  b.setAttribute("aria-pressed", String(ativo));
  b.addEventListener("click", aoClicar);
  return b;
}

function valoresPresentes(cantos: readonly Canto[], chave: string, ordem: readonly string[]): string[] {
  const presentes = new Set(cantos.map((canto) => canto.metadados[chave] ?? "").filter(Boolean));
  const conhecidos = ordem.filter((valor) => presentes.has(valor));
  return [...conhecidos, ...[...presentes].filter((valor) => !ordem.includes(valor)).sort()];
}

/** Lista paginada que cresce com "Mostrar mais". */
function listaPaginada(achados: readonly Canto[], aoEscolher?: (canto: Canto) => void): HTMLElement[] {
  const lista = el("ul", "cartoes");
  let mostrados = 0;
  const mais = el("button", "mais", "Mostrar mais");
  mais.type = "button";
  const crescer = (): void => {
    const proximos = achados.slice(mostrados, mostrados + POR_PAGINA);
    lista.append(...proximos.map((canto) => cartaoDeCanto(canto, aoEscolher)));
    mostrados += proximos.length;
    mais.hidden = mostrados >= achados.length;
  };
  mais.addEventListener("click", crescer);
  crescer();
  const vazio = achados.length ? [] : [el("p", "vazio", "Nenhum canto encontrado.")];
  return [lista, mais, ...vazio];
}

export interface OpcoesDaBusca {
  filtro: FiltroDeCantos;
  /** No montador, o toque escolhe o canto em vez de abrir a página dele. */
  aoEscolher?: (canto: Canto) => void;
}

/**
 * Busca com filtros de momento e tempo. Devolve o painel; a lista se redesenha
 * a cada mudança. Ex.: `buscaDeCantos(cantos, { filtro: filtroVazio() })`.
 */
export function buscaDeCantos(cantos: readonly Canto[], { filtro, aoEscolher }: OpcoesDaBusca): HTMLElement {
  const campo = el("input", "busca");
  campo.type = "search";
  campo.value = filtro.busca;
  campo.placeholder = "Buscar por título, letra ou trecho";
  campo.setAttribute("aria-label", "Buscar canto");
  const filtros = el("div", "filtros");
  const resultado = el("div", "resultado");
  const momentos = MOMENTOS.map(({ chave, nome }) => [chave, nome] as const)
    .filter(([chave]) => cantos.some((canto) => servePara(canto, chave)));
  const tempos = valoresPresentes(cantos, "tempo", ORDEM_DOS_TEMPOS);
  const desenhar = (): void => {
    const linha = (rotulo: string, ...chips: HTMLElement[]): HTMLElement => el("div", "linha-filtro", el("span", "rotulo-filtro", rotulo), ...chips);
    const trocar = (mudanca: Partial<FiltroDeCantos>) => (): void => { Object.assign(filtro, mudanca); desenhar(); };
    filtros.replaceChildren(
      linha("Momento", chip("Todos", !filtro.momento, trocar({ momento: "" })),
        ...momentos.map(([chave, nome]) => chip(nome, filtro.momento === chave, trocar({ momento: filtro.momento === chave ? "" : chave })))),
      linha("Tempo", chip("Todos", !filtro.tempo, trocar({ tempo: "" })),
        ...tempos.map((tempo) => chip(tempo, filtro.tempo === tempo, trocar({ tempo: filtro.tempo === tempo ? "" : tempo })))),
      linha("Fonte", chip("Só da equipe", filtro.soEquipe, trocar({ soEquipe: !filtro.soEquipe }))));
    const achados = filtrarCantos(cantos, filtro);
    resultado.replaceChildren(el("p", "contagem", `${achados.length} ${achados.length === 1 ? "canto" : "cantos"}`), ...listaPaginada(achados, aoEscolher));
  };
  campo.addEventListener("input", () => { filtro.busca = campo.value; desenhar(); });
  desenhar();
  return el("section", "busca-de-cantos", campo, filtros, resultado);
}

/** Página com todos os cantos. */
export function telaDeCantos(cantos: readonly Canto[], filtro: FiltroDeCantos): HTMLElement {
  return el("main", "pagina",
    el("header", "cabecalho-tela", el("h1", "", "Cantos"),
      el("p", "detalhe", "Filtre pelo momento da missa e pelo tempo litúrgico. Toque num canto para ver cifra, ouvir e trocar o tom.")),
    buscaDeCantos(cantos, { filtro }));
}
