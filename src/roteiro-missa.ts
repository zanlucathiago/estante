import type { DiaLiturgico } from "./calendario";

/**
 * O roteiro completo da missa, passo a passo, e o que muda conforme o dia.
 * Fonte: Instrução Geral sobre o Missal Romano (IGMR); onde a regra vem de
 * outro livro (Missal, Ritual de Bênçãos) ou é costume, `ref` diz isso.
 */

export type TipoDeDia = "dom" | "adv" | "qua" | "pas" | "sol" | "sem";
export type Estado = "sempre" | "depende" | "nao";
export type Situacao = readonly [Estado, string];

export interface PassoDaMissa {
  nome: string;
  ref: string;
  situacao: (tipo: TipoDeDia) => Situacao;
}

export interface ParteDoRoteiro {
  nome: string;
  ref: string;
  passos: readonly PassoDaMissa[];
}

export const TIPOS_DE_DIA: Readonly<Record<TipoDeDia, string>> = {
  dom: "Domingo do Tempo Comum", adv: "Domingo do Advento", qua: "Domingo da Quaresma",
  pas: "Páscoa ou Pentecostes", sol: "Solenidade", sem: "Dia de semana",
};

/** Lembretes do tempo que valem para a missa inteira. */
export const AVISOS_DO_TEMPO: Partial<Record<TipoDeDia, string>> = {
  adv: "Advento: instrumentos com moderação, sem antecipar a alegria do Natal (IGMR 313). A coroa do Advento é costume (Ritual de Bênçãos).",
  qua: "Quaresma: instrumentos só para sustentar o canto (IGMR 313). Sem Glória e sem Aleluia.",
  pas: "Tempo Pascal: o Aleluia em destaque e o círio pascal aceso.",
};

const sempre = (nota = ""): Situacao => ["sempre", nota];
const depende = (nota: string): Situacao => ["depende", nota];
const nao = (nota: string): Situacao => ["nao", nota];
const passo = (nome: string, ref: string, situacao: (tipo: TipoDeDia) => Situacao): PassoDaMissa => ({ nome, ref, situacao });

function aspersao(tipo: TipoDeDia): Situacao {
  if (tipo === "sem") return nao("Próprio do domingo.");
  if (tipo === "pas") return depende("Muito indicada no Tempo Pascal; substitui o ato penitencial.");
  return depende("Substitui o ato penitencial.");
}

function gloria(tipo: TipoDeDia): Situacao {
  if (tipo === "adv" || tipo === "qua") return nao("Sem Glória nos domingos do Advento e da Quaresma.");
  if (tipo === "sem") return nao("Só em festas e celebrações solenes.");
  return sempre("Hino com o texto oficial.");
}

const RITOS_INICIAIS: readonly PassoDaMissa[] = [
  passo("Canto de entrada", "IGMR 47-48", () => sempre("Acompanha a procissão; sem canto, recita-se a antífona.")),
  passo("Sinal da cruz e saudação", "IGMR 49-50", () => sempre()),
  passo("Bênção e aspersão da água", "IGMR 51; Missal, apêndice", aspersao),
  passo("Ato penitencial", "IGMR 51", () => sempre("Não se faz quando há aspersão.")),
  passo("Senhor, tende piedade", "IGMR 52", () => sempre("Omite-se se a fórmula do ato penitencial já o trouxe.")),
  passo("Glória", "IGMR 53", gloria),
  passo("Oração do dia (coleta)", "IGMR 54", () => sempre()),
];

const PALAVRA: readonly PassoDaMissa[] = [
  passo("Primeira leitura", "IGMR 59-60", () => sempre()),
  passo("Salmo responsorial", "IGMR 61", () => sempre("Salmo do Lecionário, de preferência cantado.")),
  passo("Segunda leitura", "IGMR 357", (t) => t === "sem" ? nao("Dia de semana tem uma leitura antes do Evangelho.") : sempre("Domingos e solenidades têm três leituras.")),
  passo("Sequência", "IGMR 64", (t) => t === "pas" ? sempre("Obrigatória na Páscoa e em Pentecostes; vem antes da aclamação.") : nao("Facultativa só em Corpus Christi e N. Sra. das Dores.")),
  passo("Aclamação ao Evangelho", "IGMR 62-63", (t) => t === "qua" ? sempre("Sem Aleluia: outra aclamação, como \"Louvor a vós, ó Cristo\".") : sempre("Aleluia, de pé.")),
  passo("Evangelho", "IGMR 60, 134", () => sempre()),
  passo("Homilia", "IGMR 65-66", (t) => t === "sem" ? depende("Recomendada.") : sempre("Obrigatória em domingos e dias de preceito.")),
  passo("Profissão de fé (Creio)", "IGMR 67-68", (t) => t === "sem" ? nao("Só em celebrações mais solenes.") : sempre("Domingos e solenidades.")),
  passo("Oração dos fiéis", "IGMR 69-71", () => sempre("Normalmente presente; a resposta pode ser cantada.")),
];

const EUCARISTIA: readonly PassoDaMissa[] = [
  passo("Preparação dos dons e canto", "IGMR 73-76", () => sempre("O canto vai pelo menos até os dons estarem no altar.")),
  passo("Oração sobre as oferendas", "IGMR 77", () => sempre()),
  passo("Prefácio e Santo", "IGMR 79a-b", () => sempre("O Santo é cantado por todo o povo com o padre.")),
  passo("Oração eucarística", "IGMR 78-79", () => sempre("Instrumentos calados enquanto o padre reza.")),
  passo("Aclamação memorial", "IGMR 79e, 151", () => sempre("\"Eis o mistério da fé\".")),
  passo("Doxologia e grande Amém", "IGMR 79h", () => sempre()),
  passo("Pai-nosso", "IGMR 81", () => sempre()),
  passo("Rito da paz", "IGMR 82, 154", () => depende("O abraço da paz é dado se for oportuno.")),
  passo("Fração do pão e Cordeiro de Deus", "IGMR 83", () => sempre("Repete-se enquanto dura a fração.")),
  passo("Comunhão e canto", "IGMR 84-87", () => sempre("O canto começa quando o padre comunga.")),
  passo("Silêncio ou hino de louvor", "IGMR 88", () => depende("Silêncio sagrado; pode haver salmo ou hino.")),
  passo("Oração depois da comunhão", "IGMR 89", () => sempre()),
];

const RITOS_FINAIS: readonly PassoDaMissa[] = [
  passo("Avisos breves", "IGMR 90a", () => depende("Só se necessário.")),
  passo("Saudação e bênção", "IGMR 90b", () => sempre("Pode ser bênção solene ou oração sobre o povo.")),
  passo("Despedida", "IGMR 90c; Missal", (t) => sempre(t === "pas" ? "Com duplo Aleluia na Oitava da Páscoa e em Pentecostes." : "")),
  passo("Canto final", "costume", () => depende("A IGMR não prevê; é costume combinado com a equipe.")),
];

export const ROTEIRO: readonly ParteDoRoteiro[] = [
  { nome: "Ritos iniciais", ref: "IGMR 46", passos: RITOS_INICIAIS },
  { nome: "Liturgia da Palavra", ref: "IGMR 55", passos: PALAVRA },
  { nome: "Liturgia eucarística", ref: "IGMR 72", passos: EUCARISTIA },
  { nome: "Ritos finais", ref: "IGMR 90", passos: RITOS_FINAIS },
];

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
