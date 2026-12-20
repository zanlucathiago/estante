import type { DiaLiturgico } from "./calendario";

/**
 * O caminho da missa, do início ao fim: etapas, bifurcações (quando há mais
 * de um modo de fazer) e o que os músicos fazem em cada etapa.
 * Fontes conferidas no texto: IGMR (tradução brasileira, 2002), Musicam
 * Sacram (MS, 1967) e CNBB Estudos 79. Onde a regra é de outro livro ou é
 * costume, `fontes` diz isso.
 */

export type TipoDeDia = "dom" | "adv" | "qua" | "pas" | "sol" | "sem";
/** "todos" mostra todas as possibilidades, sem escolher um dia. */
export type Visao = TipoDeDia | "todos";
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

export type NoDoRoteiro = Etapa | Bifurcacao;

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

/** Lembretes do tempo que valem para a missa inteira. */
export const AVISOS_DO_TEMPO: Partial<Record<TipoDeDia, string>> = {
  adv: "Advento: instrumentos com moderação, sem antecipar a alegria do Natal (IGMR 313). Sem instrumental solo (MS 66).",
  qua: "Quaresma: instrumentos só para sustentar o canto, exceto no 4º domingo e em solenidades (IGMR 313). Sem instrumental solo (MS 66).",
  pas: "Páscoa e Pentecostes: sequência obrigatória e despedida com duplo Aleluia.",
};

export const ehBifurcacao = (no: NoDoRoteiro): no is Bifurcacao => "caminhos" in no;

/** Papéis de uma etapa no dia: sem instrumental solo no Advento e na Quaresma (MS 66). */
export function papeisNoDia(etapa: Etapa, visao: Visao): readonly Papel[] {
  if (visao !== "adv" && visao !== "qua") return etapa.papeis;
  return etapa.papeis.filter((p) => p !== "solo");
}

const sempre = (nota = ""): Situacao => ["sempre", nota];
const depende = (nota: string): Situacao => ["depende", nota];
const nao = (nota: string): Situacao => ["nao", nota];
const SEMPRE = (): Situacao => sempre();
const todoDia = (): boolean => true;

function etapa(nome: string, papeis: readonly Papel[], musica: string, fontes: string, situacao: (tipo: TipoDeDia) => Situacao = SEMPRE): Etapa {
  return { nome, papeis, musica, fontes, situacao };
}

function gloria(tipo: TipoDeDia): Situacao {
  if (tipo === "adv" || tipo === "qua") return nao("Não há Glória nos domingos do Advento e da Quaresma.");
  if (tipo === "sem") return nao("Só em festas e celebrações solenes.");
  return sempre();
}

const soDomingoEFesta = (tipo: TipoDeDia, faltando: string): Situacao => tipo === "sem" ? nao(faltando) : sempre();

const PERDAO: Bifurcacao = {
  nome: "Pedido de perdão: um dos dois",
  caminhos: [
    { nome: "Ato penitencial", vale: todoDia, etapas: [
      etapa("Ato penitencial", ["silencio", "todos"], "Breve silêncio, instrumentos calados. A confissão pode ser cantada.", "IGMR 45, 51"),
      etapa("Senhor, tende piedade", ["todos", "coro"], "Todos cantam com o coro ou cantor; cada invocação, em regra, duas vezes. Omite-se se já veio no ato penitencial.", "IGMR 52"),
    ] },
    { nome: "Aspersão da água", vale: (t) => t !== "sem", etapas: [
      etapa("Bênção e aspersão", ["todos", "coro", "instrumento"], "Canto enquanto o padre asperge o povo, em memória do batismo. Substitui o ato penitencial.", "IGMR 51; Missal, apêndice",
        (t) => t === "sem" ? nao("Próprio do domingo.") : depende(t === "pas" ? "Indicada sobretudo no Tempo Pascal." : "Por vezes, aos domingos.")),
    ] },
  ],
};

const ACLAMACAO: Bifurcacao = {
  nome: "Aclamação ao Evangelho: conforme o tempo",
  caminhos: [
    { nome: "Aleluia", vale: (t) => t !== "qua", etapas: [
      etapa("Aleluia", ["todos", "coro", "instrumento"], "Todos de pé. O coro ou cantor começa, o povo repete; o versículo é do coro ou cantor.", "IGMR 62a"),
    ] },
    { nome: "Fora do Aleluia", vale: (t) => t === "qua", etapas: [
      etapa("Aclamação da Quaresma", ["todos", "coro"], "No lugar do Aleluia, outra aclamação e o versículo do Lecionário.", "IGMR 62b"),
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
      etapa("Salmo ou hino de louvor", ["todos", "instrumento"], "Toda a assembleia canta; então o canto da comunhão termina antes.", "IGMR 86, 88", () => depende("Se desejar.")),
    ] },
  ],
};

const RITOS_INICIAIS: readonly NoDoRoteiro[] = [
  etapa("Canto de entrada", ["todos", "coro", "instrumento", "solo"], "Coro e povo alternam, ou só o coro.", "IGMR 47-48; MS 65"),
  etapa("Saudação", ["todos"], "Diálogos com o padre: os primeiros a cantar quando a equipe canta pouco.", "IGMR 50; MS 29"),
  PERDAO,
  etapa("Glória", ["todos", "coro", "instrumento"], "Texto oficial, sem troca. Entoado pelo padre, cantor ou coro; cantado por todos ou alternado.", "IGMR 53", gloria),
  etapa("Oração do dia", ["silencio"], "Silêncio depois do \"Oremos\"; nenhum canto ou instrumento enquanto o padre reza.", "IGMR 32, 54"),
];

