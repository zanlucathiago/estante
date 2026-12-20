import { TONS_MAIORES, TONS_MENORES, distancia, ehMenor } from "./acorde";
import type { Canto } from "./chordpro";
import { botao, el, seletor } from "./dom";
import { desenharFolha } from "./folha";
import { rotuloDeData } from "./inicio";
import { desenharMidia, type Anexos } from "./midia";
import type { Tocador, TocadorDeMelodia } from "./tocador";
import type { Missa } from "./missa";
import { tomNaMissa } from "./modo-missa";
import { INSTRUMENTOS, type Instrumento, type Preferencias } from "./preferencias";

function controlesDoMusico(prefs: Preferencias, redesenhar: () => void): HTMLElement[] {
  const instrumentos = seletor("Instrumento", Object.entries(INSTRUMENTOS), prefs.instrumento, (valor) => {
    prefs.instrumento = valor as Instrumento;
    redesenhar();
  });
  if (prefs.instrumento !== "violao") return [instrumentos];
  const casas = Array.from({ length: 8 }, (_, casa) => [String(casa), casa ? `Casa ${casa}` : "Sem"] as const);
  return [instrumentos, seletor("Capo", casas, String(prefs.capo), (valor) => {
    prefs.capo = Number(valor);
    redesenhar();
  })];
}

function voltar(): HTMLAnchorElement {
  const ancora = el("a", "voltar", "← Início");
  ancora.href = "#/";
  return ancora;
}

function primario(elemento: HTMLButtonElement): HTMLButtonElement {
  elemento.classList.add("primario");
  return elemento;
}

/** No app Android não há impressora: o botão só aparece no navegador. */
function imprimir(): HTMLButtonElement {
  const elemento = botao("Imprimir", () => print());
  elemento.classList.add("so-navegador");
  return elemento;
}

export interface ExtrasDoCanto { anexos: Anexos; melodia?: TocadorDeMelodia | undefined }

/** Página de um canto avulso, com troca de tom, impressão, áudio e partitura. */
export function telaDoCanto(canto: Canto, prefs: Preferencias, redesenhar: () => void, tocador?: Tocador, extras?: ExtrasDoCanto): HTMLElement {
  const tom = prefs.tom(canto.id, canto.tom);
  const tons = !canto.tom ? [] : (ehMenor(canto.tom) ? TONS_MENORES : TONS_MAIORES)
    .map((nome) => [nome, nome === canto.tom ? `${nome} (original)` : nome] as const);
  const trocarTom = seletor("Tom", tons, tom, (novo) => { prefs.salvarTom(canto.id, novo); redesenhar(); });
  const { instrumento, capo } = prefs;
  const passos = canto.tom ? distancia(canto.tom, tom) : 0;
  const midia = extras ? [desenharMidia(canto, { anexos: extras.anexos, passos, tocador: extras.melodia })] : [];
  return el("main", "pagina",
    el("nav", "controles", voltar(), ...(canto.tom ? [trocarTom] : []), ...controlesDoMusico(prefs, redesenhar), imprimir()),
    desenharFolha(canto, { tom, instrumento, capo, tocador }), ...midia);
}

/** Página da missa: caderno completo para conferir, imprimir ou iniciar o modo missa. */
export function telaDaMissa(
  missa: Missa, cantos: ReadonlyMap<string, Canto>, prefs: Preferencias,
  acoes: { redesenhar: () => void; iniciar: () => void; tocador?: Tocador; editar?: () => void },
): HTMLElement {
  const { instrumento, capo } = prefs;
  const secoes = missa.itens.map((item, indice) => {
    const canto = cantos.get(item.canto ?? "");
    const folha = canto ? [desenharFolha(canto, { tom: tomNaMissa(missa, indice, canto, prefs), instrumento, capo, tocador: acoes.tocador })] : [];
    const pendente = canto ? [] : [el("p", "vazio", item.canto ? `"${item.canto}" não está no acervo.` : "Sem canto definido.")];
    return el("section", "momento", el("h3", "", `${indice + 1}. ${item.momento}`),
      ...(item.nota ? [el("p", "nota", item.nota)] : []), ...folha, ...pendente);
  });
  return el("main", "pagina",
    el("nav", "controles", voltar(), primario(botao("▶ Modo missa", acoes.iniciar)), ...controlesDoMusico(prefs, acoes.redesenhar),
      ...(acoes.editar ? [botao(missa.local ? "Editar" : "Editar cópia", acoes.editar)] : []), imprimir()),
    el("header", "cabecalho-missa", el("p", "sobretitulo", rotuloDeData(missa)), el("h1", "", missa.titulo)), ...secoes);
}
