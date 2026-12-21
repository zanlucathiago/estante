import type { DiaLiturgico } from "./calendario";
import * as F from "./falas-da-missa";
import type { FalasDaEtapa } from "./falas-da-missa";

/**
 * O caminho da missa, do início ao fim: etapas, bifurcações (quando há mais
 * de um modo de fazer) e o que os músicos fazem em cada etapa.
 * Fontes conferidas no texto: IGMR (tradução brasileira, 2002), Musicam
 * Sacram (MS, 1967) e CNBB Estudos 79. Onde a regra é de outro livro ou é
 * costume, `fontes` diz isso.
 */

export type TipoDeDia = "dom" | "adv" | "qua" | "pas" | "sol" | "sem";
export type Estado = "sempre" | "depende" | "nao";
export type Situacao = readonly [Estado, string];
export type Papel = "todos" | "coro" | "salmista" | "instrumento" | "solo" | "silencio";

export interface Etapa {
  nome: string;
  papeis: readonly Papel[];
  /** O que a equipe de canto faz, em uma ou duas frases. */
  musica: string;
  fontes: string;
  situacao: (tipo: TipoDeDia) => Situacao;
  /** Momentos do acervo (meta `momento`) cujos cantos servem a esta etapa. */
  momentos: readonly string[];
  /** Quando a etapa não tem lugar fixo: onde pode entrar, segundo cada fonte. */
  lugares?: readonly Lugar[];
  /** O que padre, povo e ministros dizem; ver falas-da-missa.ts. */
  falas?: FalasDaEtapa;
}

export interface Lugar {
  quando: string;
  onde: string;
  fonte: string;
}

/** Marca no trilho: "isto pode entrar aqui", sem ser uma etapa própria. */
export interface Marco {
  marco: string;
  fonte: string;
}

export interface Caminho {
  nome: string;
  vale: (tipo: TipoDeDia) => boolean;
  etapas: readonly Etapa[];
}

export interface Bifurcacao {
  nome: string;
  caminhos: readonly Caminho[];
}

export type NoDoRoteiro = Etapa | Bifurcacao | Marco;

export interface ParteDoRoteiro {
  nome: string;
  ref: string;
  nos: readonly NoDoRoteiro[];
}

export const TIPOS_DE_DIA: Readonly<Record<TipoDeDia, string>> = {
  dom: "Domingo comum", adv: "Advento", qua: "Quaresma",
  pas: "Páscoa ou Pentecostes", sol: "Solenidade", sem: "Dia de semana",
};

export const PAPEIS: Readonly<Record<Papel, string>> = {
  todos: "Todos cantam", coro: "Coro ou cantor", salmista: "Salmista",
  instrumento: "Instrumentos acompanham", solo: "Instrumental solo", silencio: "Silêncio",
};

/** Como o tempo muda a música da missa inteira: a primeira parada do caminho. */
export const MUSICA_POR_TEMPO: ReadonlyArray<readonly [TipoDeDia, string]> = [
  ["adv", "Instrumentos com moderação, sem antecipar a alegria do Natal (IGMR 313). Sem instrumental solo (MS 66)."],
  ["qua", "Instrumentos só para sustentar o canto, exceto no 4º domingo e em solenidades (IGMR 313). Sem instrumental solo (MS 66)."],
  ["pas", "Sequência obrigatória e despedida com duplo Aleluia (IGMR 64; Missal)."],
];

export const ehBifurcacao = (no: NoDoRoteiro): no is Bifurcacao => "caminhos" in no;
export const ehMarco = (no: NoDoRoteiro): no is Marco => "marco" in no;


const sempre = (nota = ""): Situacao => ["sempre", nota];
const depende = (nota: string): Situacao => ["depende", nota];
const nao = (nota: string): Situacao => ["nao", nota];
const SEMPRE = (): Situacao => sempre();
const todoDia = (): boolean => true;

function etapa(nome: string, papeis: readonly Papel[], musica: string, fontes: string, situacao: (tipo: TipoDeDia) => Situacao = SEMPRE): Etapa {
  return { nome, papeis, musica, fontes, situacao, momentos: [] };
}

