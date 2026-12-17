import type { Acervo } from "./acervo";
import type { Canto } from "./chordpro";
import { el } from "./dom";
import type { Missa } from "./missa";

/** Ignora acento e maiúscula: "gloria" encontra "Glória". */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/**
 * Missa de hoje ou a próxima; sem nenhuma futura, a mais recente. Exemplos só
 * quando não há missa de verdade. Ex.: `proximaMissa(missas, "2026-12-17")`.
 */
export function proximaMissa(missas: readonly Missa[], hoje: string): Missa | undefined {
  const reais = missas.filter((missa) => !missa.exemplo);
  const futuras = reais.filter((missa) => missa.data >= hoje).sort((a, b) => a.data.localeCompare(b.data));
  return futuras[0] ?? [...reais].sort((a, b) => b.data.localeCompare(a.data))[0] ?? missas.find((m) => m.exemplo);
}

/** O que mostrar no lugar da data. Ex.: exemplo → `"Roteiro de exemplo"`. */
export function rotuloDeData(missa: Missa): string {
  return missa.exemplo ? "Roteiro de exemplo" : dataPorExtenso(missa.data);
}

/** Data por extenso. Ex.: `dataPorExtenso("2026-12-19")` → `"sábado, 19 de dezembro"`. */
export function dataPorExtenso(data: string): string {
  // Meio-dia em UTC: a data não muda de dia em nenhum fuso do Brasil.
  const dia = new Date(`${data}T12:00:00Z`);
  return dia.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}

function ancora(destino: string, classe: string, ...filhos: Array<Node | string>): HTMLAnchorElement {
  const elemento = el("a", classe, ...filhos);
  elemento.href = destino;
  return elemento;
}

function pendencias(missa: Missa, cantos: ReadonlyMap<string, Canto>): string {
  const comCanto = missa.itens.filter((item) => item.canto);
  const semCifra = comCanto.filter((item) => !cantos.get(item.canto ?? "")?.tom).length;
  const resumo = `${missa.itens.length} momentos`;
  return semCifra ? `${resumo} · ${semCifra} ${semCifra > 1 ? "cantos" : "canto"} sem cifra` : resumo;
}

function destaque(missa: Missa, cantos: ReadonlyMap<string, Canto>, hoje: string): HTMLElement {
  const quando = missa.data === hoje ? "Hoje" : missa.data > hoje ? "Próxima missa" : "Última missa";
  return el("section", "destaque",
    el("p", "sobretitulo", missa.exemplo ? rotuloDeData(missa) : `${quando} · ${rotuloDeData(missa)}`),
    el("h1", "", missa.titulo),
    el("p", "resumo", pendencias(missa, cantos)),
    el("div", "acoes",
      ancora(`#/tocar/${missa.id}`, "botao primario", "▶ Modo missa"),
      ancora(`#/missa/${missa.id}`, "botao", "Ver roteiro")));
}

function cartaoDeCanto(canto: Canto): HTMLLIElement {
  const etiquetas = [canto.metadados["momento"], canto.metadados["tempo"]].filter(Boolean)
    .map((texto) => el("span", "etiqueta", texto ?? ""));
  const tom = el("span", canto.tom ? "tom" : "tom vazio", canto.tom || "letra");
  return el("li", "", ancora(`#/canto/${canto.id}`, "cartao", tom,
    el("span", "corpo", el("strong", "", canto.titulo), el("span", "etiquetas", ...etiquetas))));
}

function textoDeBusca(canto: Canto): string {
  const letra = canto.estrofes.flatMap((e) => e.linhas.map((l) => l.map((t) => t.texto).join("")));
  return normalizar([canto.titulo, canto.autor, ...Object.values(canto.metadados), ...letra].join(" "));
}

function buscaDeCantos(cantos: readonly Canto[]): HTMLElement[] {
  const lista = el("ul", "cartoes");
  const vazio = el("p", "vazio", "Nenhum canto encontrado.");
  const campo = el("input", "busca");
  campo.type = "search";
  campo.placeholder = "Buscar por título, letra, momento ou tempo";
  campo.setAttribute("aria-label", "Buscar canto");
  const filtrar = (): void => {
    const achados = cantos.filter((canto) => textoDeBusca(canto).includes(normalizar(campo.value)));
    lista.replaceChildren(...achados.map(cartaoDeCanto));
    vazio.hidden = achados.length > 0;
  };
  campo.addEventListener("input", filtrar);
  filtrar();
  return [campo, lista, vazio];
}

/** Página inicial: a próxima missa em destaque, as demais e a busca nos cantos. */
export function telaInicial({ cantos, missas, erros }: Acervo, hoje: string): HTMLElement {
  const principal = proximaMissa(missas, hoje);
  const outras = missas.filter((missa) => missa !== principal)
    .map((missa) => el("li", "", ancora(`#/missa/${missa.id}`, "cartao",
      el("span", "corpo", el("strong", "", missa.titulo), el("span", "etiquetas", rotuloDeData(missa))))));
  return el("main", "pagina",
    el("header", "topo", el("span", "marca", "Estante"), el("span", "lema", "Cantos e cifras para servir na missa")),
    ...erros.map((erro) => el("p", "nota", erro)),
    ...(principal ? [destaque(principal, cantos, hoje)] : []),
    ...(outras.length ? [el("h2", "", "Outras missas"), el("ul", "cartoes", ...outras)] : []),
    el("h2", "", "Cantos"), ...buscaDeCantos([...cantos.values()]));
}
