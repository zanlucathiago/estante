import type { DiaLiturgico } from "./calendario";

/**
 * As partes da missa na ordem em que acontecem, com o que a Igreja diz de
 * cada uma. Serve para montar o roteiro e para estudar.
 *
 * Fonte: Instrução Geral sobre o Missal Romano (IGMR), números entre
 * parênteses; Musicam Sacram (MS). Links em `REFERENCIAS`.
 */

export type Parte = "Ritos iniciais" | "Liturgia da Palavra" | "Liturgia eucarística" | "Ritos finais";
/** "rito": o canto é o próprio rito, texto fixo. "acompanha": canto que acompanha uma ação. */
export type Funcao = "rito" | "acompanha" | "resposta" | "opcional";

export interface Momento {
  /** Igual ao `{meta: momento ...}` dos cantos, para sugerir os que servem. */
  chave: string;
  nome: string;
  parte: Parte;
  funcao: Funcao;
  sentido: string;
  regra: string;
  /** Parágrafos da IGMR ou outro documento. */
  ref: string;
  /** Entra no roteiro novo por padrão. */
  padrao: boolean;
}

export const REFERENCIAS: Readonly<Record<string, string>> = {
  IGMR: "https://arquidiocesedegoiania.org.br/wp-content/uploads/2025/02/instrucao-geral-do-missal-romano-0393222.pdf",
  "IGMR (Vaticano, inglês)": "https://www.vatican.va/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20030317_ordinamento-messale_en.html",
  MS: "https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_instr_19670305_musicam-sacram_en.html",
  SC: "https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_const_19631204_sacrosanctum-concilium_po.html",
};

const m = (chave: string, nome: string, parte: Parte, funcao: Funcao, sentido: string, regra: string, ref: string, padrao = true): Momento =>
  ({ chave, nome, parte, funcao, sentido, regra, ref, padrao });

