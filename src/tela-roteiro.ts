import type { Canto } from "./chordpro";
import { el } from "./dom";
import {
  COROA, MUSICA_POR_TEMPO, PREPARACAO, PAPEIS, ROTEIRO, TIPOS_DE_DIA, diasDoCaminho, ehBifurcacao, ehMarco, estadoGeral, gruposPorDia,
  type Bifurcacao, type Caminho, type Etapa, type GrupoDeDias, type Lugar, type Marco, type NoDoRoteiro, type Papel, type ParteDoRoteiro, type TipoDeDia,
} from "./roteiro-missa";
import { cantosDaEtapa } from "./cantos-da-etapa";
import { dialogo, fontesDasFalas } from "./tela-falas";
import { abreEFecha } from "./abre-fecha";
import { quemFazOQue, seloDePostura } from "./tela-quem-faz";

/**
 * O caminho da missa desenhado como um trilho. As possibilidades estão no
 * próprio desenho: ramos com "ou" para as escolhas e, em cada parada, em
 * que dias ela acontece, varia ou é pulada. Tudo começa fechado: só as
 * partes da missa aparecem; tocar abre a parte, a bifurcação ou o cartão.
 */

export interface OpcoesDoCaminho {
  cantos: readonly Canto[];
  /** Tipo da próxima celebração: aparece marcado como "próxima". */
  destaque: TipoDeDia;
  /** Tempo litúrgico da próxima celebração: seus cantos vêm primeiro. */
  tempo: string;
}

const FONTES: ReadonlyArray<readonly [string, string]> = [
  ["IGMR, tradução brasileira (2002)", "https://arquidiocesedegoiania.org.br/wp-content/uploads/2025/02/instrucao-geral-do-missal-romano-0393222.pdf"],
  ["Musicam Sacram, 1967 (MS)", "https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_instr_19670305_musicam-sacram_en.html"],
  ["Livro de Bênçãos (EUA), n. 1509-1520: coroa do Advento", "https://www.catholicculture.org/culture/liturgicalyear/prayers/view.cfm?id=729"],
  ["Diretório sobre a Piedade Popular e a Liturgia, n. 98", "https://www.vatican.va/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20020513_vers-direttorio_en.html"],
  ["Folheto da Arq. de Brasília, 4º Dom. do Advento 2025", "https://arqbrasilia.com.br/wp-content/uploads/2025/12/04.-QUARTO-DOM-ADVENTO-1.pdf"],
  ["Folheto Comunhão e Participação (Goiânia), 21/12/2025", "https://arquidiocesedegoiania.org.br/wp-content/uploads/2025/11/04_4o_D._ADVENTO_Ano_A_n._2432_21-dez-25.pdf"],
  ["Diretório Diocesano para a Liturgia, Diocese de Toledo-PR, 2009 (Dir. Toledo)", "https://www.diocesetoledo.org/webfiles/arquivos/Diretorio-Diocesano-Liturgia.pdf"],
  ["CNBB Estudos 79, n. 214-232 (no curso de canto de Goiânia)", "https://arquidiocesedegoiania.org.br/wp-content/uploads/2025/02/49%C2%BA-curso-de-canto-liturgico-nov-2022-0064577.pdf"],
];

const MARCAS: Readonly<Record<GrupoDeDias["estado"], string>> = { sempre: "acontece", depende: "pode variar", nao: "pula" };

const chipDePapel = (papel: Papel): HTMLElement => el("span", `papel papel-${papel}`, PAPEIS[papel]);

function chipsDeDias(dias: readonly TipoDeDia[], destaque: TipoDeDia): HTMLElement {
  return el("span", "dias", ...dias.map((d) => el("span", d === destaque ? "dia proximo" : "dia", TIPOS_DE_DIA[d])));
}

function possibilidades(etapa: Etapa, destaque: TipoDeDia): HTMLElement | undefined {
  const grupos = gruposPorDia(etapa);
  const [unico] = grupos;
  if (grupos.length === 1 && unico) return unico.nota ? el("p", "nota-etapa", unico.nota) : undefined;
  return el("ul", "possibilidades", ...grupos.map((g) =>
    el("li", `possibilidade ${g.estado}`, el("span", "marca-dia", MARCAS[g.estado]), chipsDeDias(g.dias, destaque),
      ...(g.nota ? [el("span", "nota-etapa", g.nota)] : []))));
}