/** Liga a etapa aos cantos do acervo. Ex.: `comCantos(etapa(...), "comunhão")`. */
const comCantos = (base: Etapa, ...momentos: string[]): Etapa => ({ ...base, momentos });

/** Liga a etapa às suas falas. Ex.: `comFalas(etapa(...), F.F_CREIO)`. */
const comFalas = (base: Etapa, falas: FalasDaEtapa): Etapa => ({ ...base, falas });

const KYRIE = comFalas(comCantos(etapa("Senhor, tende piedade", ["todos", "coro"], "Todos cantam com o coro ou cantor; cada invocação, em regra, duas vezes.", "IGMR 52"), "ato penitencial"), F.F_KYRIE);
const atoPenitencial = (nome: string, falas: FalasDaEtapa): Etapa =>
  comFalas(comCantos(etapa(nome, ["silencio", "todos"], "Breve silêncio, instrumentos calados. A confissão pode ser cantada.", "IGMR 45, 51; Missal"), "ato penitencial"), falas);

function gloria(tipo: TipoDeDia): Situacao {
  if (tipo === "adv" || tipo === "qua") return nao("Não há Glória nos domingos do Advento e da Quaresma.");
  if (tipo === "sem") return nao("Só em festas e celebrações solenes.");
  return sempre();
}

const soDomingoEFesta = (tipo: TipoDeDia, faltando: string): Situacao => tipo === "sem" ? nao(faltando) : sempre();

const PERDAO: Bifurcacao = {
  nome: "Pedido de perdão: uma das formas",
  caminhos: [
    { nome: "Confesso", vale: todoDia, etapas: [atoPenitencial("Confesso a Deus", F.F_CONFESSO), KYRIE] },
    { nome: "Tende compaixão", vale: todoDia, etapas: [atoPenitencial("Tende compaixão", F.F_COMPAIXAO), KYRIE] },
    { nome: "Invocações", vale: todoDia, etapas: [atoPenitencial("Invocações com Kyrie", F.F_INVOCACOES)] },
    { nome: "Aspersão da água", vale: (t) => t !== "sem", etapas: [
      comFalas(comCantos(etapa("Bênção e aspersão", ["todos", "coro", "instrumento"], "Canto enquanto o padre asperge o povo, em memória do batismo. Substitui o ato penitencial.", "IGMR 51; Missal, apêndice",
        (t) => t === "sem" ? nao("Próprio do domingo.") : depende(t === "pas" ? "Indicada sobretudo no Tempo Pascal." : "Por vezes, aos domingos.")), "aspersão"), F.F_ASPERSAO),
    ] },
  ],
};

const ACLAMACAO: Bifurcacao = {
  nome: "Aclamação ao Evangelho: conforme o tempo",
  caminhos: [
    { nome: "Aleluia", vale: (t) => t !== "qua", etapas: [
      comFalas(comCantos(etapa("Aleluia", ["todos", "coro", "instrumento"], "Todos de pé. O coro ou cantor começa, o povo repete; o versículo é do coro ou cantor.", "IGMR 62a"), "aclamação ao evangelho"), F.F_ALELUIA),
    ] },
    { nome: "Fora do Aleluia", vale: (t) => t === "qua", etapas: [
      comFalas(comCantos(etapa("Aclamação da Quaresma", ["todos", "coro"], "No lugar do Aleluia, outra aclamação e o versículo do Lecionário.", "IGMR 62b"), "aclamação ao evangelho"), F.F_ACLAMACAO_QUARESMA),
    ] },
  ],
};

const DEPOIS_DA_COMUNHAO: Bifurcacao = {
  nome: "Depois da comunhão: um dos dois",
  caminhos: [
    { nome: "Silêncio", vale: todoDia, etapas: [
      etapa("Oração em silêncio", ["silencio"], "Padre e povo rezam em silêncio por algum tempo.", "IGMR 45, 88", () => depende("Se for oportuno.")),
    ] },
    { nome: "Hino de louvor", vale: todoDia, etapas: [
      comCantos(etapa("Salmo ou hino de louvor", ["todos", "instrumento"], "Toda a assembleia canta; então o canto da comunhão termina antes.", "IGMR 86, 88", () => depende("Se desejar.")), "ação de graças", "cântico bíblico"),
    ] },
  ],
};

