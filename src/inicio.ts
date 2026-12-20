import type { Acervo } from "./acervo";
import { diaDaSemana, diaLiturgico, somarDias, tituloDoDia } from "./calendario";
import type { Canto } from "./chordpro";
import { el } from "./dom";
import type { Missa } from "./missa";
import { cartaoDeCanto, filtrarCantos, filtroVazio } from "./tela-cantos";

export { normalizar } from "./tela-cantos";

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

/** Busca rápida: só mostra resultados ao digitar, e no máximo oito. */
function buscaRapida(cantos: readonly Canto[]): HTMLElement {
  const campo = el("input", "busca");
  campo.type = "search";
  campo.placeholder = `Buscar entre ${cantos.length} cantos`;
  campo.setAttribute("aria-label", "Buscar canto");
  const lista = el("ul", "cartoes");
  const todos = ancora("#/cantos", "botao", "Ver todos os cantos, com filtros →");
  campo.addEventListener("input", () => {
    const achados = campo.value.trim() ? filtrarCantos(cantos, { ...filtroVazio(), busca: campo.value }) : [];
    lista.replaceChildren(...achados.slice(0, 8).map((canto) => cartaoDeCanto(canto)));
  });
  return el("section", "", campo, lista, el("p", "", todos));
}

function atalho(destino: string, icone: string, titulo: string, texto: string): HTMLAnchorElement {
  return ancora(destino, "atalho", el("span", "icone", icone), el("strong", "", titulo), el("span", "", texto));
}

function cartaoDoDomingo(hoje: string): HTMLElement {
  const proximo = somarDias(hoje, (7 - diaDaSemana(hoje)) % 7);
  const dia = diaLiturgico(proximo);
  return el("p", `liturgia cor-${dia.cor}`, el("span", "bolinha"),
    `${dia.data === hoje ? "Hoje" : "Domingo"}: ${tituloDoDia(dia)} · ${dia.cor}`);
}

/** Página inicial: a próxima missa em destaque, as demais e a busca nos cantos. */
export function telaInicial({ cantos, missas, erros }: Acervo, hoje: string): HTMLElement {
  const principal = proximaMissa(missas, hoje);
  const outras = missas.filter((missa) => missa !== principal)
    .map((missa) => el("li", "", ancora(`#/missa/${missa.id}`, "cartao",
      el("span", "corpo", el("strong", "", missa.titulo),
        el("span", "etiquetas", rotuloDeData(missa), ...(missa.local ? [el("span", "etiqueta", "montada aqui")] : []))))));
  return el("main", "pagina",
    el("header", "topo", el("span", "marca", "Estante"), el("span", "lema", "Cantos e cifras para servir na missa")),
    cartaoDoDomingo(hoje),
    ...erros.map((erro) => el("p", "nota", erro)),
    ...(principal ? [destaque(principal, cantos, hoje)] : []),
    el("nav", "atalhos",
      atalho("#/montar", "＋", "Montar missa", "Roteiro com os cantos de cada momento"),
      atalho("#/cantos", "♫", "Cantos", `${cantos.size} cantos, filtros e áudio`),
      atalho("#/afinador", "◎", "Afinador", "Violão, baixo e cavaquinho"),
      atalho("#/estudar", "✝", "Estudar a missa", "Cada parte, com as fontes")),
    ...(outras.length ? [el("h2", "", "Outras missas"), el("ul", "cartoes", ...outras)] : []),
    el("h2", "", "Cantos"), buscaRapida([...cantos.values()]));
}