function listaDeLugares(lugares: readonly Lugar[]): HTMLElement {
  return el("div", "lugares", el("p", "marca-dia", "Onde entra"), el("ul", "", ...lugares.map((l) =>
    el("li", "", el("strong", "", l.quando), ` ${l.onde} `, el("span", "fonte-etapa", l.fonte)))));
}

function marco(no: Marco): HTMLElement {
  return el("div", "marco", el("span", "ponto-marco"), el("span", "texto-marco", no.marco), el("span", "fonte-etapa", no.fonte));
}

function papeis(etapa: Etapa): HTMLElement {
  if (etapa.papeis.length === 0) return el("div", "papeis", el("span", "papel papel-nenhum", "Sem música"));
  return el("div", "papeis", ...etapa.papeis.map(chipDePapel));
}

/**
 * Cartão fechado que mostra só o título; tocar em qualquer parte abre, e
 * tocar no título de novo fecha. Ex.: `cartaoRecolhivel("Creio", [], [texto])`.
 */
const seta = (): HTMLElement => el("span", "seta", "▾");

function cartaoRecolhivel(nome: string, selos: readonly HTMLElement[], conteudo: readonly HTMLElement[]): HTMLElement {
  const cabeca = el("button", "cabeca-etapa", el("span", "nome-etapa", nome), ...selos, seta());
  const miolo = el("div", "miolo-etapa", ...conteudo);
  const cartao = el("article", "cartao-etapa", el("h4", "", cabeca), miolo);
  const painel = abreEFecha(cabeca, miolo, cartao);
  cartao.addEventListener("click", () => { if (!painel.aberto()) painel.mostrar(true); });
  return cartao;
}

function parada(etapa: Etapa, opcoes: OpcoesDoCaminho): HTMLElement {
  const estado = estadoGeral(etapa);
  const selos = [...(estado === "sempre" ? [] : [el("span", "selo selo-depende", "varia")]), ...seloDePostura(etapa)];
  const variacoes = possibilidades(etapa, opcoes.destaque);
  const cartao = cartaoRecolhivel(etapa.nome, selos, [papeis(etapa), quemFazOQue(etapa),
    ...(variacoes ? [variacoes] : []), ...(etapa.lugares ? [listaDeLugares(etapa.lugares)] : []),
    ...(etapa.falas ? [dialogo(etapa.falas)] : []), el("p", "fonte-etapa", etapa.fontes),
    ...(etapa.momentos.length > 0 ? [cantosDaEtapa(etapa, opcoes)] : [])]);
  return el("div", `parada ${estado}`, el("span", "ponto"), cartao);
}

function quandoVale(caminho: Caminho, destaque: TipoDeDia): HTMLElement | undefined {
  const dias = diasDoCaminho(caminho);
  if (dias.length === Object.keys(TIPOS_DE_DIA).length) return undefined;
  return el("p", "quando-ramo", "Só em: ", chipsDeDias(dias, destaque));
}

function ramo(caminho: Caminho, opcoes: OpcoesDoCaminho): HTMLElement {
  const quando = quandoVale(caminho, opcoes.destaque);
  return el("div", "ramo", el("span", "nome-ramo", caminho.nome), ...(quando ? [quando] : []),
    ...caminho.etapas.map((e) => parada(e, opcoes)));
}

function bifurcacao(no: Bifurcacao, opcoes: OpcoesDoCaminho): HTMLElement {
  const ramos = no.caminhos.flatMap((c, i) => i === 0 ? [ramo(c, opcoes)] : [el("span", "ou", "ou"), ramo(c, opcoes)]);
  const caixa = el("div", "ramos", ...ramos);
  caixa.style.setProperty("--ramos", String(no.caminhos.length));
  const nomes = no.caminhos.map((c) => c.nome).join(" · ");
  const titulo = el("button", "nome-bifurcacao", el("span", "", no.nome), seta(),
    el("span", "dica-ramos", `${no.caminhos.length} caminhos: ${nomes}`));
  const bloco = el("div", "bifurcacao", el("span", "losango"), titulo, caixa);
  abreEFecha(titulo, caixa, bloco);
  caixa.prepend(el("p", "deslize", "Deslize para ver todos →"));
  return bloco;
}

function desenharNo(no: NoDoRoteiro, opcoes: OpcoesDoCaminho): HTMLElement {
  if (ehMarco(no)) return marco(no);
  return ehBifurcacao(no) ? bifurcacao(no, opcoes) : parada(no, opcoes);
}

function estacao(nome: string, ref = "", classe = ""): HTMLElement {
  return el("div", `estacao-parte ${classe}`.trim(), el("span", "ponto-parte"), el("strong", "", nome), ...(ref ? [el("span", "fonte-etapa", ref)] : []));
}