const PALAVRA: readonly NoDoRoteiro[] = [
  etapa("Primeira leitura", ["silencio"], "Instrumentos calados durante a leitura; depois, breve silêncio para meditar.", "IGMR 45; MS 64"),
  etapa("Salmo responsorial", ["salmista", "todos", "instrumento"], "O salmista canta os versos no ambão; o povo, sentado, responde o refrão. Salmo do Lecionário.", "IGMR 61; MS 33"),
  etapa("Segunda leitura", ["silencio"], "Como a primeira: instrumentos calados.", "IGMR 357", (t) => soDomingoEFesta(t, "Dia de semana tem uma leitura antes do Evangelho.")),
  etapa("Sequência", ["coro", "todos"], "Hino cantado antes do Aleluia.", "IGMR 64", (t) => t === "pas" ? sempre("Obrigatória na Páscoa e em Pentecostes.") : nao("Facultativa só em Corpus Christi e N. Sra. das Dores.")),
  ACLAMACAO,
  etapa("Evangelho e homilia", ["silencio"], "Instrumentos calados; depois da homilia, breve silêncio.", "IGMR 45, 66; MS 64"),
  etapa("Creio", ["todos", "coro"], "Cantado ou recitado; cantado, é de todos juntos ou alternado com o coro.", "IGMR 68", (t) => soDomingoEFesta(t, "Só em celebrações mais solenes.")),
  etapa("Oração dos fiéis", ["coro", "todos"], "O cantor pode propor as intenções; o povo responde, e a resposta pode ser cantada.", "IGMR 69, 71"),
];

const EUCARISTIA: readonly NoDoRoteiro[] = [
  etapa("Preparação dos dons", ["todos", "coro", "instrumento", "solo"], "Canto como o de entrada, até os dons estarem no altar.", "IGMR 74; MS 65"),
  etapa("Oração sobre as oferendas", ["silencio"], "Instrumentos calados; o povo responde Amém.", "IGMR 32, 77"),
  etapa("Prefácio e Santo", ["todos"], "O Santo é de todo o povo com o padre. Prioridade máxima para cantar.", "IGMR 79b; MS 29"),
  etapa("Oração eucarística", ["silencio"], "Nenhum canto nem instrumento enquanto o padre reza.", "IGMR 32; MS 64"),
  etapa("Mistério da fé e Amém", ["todos"], "O povo aclama depois de \"Eis o mistério da fé\" e conclui a doxologia com o grande Amém.", "IGMR 147, 151"),
  etapa("Pai-nosso", ["todos"], "Todos rezam ou cantam com o padre; o povo conclui com \"Vosso é o reino\".", "IGMR 81; MS 29"),
  etapa("Rito da paz", [], "Não há canto previsto: depois da paz começa a fração.", "IGMR 82-83, 154", () => depende("O abraço é conforme o caso.")),
  etapa("Cordeiro de Deus", ["coro", "todos"], "O coro ou cantor canta a súplica e o povo responde. Repete-se enquanto dura a fração e termina em \"dai-nos a paz\".", "IGMR 83"),
  etapa("Comunhão", ["todos", "coro", "instrumento", "solo"], "Começa quando o padre comunga e segue durante a distribuição. Os cantores também devem poder comungar.", "IGMR 86-87; MS 65"),
  DEPOIS_DA_COMUNHAO,
  etapa("Oração depois da comunhão", ["silencio"], "Instrumentos calados; o povo responde Amém.", "IGMR 32, 89"),
];

const RITOS_FINAIS: readonly NoDoRoteiro[] = [
  etapa("Avisos", [], "Breves, se forem necessários.", "IGMR 90a", () => depende("Se necessário.")),
  etapa("Bênção e despedida", ["todos"], "O povo responde Amém e Graças a Deus.", "IGMR 90b-c; Missal",
    (t) => sempre(t === "pas" ? "Despedida com duplo Aleluia na Oitava da Páscoa e em Pentecostes." : "")),
  etapa("Canto final", ["todos", "coro", "instrumento", "solo"], "A IGMR não prevê; é costume.", "Costume; MS 36, 65", () => depende("Combinado com a equipe.")),
];

export const ROTEIRO: readonly ParteDoRoteiro[] = [
  { nome: "Ritos iniciais", ref: "IGMR 46-54", nos: RITOS_INICIAIS },
  { nome: "Liturgia da Palavra", ref: "IGMR 55-71", nos: PALAVRA },
  { nome: "Liturgia eucarística", ref: "IGMR 72-89", nos: EUCARISTIA },
  { nome: "Ritos finais", ref: "IGMR 90", nos: RITOS_FINAIS },
];

/** Todas as etapas, inclusive as de dentro das bifurcações. */
export function todasAsEtapas(): Etapa[] {
  return ROTEIRO.flatMap((parte) => parte.nos.flatMap((no) => ehBifurcacao(no) ? no.caminhos.flatMap((c) => c.etapas) : [no]));
}

/**
 * Situação de uma etapa na visão escolhida. Em "todos", fica "depende" se
 * algum tipo de dia a omite ou a deixa opcional.
 * Ex.: `situacaoNaVisao(gloria, "todos")` → `["depende", "Não em todo dia."]`.
 */
export function situacaoNaVisao(etapaDoRoteiro: Etapa, visao: Visao): Situacao {
  if (visao !== "todos") return etapaDoRoteiro.situacao(visao);
  const estados = (Object.keys(TIPOS_DE_DIA) as TipoDeDia[]).map((t) => etapaDoRoteiro.situacao(t)[0]);
  if (estados.every((e) => e === "sempre")) return sempre();
  return depende(estados.includes("nao") ? "Não em todo dia." : "Opcional.");
}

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