/**
 * Coroa do Advento: piedade popular (Diretório sobre a Piedade Popular, 98),
 * sem lugar fixo na missa. O Livro de Bênçãos dos EUA (n. 1509-1520) traz o
 * rito; o Ritual de Bênçãos brasileiro não foi achado na internet, então os
 * costumes daqui vêm dos folhetos de Brasília e Goiânia (Advento de 2025).
 */
export const COROA: Etapa = {
  ...comCantos(etapa("Coroa do Advento", ["todos", "coro", "instrumento"],
    "Enquanto se acendem as velas, um canto ou refrão meditativo repetido. Uma vela a mais a cada domingo; a rosa no 3º.",
    "Livro de Bênçãos (EUA) 1509-1520; Diretório sobre a Piedade Popular 98",
    (t) => t === "adv" ? depende("Costume, não obrigação.") : nao("Só no Advento.")), "coroa do advento", "refrão orante"),
  falas: F.F_COROA,
  lugares: [
    { quando: "1º domingo", onde: "Bênção depois da homilia, encerrando a oração dos fiéis; acende-se a 1ª vela.", fonte: "Livro de Bênçãos 1517-1520" },
    { quando: "2º ao 4º domingo", onde: "Antes da missa ou logo antes da oração do dia, sem ritos novos.", fonte: "Livro de Bênçãos 1513" },
    { quando: "Brasília", onde: "Depois da saudação, antes do ato penitencial, com uma oração.", fonte: "Folheto da Arq. de Brasília, 4º Dom. do Advento 2025" },
    { quando: "Goiânia", onde: "Antes da missa, durante o refrão meditativo.", fonte: "Folheto Comunhão e Participação, 21/12/2025" },
  ],
};

/** Antes de tudo: o que cada um prepara antes da procissão de entrada. */
export const PREPARACAO: Etapa = etapa("Preparação", ["silencio"],
  "Escolhem os cantos de forma criteriosa, em unidade com o padre.", "IGMR 45, 105, 117-119; Dir. Toledo 146, 260, 311");

const marcoDaCoroa = (marco: string, fonte: string): Marco => ({ marco: `Coroa do Advento: ${marco}`, fonte });

const RITOS_INICIAIS: readonly NoDoRoteiro[] = [
  comCantos(etapa("Canto de entrada", ["todos", "coro", "instrumento", "solo"], "Coro e povo alternam, ou só o coro.", "IGMR 47-48; MS 65"), "entrada"),
  comFalas(etapa("Saudação", ["todos"], "Diálogos com o padre: os primeiros a cantar quando a equipe canta pouco.", "IGMR 50; MS 29"), F.F_SAUDACAO),
  marcoDaCoroa("costume brasileiro, aqui", "Folhetos de Brasília 2025; Arquimoc 2025"),
  PERDAO,
  comFalas(comCantos(etapa("Glória", ["todos", "coro", "instrumento"], "Texto oficial, sem troca. Entoado pelo padre, cantor ou coro; cantado por todos ou alternado.", "IGMR 53", gloria), "glória"), F.F_GLORIA),
  marcoDaCoroa("2º ao 4º domingo, pode ser aqui", "Livro de Bênçãos 1513"),
  comFalas(etapa("Oração do dia", ["silencio"], "Silêncio depois do \"Oremos\"; nenhum canto ou instrumento enquanto o padre reza.", "IGMR 32, 54"), F.F_COLETA),
];