function resumoDaParte(nos: readonly NoDoRoteiro[]): string {
  const paradas = nos.filter((no) => !ehMarco(no) && !ehBifurcacao(no)).length;
  const escolhas = nos.filter(ehBifurcacao).length;
  const plural = (n: number, um: string, varios: string): string => `${n} ${n === 1 ? um : varios}`;
  return [plural(paradas, "parada", "paradas"), ...(escolhas ? [plural(escolhas, "escolha", "escolhas")] : [])].join(" · ");
}

/**
 * Parte da missa fechada: só o nome e o resumo no trilho; tocar abre as
 * paradas. Ex.: `trecho("Ritos iniciais", "IGMR 46-54", "6 paradas", nos)`.
 */
function trecho(nome: string, ref: string, resumo: string, conteudo: readonly HTMLElement[]): HTMLElement {
  const cabeca = el("button", "estacao-parte", el("span", "ponto-parte"), el("strong", "", nome),
    ...(ref ? [el("span", "fonte-etapa", ref)] : []), el("span", "resumo-parte", resumo), seta());
  const paradas = el("div", "paradas-da-parte", ...conteudo);
  const bloco = el("div", "trecho", cabeca, paradas);
  abreEFecha(cabeca, paradas, bloco);
  return bloco;
}

function trechoDaParte(parte: ParteDoRoteiro, opcoes: OpcoesDoCaminho): HTMLElement {
  return trecho(parte.nome, parte.ref, resumoDaParte(parte.nos), parte.nos.map((no) => desenharNo(no, opcoes)));
}

/** Seção que só mostra o título até ser tocada (legenda, fontes). */
function secaoFechada(classe: string, titulo: string, conteudo: readonly HTMLElement[]): HTMLElement {
  const botao = el("button", "abrir-secao", titulo, seta());
  const corpo = el("div", "", ...conteudo);
  const bloco = el("div", classe, botao, corpo);
  abreEFecha(botao, corpo, bloco);
  return bloco;
}

/** Primeira parada: o que o tempo litúrgico muda na música da missa inteira. */
function paradaDoTempo(destaque: TipoDeDia): HTMLElement {
  const linhas = MUSICA_POR_TEMPO.map(([dia, texto]) =>
    el("li", "possibilidade depende", chipsDeDias([dia], destaque), el("span", "nota-etapa", texto)));
  const cartao = cartaoRecolhivel("O tempo muda a música", [],
    [el("ul", "possibilidades", ...linhas), el("p", "fonte-etapa", "IGMR 64, 313; MS 66")]);
  return el("div", "parada", el("span", "ponto"), cartao);
}

function legenda(): HTMLElement {
  return secaoFechada("legenda-caminho", "Como ler o desenho", [
    el("div", "legenda-trilho",
      el("span", "", el("span", "ponto exemplo"), "sempre acontece"),
      el("span", "", el("span", "ponto exemplo depende"), "varia conforme o dia"),
      el("span", "", el("span", "losango exemplo"), "escolha entre caminhos"),
      el("span", "", el("span", "dia proximo", "próxima"), "próxima celebração"),
      el("span", "", el("span", "quem", "P."), "padre"), el("span", "", el("span", "quem quem-povo", "T."), "todos"),
      el("span", "", el("span", "quem quem-leitor", "L."), "leitor ou cantor")),
    el("div", "papeis", ...(Object.keys(PAPEIS) as Papel[]).map(chipDePapel))]);
}

function rodape(): HTMLElement {
  const links = [...FONTES, ...fontesDasFalas()].map(([nome, endereco]) => {
    const a = el("a", "", nome);
    a.href = endereco;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return el("li", "", a);
  });
  return secaoFechada("fontes-caminho", `Fontes (${links.length})`, [el("ul", "", ...links)]);
}

/**
 * Caminho da missa com todas as possibilidades no desenho.
 * Ex.: `caminhoDaMissa({ cantos, destaque: "adv", tempo: "advento" })`.
 */
export function caminhoDaMissa(opcoes: OpcoesDoCaminho): HTMLElement {
  const antes = trecho("Antes de começar", "", "3 paradas", [parada(PREPARACAO, opcoes), paradaDoTempo(opcoes.destaque), parada(COROA, opcoes)]);
  const trilho = el("div", "trilho", antes, ...ROTEIRO.map((parte) => trechoDaParte(parte, opcoes)), estacao("Ide em paz", "", "fim"));
  return el("section", "caminho-missa", legenda(), trilho, rodape());
}
