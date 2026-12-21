import { diaLiturgico, tituloDoDia } from "./calendario";
import { el } from "./dom";
import { MOMENTOS, REFERENCIAS, type Funcao, type Momento, type Parte } from "./estrutura-missa";
import { tipoDoDia } from "./roteiro-missa";
import { caminhoDaMissa } from "./tela-roteiro";
import type { Canto } from "./chordpro";
import { abreEFecha } from "./abre-fecha";

/**
 * Estudar a missa: cada parte em ordem, o sentido, a regra e de onde vem.
 * O texto resume docs/01-missa-e-cantos.md e docs/02-normas-para-musicos.md.
 */

const FUNCOES: Readonly<Record<Funcao, string>> = {
  rito: "O canto é o rito: texto fixo",
  acompanha: "O canto acompanha uma ação",
  resposta: "Resposta do povo",
  opcional: "Opcional ou costume",
};

const PARTES: readonly Parte[] = ["Ritos iniciais", "Liturgia da Palavra", "Liturgia eucarística", "Ritos finais"];

const CORES: ReadonlyArray<readonly [string, string]> = [
  ["roxo", "Advento e Quaresma: espera e conversão"],
  ["rosa", "Pode ser usado no 3º do Advento (Gaudete) e no 4º da Quaresma (Laetare)"],
  ["branco", "Natal, Páscoa, festas do Senhor, de Maria e dos santos não mártires"],
  ["vermelho", "Domingo de Ramos, Sexta-feira Santa, Pentecostes, apóstolos e mártires"],
  ["verde", "Tempo Comum"],
];

const PRIORIDADE = [
  "1º Diálogos com o padre, aclamações, Santo e Pai-nosso",
  "2º Senhor (Kyrie), Glória, Cordeiro de Deus e Creio",
  "3º Entrada, ofertório e comunhão",
];

const FILTRO = [
  "Serve àquele momento do rito?",
  "O texto é bíblico ou inspirado na Bíblia, e é oração?",
  "Combina com o tempo e com as leituras (a comunhão, com o Evangelho)?",
  "Se é parte fixa (Glória, Santo…), usa o texto oficial?",
  "O povo consegue cantar neste tom?",
];

function link(texto: string, endereco: string): HTMLAnchorElement {
  const a = el("a", "", texto);
  a.href = endereco;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

const seta = (): HTMLElement => el("span", "seta", "▾");

/**
 * Bloco fechado: só o título (um botão) até ser tocado.
 * Ex.: `fechado("section", "parte-estudo", [titulo], [lista])`.
 */
function fechado(tag: "section" | "li", classe: string, titulo: readonly (HTMLElement | string)[], conteudo: readonly HTMLElement[]): HTMLElement {
  const botao = el("button", "abrir-estudo", ...titulo, seta());
  const corpo = el("div", "corpo-estudo", ...conteudo);
  const bloco = el(tag, classe, botao, corpo);
  abreEFecha(botao, corpo, bloco);
  return bloco;
}

function momentoDaMissa(m: Momento): HTMLElement {
  return fechado("li", "momento-estudo", [el("strong", "", m.nome), el("span", `funcao funcao-${m.funcao}`, FUNCOES[m.funcao])],
    [el("p", "", m.sentido), el("p", "regra", `${m.regra} (${m.ref})`)]);
}

function parteDaMissa(parte: Parte): HTMLElement {
  const momentos = MOMENTOS.filter((m) => m.parte === parte);
  return fechado("section", "parte-estudo", [el("span", "nome-parte-estudo", parte), el("span", "resumo-parte", `${momentos.length} momentos`)],
    [el("ol", "", ...momentos.map(momentoDaMissa))]);
}

function lista(classe: string, itens: readonly string[]): HTMLElement {
  return el("ul", classe, ...itens.map((texto) => el("li", "", texto)));
}

/** Tela de estudo. Ex.: `telaEstudo("2026-12-19", cantos)`. */
export function telaEstudo(hoje: string, cantos: readonly Canto[] = []): HTMLElement {
  const dia = diaLiturgico(hoje);
  const cores = CORES.map(([cor, texto]) => el("li", `liturgia cor-${cor}`, el("span", "bolinha"), el("strong", "", cor), ` ${texto}`));
  const fontes = Object.entries(REFERENCIAS).map(([sigla, endereco]) => el("li", "", link(sigla, endereco)));
  return el("main", "pagina estudo",
    el("header", "cabecalho-tela", el("h1", "", "Estudar a missa"),
      el("p", "detalhe", "Cada parte na ordem em que acontece, o que significa e o que a Igreja pede de quem canta. Os números são da Instrução Geral sobre o Missal Romano (IGMR).")),
    el("p", `liturgia cor-${dia.cor}`, el("span", "bolinha"), `Próxima celebração: ${tituloDoDia(dia)} · ${dia.cor}`),
    el("h2", "", "O caminho da missa"),
    el("p", "detalhe", "Cada parada mostra o que os músicos fazem. O coro e os instrumentistas têm função litúrgica própria: cantar o que lhes cabe e ajudar o povo a cantar (IGMR 103-104; CNBB Estudos 79, n. 215). Em cada parada estão os dias em que ela acontece, varia ou é pulada; a próxima celebração aparece marcada. Tudo começa fechado: toque numa parte da missa para ver suas paradas, numa escolha para ver os caminhos lado a lado e numa parada para abrir o que os músicos fazem, o que se diz e os cantos do acervo que servem a ela. Batismo, casamento, Cinzas e Tríduo têm ritos próprios que não estão aqui."),
    caminhoDaMissa({ cantos, destaque: tipoDoDia(dia), tempo: dia.tempo }),
    fechado("section", "momentos-cantados", [el("span", "titulo-secao", "Cada momento cantado")], PARTES.map(parteDaMissa)),
    el("h2", "", "O que cantar primeiro"),
    el("p", "", "Se a equipe só consegue cantar algumas partes, a Igreja põe nesta ordem (Musicam Sacram 28-31):"),
    lista("prioridade", PRIORIDADE),
    el("h2", "", "Filtro para escolher um canto"),
    el("p", "detalhe", "Resumo dos critérios da CNBB (Estudos 79) citados pela Arquidiocese de Goiânia."),
    lista("checklist", FILTRO),
    el("h2", "", "Cores litúrgicas (IGMR 346)"),
    el("ul", "cores", ...cores),
    el("h2", "", "Documentos"),
    el("ul", "", ...fontes),
    el("p", "detalhe", "Mais detalhes em docs/01-missa-e-cantos.md, docs/02-normas-para-musicos.md e docs/03-plano-de-estudo.md."));
}