const PALAVRA: readonly NoDoRoteiro[] = [
  comFalas(etapa("Primeira leitura", ["silencio"], "Instrumentos calados durante a leitura; depois, breve silêncio para meditar.", "IGMR 45; MS 64"), F.F_LEITURA),
  comFalas(comCantos(etapa("Salmo responsorial", ["salmista", "todos", "instrumento"], "O salmista canta os versos no ambão; o povo, sentado, responde o refrão. Salmo do Lecionário.", "IGMR 61; MS 33"), "salmo"), F.F_SALMO),
  comFalas(etapa("Segunda leitura", ["silencio"], "Como a primeira: instrumentos calados.", "IGMR 357", (t) => soDomingoEFesta(t, "Dia de semana tem uma leitura antes do Evangelho.")), F.F_LEITURA),
  etapa("Sequência", ["coro", "todos"], "Hino cantado antes do Aleluia.", "IGMR 64", (t) => t === "pas" ? sempre("Obrigatória na Páscoa e em Pentecostes.") : nao("Facultativa só em Corpus Christi e N. Sra. das Dores.")),
  ACLAMACAO,
  comFalas(etapa("Evangelho e homilia", ["silencio"], "Instrumentos calados; depois da homilia, breve silêncio.", "IGMR 45, 66; MS 64"), F.F_EVANGELHO),
  comFalas(etapa("Creio", ["todos", "coro"], "Cantado ou recitado; cantado, é de todos juntos ou alternado com o coro.", "IGMR 68", (t) => soDomingoEFesta(t, "Só em celebrações mais solenes.")), F.F_CREIO),
  comFalas(comCantos(etapa("Oração dos fiéis", ["coro", "todos"], "O cantor pode propor as intenções; o povo responde, e a resposta pode ser cantada.", "IGMR 69, 71"), "oração dos fiéis"), F.F_PRECES),
  marcoDaCoroa("1º domingo, a bênção fecha a oração dos fiéis", "Livro de Bênçãos 1518-1520"),
];

const EUCARISTIA: readonly NoDoRoteiro[] = [
  comCantos(etapa("Preparação dos dons", ["todos", "coro", "instrumento", "solo"], "Canto como o de entrada, acompanhando a procissão das oferendas.", "IGMR 74; MS 65"), "ofertório"),
  comFalas(etapa("Oração sobre as oferendas", ["silencio"], "Instrumentos calados; o povo responde Amém.", "IGMR 32, 77"), F.F_OFERENDAS),
  comFalas(comCantos(etapa("Prefácio e Santo", ["todos"], "O Santo é de todo o povo com o padre. Prioridade máxima para cantar.", "IGMR 79b; MS 29"), "santo"), F.F_PREFACIO),
  comFalas(etapa("Oração eucarística", ["silencio"], "Nenhum canto nem instrumento enquanto o padre reza; o grupo também escuta em silêncio.", "IGMR 32; MS 64; Dir. Toledo 294"), F.F_ORACAO_EUCARISTICA),
  comFalas(comCantos(etapa("Mistério da fé e Amém", ["todos"], "O povo aclama depois de \"Eis o mistério da fé\" e conclui a doxologia com o grande Amém.", "IGMR 147, 151"), "aclamação memorial"), F.F_MISTERIO),
  comFalas(comCantos(etapa("Pai-nosso", ["todos"], "Todos rezam ou cantam com o padre; o povo conclui com \"Vosso é o reino\".", "IGMR 81; MS 29"), "pai-nosso"), F.F_PAI_NOSSO),
  comFalas(etapa("Rito da paz", [], "A IGMR não prevê canto aqui: depois da paz começa a fração.", "IGMR 82-83, 154", () => depende("O abraço é conforme o caso.")), F.F_PAZ),
  comFalas(comCantos(etapa("Cordeiro de Deus", ["coro", "todos"], "O coro ou cantor canta a súplica e o povo responde. Repete-se enquanto dura a fração e termina em \"dai-nos a paz\".", "IGMR 83"), "cordeiro"), F.F_CORDEIRO),
  comFalas(comCantos(etapa("Comunhão", ["todos", "coro", "instrumento", "solo"], "Começa quando o padre comunga e acompanha a procissão da comunhão.", "IGMR 86-87; MS 65"), "comunhão"), F.F_COMUNHAO),
  DEPOIS_DA_COMUNHAO,
  comFalas(etapa("Oração depois da comunhão", ["silencio"], "Instrumentos calados; o povo responde Amém.", "IGMR 32, 89"), F.F_POS_COMUNHAO),
];