export const MOMENTOS: readonly Momento[] = [
  m("entrada", "Entrada", "Ritos iniciais", "acompanha",
    "Abre a celebração, une o povo e introduz no mistério do dia ou do tempo.",
    "Acompanha a procissão; combina com o dia ou o tempo litúrgico.", "IGMR 47-48"),
  m("coroa do advento", "Coroa do Advento", "Ritos iniciais", "opcional",
    "Acender a vela da semana; costume do Advento, não rito do Missal.",
    "Breve: um mantra ou refrão enquanto se acende a vela.", "Diretório sobre piedade popular e liturgia, 98", false),
  m("aspersão", "Aspersão da água", "Ritos iniciais", "opcional",
    "Recordar o batismo; substitui o ato penitencial, sobretudo no Tempo Pascal.",
    "Quando há aspersão, não há ato penitencial.", "IGMR 51; Missal Romano, apêndice", false),
  m("ato penitencial", "Ato penitencial", "Ritos iniciais", "rito",
    "Reconhecer-se pecador e pedir perdão antes de ouvir a Palavra.",
    "Há breve silêncio antes. Se a fórmula já traz o Kyrie, ele não se repete.", "IGMR 51-52"),
  m("glória", "Glória", "Ritos iniciais", "rito",
    "Hino antiquíssimo em que a Igreja glorifica o Pai e o Cordeiro.",
    "Texto oficial, sem troca por outra letra. Omitido nos domingos do Advento e da Quaresma.", "IGMR 53"),
  m("salmo", "Salmo responsorial", "Liturgia da Palavra", "rito",
    "Resposta meditada à primeira leitura; é Palavra de Deus.",
    "Em regra o salmo do Lecionário; não se troca por canto não bíblico.", "IGMR 57, 61"),
  m("aclamação ao evangelho", "Aclamação ao Evangelho", "Liturgia da Palavra", "rito",
    "O povo acolhe e saúda o Senhor que vai falar no Evangelho.",
    "De pé. Aleluia sempre, menos na Quaresma, quando se usa outra aclamação.", "IGMR 62"),
  m("oração dos fiéis", "Oração dos fiéis", "Liturgia da Palavra", "resposta",
    "O povo exerce seu sacerdócio rezando por todos.",
    "A resposta pode ser cantada.", "IGMR 69-71", false),
  m("ofertório", "Apresentação das oferendas", "Liturgia eucarística", "acompanha",
    "Levar ao altar o pão e o vinho que se tornarão o Corpo e o Sangue de Cristo.",
    "Vai pelo menos até os dons estarem no altar.", "IGMR 74"),
  m("santo", "Santo", "Liturgia eucarística", "rito",
    "Unir-se aos anjos e santos; faz parte da Oração Eucarística.",
    "Todo o povo canta com o padre; texto oficial.", "IGMR 79b"),
  m("aclamação memorial", "Aclamação memorial e Amém", "Liturgia eucarística", "resposta",
    "Anunciar a morte e a ressurreição do Senhor; o Amém confirma toda a Oração Eucarística.",
    "Enquanto o padre reza, o instrumento se cala.", "IGMR 79, 151; MS 64", false),
  m("pai-nosso", "Pai-nosso", "Liturgia eucarística", "rito",
    "Pedir o pão de cada dia e o perdão, preparando a comunhão.",
    "Só o texto da oração do Senhor.", "IGMR 81", false),
  m("cordeiro", "Cordeiro de Deus", "Liturgia eucarística", "rito",
    "Acompanha a fração do pão.",
    "Repete-se enquanto durar a fração; termina com \"dai-nos a paz\".", "IGMR 83"),
  m("comunhão", "Comunhão", "Liturgia eucarística", "acompanha",
    "Unir as vozes mostra a união dos corações de quem comunga.",
    "Começa quando o padre comunga e segue enquanto os fiéis comungam. Combina com o Evangelho do dia.", "IGMR 86-87"),
  m("ação de graças", "Depois da comunhão", "Liturgia eucarística", "opcional",
    "Silêncio ou louvor depois da comunhão.",
    "Salmo ou hino cantado por todos, se oportuno.", "IGMR 88", false),
  m("envio", "Envio", "Ritos finais", "opcional",
    "Voltar às boas obras louvando a Deus.",
    "A IGMR não prevê canto final; é costume. Combine com a equipe.", "IGMR 90"),
];

/** Por que um momento sai do roteiro neste dia, ou `undefined` se fica. */
export function motivoParaOmitir(chave: string, dia: DiaLiturgico): string | undefined {
  const domingo = dia.nome.includes("Domingo");
  if (chave === "glória" && domingo && (dia.tempo === "advento" || dia.tempo === "quaresma")) {
    return "Sem Glória nos domingos do Advento e da Quaresma (IGMR 53).";
  }
  if (chave === "coroa do advento" && dia.tempo !== "advento") return "Só no Advento.";
  return undefined;
}

/** Observação do dia para o momento. Ex.: na Quaresma, a aclamação sem Aleluia. */
export function avisoDoDia(chave: string, dia: DiaLiturgico): string | undefined {
  if (chave === "aclamação ao evangelho" && (dia.tempo === "quaresma" || dia.tempo === "semana santa")) {
    return "Quaresma: não se canta Aleluia; use outra aclamação, como \"Louvor a vós, ó Cristo\" (IGMR 62b).";
  }
  if (chave === "comunhão") return "Comece quando o padre comungar (IGMR 86).";
  if (chave === "salmo") return `Salmo do Lecionário do dia (Ano ${dia.ano}). Confira no folheto ou na Liturgia Diária.`;
  return undefined;
}

/** Momentos sugeridos para um dia: os padrão, mais a coroa no Advento, menos os omitidos. */
export function momentosSugeridos(dia: DiaLiturgico): Momento[] {
  return MOMENTOS.filter((momento) => (momento.padrao || (momento.chave === "coroa do advento" && dia.tempo === "advento"))
    && !motivoParaOmitir(momento.chave, dia));
}
