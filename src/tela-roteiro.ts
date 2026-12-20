import { el } from "./dom";
import {
  AVISOS_DO_TEMPO, PAPEIS, ROTEIRO, TIPOS_DE_DIA, ehBifurcacao, papeisNoDia, situacaoNaVisao,
  type Bifurcacao, type Caminho, type Etapa, type NoDoRoteiro, type Papel, type ParteDoRoteiro, type TipoDeDia, type Visao,
} from "./roteiro-missa";

/**
 * O caminho da missa desenhado como um trilho: cada etapa é uma parada,
 * as escolhas se abrem em ramos ("ou") e as etapas que podem faltar ganham
 * um desvio tracejado. Cada parada mostra o que os músicos fazem.
 */

const FONTES: ReadonlyArray<readonly [string, string]> = [
  ["IGMR, tradução brasileira (2002)", "https://arquidiocesedegoiania.org.br/wp-content/uploads/2025/02/instrucao-geral-do-missal-romano-0393222.pdf"],
  ["Musicam Sacram, 1967 (MS)", "https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_instr_19670305_musicam-sacram_en.html"],
  ["CNBB Estudos 79, n. 214-232 (no curso de canto de Goiânia)", "https://arquidiocesedegoiania.org.br/wp-content/uploads/2025/02/49%C2%BA-curso-de-canto-liturgico-nov-2022-0064577.pdf"],
];

function chipDePapel(papel: Papel): HTMLElement {
  return el("span", `papel papel-${papel}`, PAPEIS[papel]);
}

function papeisDaEtapa(etapa: Etapa, visao: Visao): HTMLElement {
  const papeis = papeisNoDia(etapa, visao);
  if (papeis.length === 0) return el("div", "papeis", el("span", "papel papel-nenhum", "Sem música"));
  return el("div", "papeis", ...papeis.map(chipDePapel));
}

const semSoloNoTempo = (etapa: Etapa, visao: Visao): boolean =>
  etapa.papeis.includes("solo") && !papeisNoDia(etapa, visao).includes("solo");

function parada(etapa: Etapa, visao: Visao): HTMLElement {
  const [estado, nota] = situacaoNaVisao(etapa, visao);
  const cabeca = el("h4", "", etapa.nome);
  if (estado !== "sempre") cabeca.append(el("span", `selo selo-${estado}`, estado === "nao" ? "não neste dia" : "pode variar"));
  const cartao = el("article", "cartao-etapa", cabeca);
  if (nota) cartao.append(el("p", "nota-etapa", nota));
  if (estado !== "nao") cartao.append(papeisDaEtapa(etapa, visao), el("p", "musica-etapa", etapa.musica));
  if (estado !== "nao" && semSoloNoTempo(etapa, visao)) cartao.append(el("p", "nota-etapa", "Neste tempo, sem instrumental solo (MS 66)."));
  cartao.append(el("p", "fonte-etapa", etapa.fontes));
  return el("div", `parada ${estado}`, el("span", "ponto"), cartao);
}

function ramo(caminho: Caminho, visao: Visao): HTMLElement {
  const ativo = visao === "todos" || caminho.vale(visao);
  const etapas = caminho.etapas.map((e) => parada(e, visao));
  return el("div", ativo ? "ramo" : "ramo inativo", el("span", "nome-ramo", caminho.nome), ...etapas);
}

function bifurcacao(no: Bifurcacao, visao: Visao): HTMLElement {
  const ramos = el("div", "ramos", ...no.caminhos.flatMap((c, i) => i === 0 ? [ramo(c, visao)] : [el("span", "ou", "ou"), ramo(c, visao)]));
  return el("div", "bifurcacao", el("span", "losango"), el("p", "nome-bifurcacao", no.nome), ramos);
}

const desenharNo = (no: NoDoRoteiro, visao: Visao): HTMLElement => ehBifurcacao(no) ? bifurcacao(no, visao) : parada(no, visao);

function trechoDaParte(parte: ParteDoRoteiro, visao: Visao): HTMLElement[] {
  const titulo = el("div", "estacao-parte", el("span", "ponto-parte"), el("strong", "", parte.nome), el("span", "fonte-etapa", parte.ref));
  return [titulo, ...parte.nos.map((no) => desenharNo(no, visao))];
}

function seletor(visao: Visao, aoTrocar: (nova: Visao) => void): HTMLElement {
  const opcoes: ReadonlyArray<readonly [Visao, string]> = [["todos", "Todas as possibilidades"], ...(Object.entries(TIPOS_DE_DIA) as [TipoDeDia, string][])];
  return el("div", "linha-filtro seletor-dia", ...opcoes.map(([chave, rotulo]) => {
    const b = el("button", chave === visao ? "chip ativo" : "chip", rotulo);
    b.type = "button";
    b.setAttribute("aria-pressed", String(chave === visao));
    b.addEventListener("click", () => aoTrocar(chave));
    return b;
  }));
}

function legenda(): HTMLElement {
  const linhas = el("div", "legenda-trilho",
    el("span", "", el("span", "ponto exemplo"), "sempre acontece"),
    el("span", "", el("span", "ponto exemplo depende"), "pode variar ou ser pulado"),
    el("span", "", el("span", "losango exemplo"), "escolha entre caminhos"));
  return el("div", "legenda-caminho", linhas, el("div", "papeis", ...(Object.keys(PAPEIS) as Papel[]).map(chipDePapel)));
}

function rodape(): HTMLElement {
  const links = FONTES.map(([nome, endereco]) => {
    const a = el("a", "", nome);
    a.href = endereco;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return el("li", "", a);
  });
  return el("div", "fontes-caminho", el("p", "", "Fontes de cada parada:"), el("ul", "", ...links));
}

/**
 * Caminho da missa interativo. Ex.: `caminhoDaMissa("adv")` abre no
 * domingo do Advento; `caminhoDaMissa("todos")` mostra todas as variações.
 */
export function caminhoDaMissa(inicial: Visao): HTMLElement {
  const caixa = el("section", "caminho-missa");
  const desenhar = (visao: Visao): void => {
    const aviso = visao === "todos" ? undefined : AVISOS_DO_TEMPO[visao];
    const trilho = el("div", "trilho", ...ROTEIRO.flatMap((parte) => trechoDaParte(parte, visao)),
      el("div", "estacao-parte fim", el("span", "ponto-parte"), el("strong", "", "Ide em paz")));
    caixa.replaceChildren(seletor(visao, desenhar), legenda(), ...(aviso ? [el("p", "nota", aviso)] : []), trilho, rodape());
  };
  desenhar(inicial);
  return caixa;
}