const RITOS_FINAIS: readonly NoDoRoteiro[] = [
  etapa("Avisos", [], "Breves, se forem necessários.", "IGMR 90a", () => depende("Se necessário.")),
  comFalas(etapa("Bênção", ["todos"], "O povo responde Amém a cada invocação.", "IGMR 90b, 167"), F.F_BENCAO),
  comFalas(etapa("Despedida", ["todos"], "O povo responde Graças a Deus; pode ser cantada.", "IGMR 90c, 168; MS 29",
    (t) => sempre(t === "pas" ? "Com duplo Aleluia na Oitava da Páscoa e em Pentecostes." : "")), F.F_DESPEDIDA),
  comCantos(etapa("Saída e canto final", ["todos", "coro", "instrumento", "solo"], "A IGMR não prevê; é costume.", "Costume; MS 36, 65", () => depende("Combinado com a equipe.")), "envio"),
];

export const ROTEIRO: readonly ParteDoRoteiro[] = [
  { nome: "Ritos iniciais", ref: "IGMR 46-54", nos: RITOS_INICIAIS },
  { nome: "Liturgia da Palavra", ref: "IGMR 55-71", nos: PALAVRA },
  { nome: "Liturgia eucarística", ref: "IGMR 72-89", nos: EUCARISTIA },
  { nome: "Ritos finais", ref: "IGMR 90", nos: RITOS_FINAIS },
];

/** Todas as etapas, inclusive as de dentro das bifurcações. */
export function todasAsEtapas(): Etapa[] {
  const daParte = (no: NoDoRoteiro): Etapa[] => ehMarco(no) ? [] : ehBifurcacao(no) ? no.caminhos.flatMap((c) => c.etapas) : [no];
  return [PREPARACAO, COROA, ...ROTEIRO.flatMap((parte) => parte.nos.flatMap(daParte))];
}

const DIAS = Object.keys(TIPOS_DE_DIA) as TipoDeDia[];

/** Estado da etapa olhando todos os tipos de dia: "sempre" só se nunca varia. */
export function estadoGeral(etapaDoRoteiro: Etapa): Estado {
  return DIAS.every((t) => etapaDoRoteiro.situacao(t)[0] === "sempre") ? "sempre" : "depende";
}

export interface GrupoDeDias {
  estado: Estado;
  nota: string;
  dias: readonly TipoDeDia[];
}

/**
 * As possibilidades da etapa, juntando os dias que dão o mesmo resultado.
 * Ex.: Glória → sempre em domingo comum, Páscoa e solenidade; não no Advento
 * e na Quaresma; não em dia de semana.
 */
export function gruposPorDia(etapaDoRoteiro: Etapa): GrupoDeDias[] {
  const grupos = new Map<string, GrupoDeDias>();
  for (const dia of DIAS) {
    const [estado, nota] = etapaDoRoteiro.situacao(dia);
    const chave = `${estado}|${nota}`;
    const grupo = grupos.get(chave);
    grupos.set(chave, { estado, nota, dias: [...(grupo?.dias ?? []), dia] });
  }
  const ordem: Readonly<Record<Estado, number>> = { sempre: 0, depende: 1, nao: 2 };
  return [...grupos.values()].sort((x, y) => ordem[x.estado] - ordem[y.estado]);
}

/** Dias em que um caminho de bifurcação vale. Ex.: Aleluia → todos menos a Quaresma. */
export const diasDoCaminho = (caminho: Caminho): TipoDeDia[] => DIAS.filter((d) => caminho.vale(d));

const PASCOA_E_PENTECOSTES = new Set(["Domingo de Páscoa", "Pentecostes"]);

/**
 * Qual roteiro serve a um dia do calendário. O Domingo de Ramos segue o da
 * Quaresma (sem Glória, sem Aleluia); ritos próprios ficam fora do roteiro.
 * Ex.: `tipoDoDia(diaLiturgico("2026-12-20"))` → `"adv"`.
 */
export function tipoDoDia(dia: DiaLiturgico): TipoDeDia {
  if (PASCOA_E_PENTECOSTES.has(dia.nome)) return "pas";
  const domingo = dia.nome.includes("Domingo");
  if (domingo && dia.tempo === "advento") return "adv";
  if (domingo && (dia.tempo === "quaresma" || dia.tempo === "semana santa")) return "qua";
  if (domingo) return "dom";
  if (/^(\S+ )?Semana|^Tempo /.test(dia.nome)) return "sem";
  return "sol";
}
