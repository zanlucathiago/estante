/**
 * Calendário litúrgico do rito romano no Brasil, só o necessário para montar
 * a missa: tempo, ano (A, B, C), cor e nome do domingo.
 *
 * Fontes: Normas Universais sobre o Ano Litúrgico e o Calendário (NUALC),
 * https://www.vatican.va/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20030317_ordinamento-messale_po.html
 * (anexo), e IGMR 346 para as cores. No Brasil a Epifania e a Ascensão vão ao
 * domingo (NUALC 7; decisão da CNBB); Corpus Christi fica na quinta-feira.
 */

export type TempoLiturgico = "advento" | "natal" | "quaresma" | "semana santa" | "páscoa" | "comum";
export type Cor = "roxo" | "rosa" | "branco" | "vermelho" | "verde";

export interface DiaLiturgico {
  /** Data civil do domingo ou dia celebrado, AAAA-MM-DD. */
  data: string;
  tempo: TempoLiturgico;
  /** Ciclo das leituras de domingo: A (Mateus), B (Marcos), C (Lucas). */
  ano: "A" | "B" | "C";
  cor: Cor;
  nome: string;
}

const DIA = 86_400_000;

function paraData(texto: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) throw new Error(`Data inválida: "${texto}". Esperado AAAA-MM-DD.`);
  return new Date(`${texto}T12:00:00Z`);
}

function paraTexto(data: Date): string {
  return data.toISOString().slice(0, 10);
}

/** Soma dias a uma data. Ex.: `somarDias("2026-12-19", 1)` → `"2026-12-20"`. */
export function somarDias(data: string, dias: number): string {
  return paraTexto(new Date(paraData(data).getTime() + dias * DIA));
}

/** 0 = domingo. Ex.: `diaDaSemana("2026-12-20")` → `0`. */
export function diaDaSemana(data: string): number {
  return paraData(data).getUTCDay();
}

function diasEntre(de: string, ate: string): number {
  return Math.round((paraData(ate).getTime() - paraData(de).getTime()) / DIA);
}

/** Domingo de Páscoa (algoritmo gregoriano anônimo, Meeus). Ex.: `pascoa(2026)` → `"2026-04-05"`. */
export function pascoa(ano: number): string {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

/** 1º Domingo do Advento: o quarto antes do Natal (NUALC 40). Ex.: `inicioDoAdvento(2026)` → `"2026-11-29"`. */
export function inicioDoAdvento(ano: number): string {
  const natal = `${ano}-12-25`;
  const recuo = diaDaSemana(natal) || 7;
  return somarDias(natal, -recuo - 21);
}

/** Epifania no Brasil: domingo entre 2 e 8 de janeiro (NUALC 37). */
function epifania(ano: number): string {
  const dois = `${ano}-01-02`;
  return somarDias(dois, (7 - diaDaSemana(dois)) % 7);
}

/** Batismo do Senhor: domingo após a Epifania; se ela cai em 7 ou 8, a segunda-feira (NUALC 38). */
function batismo(ano: number): string {
  const epi = epifania(ano);
  return Number(epi.slice(8)) >= 7 ? somarDias(epi, 1) : somarDias(epi, 7);
}

/** Ano do ciclo dominical, contado pelo ano civil em que o ano litúrgico termina. */
function cicloDoAno(data: string): "A" | "B" | "C" {
  const ano = Number(data.slice(0, 4));
  const fim = data >= inicioDoAdvento(ano) ? ano + 1 : ano;
  return (["C", "A", "B"] as const)[fim % 3] ?? "A";
}

function ordinal(numero: number): string {
  return `${numero}º`;
}

type Parcial = Omit<DiaLiturgico, "data" | "ano">;

function noNatal(data: string): Parcial | undefined {
  const ano = Number(data.slice(0, 4));
  const fimDoNatal = batismo(ano);
  const dentro = data >= `${ano}-12-25` || data <= fimDoNatal;
  if (!dentro) return undefined;
  const nomes: Record<string, string> = {
    [`${ano}-12-25`]: "Natal do Senhor", [`${ano}-01-01`]: "Santa Maria, Mãe de Deus",
    [epifania(ano)]: "Epifania do Senhor", [fimDoNatal]: "Batismo do Senhor",
  };
  const familia = sagradaFamilia(data.slice(5, 7) === "12" ? ano : ano - 1);
  if (data === familia) return { tempo: "natal", cor: "branco", nome: "Sagrada Família" };
  return { tempo: "natal", cor: "branco", nome: nomes[data] ?? "Tempo do Natal" };
}

/** Domingo na oitava do Natal; sem domingo, 30 de dezembro (NUALC 35). */
function sagradaFamilia(ano: number): string {
  const natal = `${ano}-12-25`;
  const domingo = somarDias(natal, 7 - diaDaSemana(natal));
  return domingo <= `${ano}-12-31` && diaDaSemana(natal) !== 0 ? domingo : `${ano}-12-30`;
}

function noAdvento(data: string): Parcial | undefined {
  const ano = Number(data.slice(0, 4));
  const inicio = inicioDoAdvento(ano);
  if (data < inicio || data >= `${ano}-12-25`) return undefined;
  const semana = Math.floor(diasEntre(inicio, data) / 7) + 1;
  const domingo = diaDaSemana(data) === 0;
  // 3º domingo, Gaudete: rosa permitido (IGMR 346f).
  const cor = domingo && semana === 3 ? "rosa" : "roxo";
  return { tempo: "advento", cor, nome: domingo ? `${ordinal(semana)} Domingo do Advento` : `Semana ${semana} do Advento` };
}

function naPascoa(data: string): Parcial | undefined {
  const pas = pascoa(Number(data.slice(0, 4)));
  const desde = diasEntre(pas, data);
  const cinzas = -46;
  if (desde < cinzas || desde > 49) return undefined;
  const domingo = diaDaSemana(data) === 0;
  if (desde === cinzas) return { tempo: "quaresma", cor: "roxo", nome: "Quarta-feira de Cinzas" };
  if (desde < -7) {
    const semana = Math.floor((desde + 42) / 7) + 1;
    const nome = domingo ? `${ordinal(semana)} Domingo da Quaresma` : "Tempo da Quaresma";
    // 4º domingo, Laetare: rosa permitido (IGMR 346f).
    return { tempo: "quaresma", cor: domingo && semana === 4 ? "rosa" : "roxo", nome };
  }
  if (desde < 0) return semanaSanta(desde);
  return tempoPascal(desde, domingo);
}

function semanaSanta(desde: number): Parcial {
  const nomes: Record<number, string> = {
    [-7]: "Domingo de Ramos e da Paixão", [-3]: "Quinta-feira Santa (Ceia do Senhor)",
    [-2]: "Sexta-feira Santa (Paixão do Senhor)", [-1]: "Sábado Santo (Vigília Pascal à noite)",
  };
  const cor = desde === -7 || desde === -2 ? "vermelho" : desde === -3 ? "branco" : "roxo";
  return { tempo: "semana santa", cor, nome: nomes[desde] ?? "Semana Santa" };
}

function tempoPascal(desde: number, domingo: boolean): Parcial {
  if (desde === 49) return { tempo: "páscoa", cor: "vermelho", nome: "Pentecostes" };
  if (desde === 0) return { tempo: "páscoa", cor: "branco", nome: "Domingo de Páscoa" };
  if (desde === 42) return { tempo: "páscoa", cor: "branco", nome: "Ascensão do Senhor" };
  const semana = Math.floor(desde / 7) + 1;
  return { tempo: "páscoa", cor: "branco", nome: domingo ? `${ordinal(semana)} Domingo da Páscoa` : "Tempo Pascal" };
}

function noTempoComum(data: string): Parcial {
  const ano = Number(data.slice(0, 4));
  const pas = pascoa(ano);
  const domingo = diaDaSemana(data) === 0;
  const especiais: Record<string, string> = {
    [somarDias(pas, 56)]: "Santíssima Trindade", [somarDias(pas, 60)]: "Corpo e Sangue de Cristo",
    [somarDias(inicioDoAdvento(ano), -7)]: "Nosso Senhor Jesus Cristo, Rei do Universo",
  };
  const especial = especiais[data];
  if (especial) return { tempo: "comum", cor: "branco", nome: especial };
  const numero = data < pas ? semanaAntesDaQuaresma(data) : 34 - Math.floor(diasEntre(data, inicioDoAdvento(ano)) / 7 - 0.001);
  return { tempo: "comum", cor: "verde", nome: domingo ? `${ordinal(numero)} Domingo do Tempo Comum` : `${ordinal(numero)} Semana do Tempo Comum` };
}

/**
 * Antes da Quaresma a 1ª semana é a do Batismo; o domingo seguinte é o 2º
 * (NUALC 44). Conta a partir do domingo daquela semana, mesmo quando o
 * Batismo cai na segunda-feira.
 */
function semanaAntesDaQuaresma(data: string): number {
  const inicio = batismo(Number(data.slice(0, 4)));
  const domingoDoBatismo = somarDias(inicio, -diaDaSemana(inicio));
  return Math.floor(diasEntre(domingoDoBatismo, data) / 7) + 1;
}

/**
 * O que a Igreja celebra na data. Sábado à tarde já é a missa do domingo
 * (cân. 1248 §1), então sábado devolve o domingo seguinte.
 * Ex.: `diaLiturgico("2026-12-19")` → 4º Domingo do Advento, ano B, roxo.
 */
export function diaLiturgico(dataCivil: string): DiaLiturgico {
  const data = diaDaSemana(dataCivil) === 6 && !ehSabadoSanto(dataCivil) ? somarDias(dataCivil, 1) : dataCivil;
  const parcial = noAdvento(data) ?? noNatal(data) ?? naPascoa(data) ?? noTempoComum(data);
  return { ...parcial, data, ano: cicloDoAno(data) };
}

function ehSabadoSanto(data: string): boolean {
  return somarDias(data, 1) === pascoa(Number(data.slice(0, 4)));
}

/** Título pronto para o roteiro. Ex.: `"4º Domingo do Advento, Ano B"`. */
export function tituloDoDia(dia: DiaLiturgico): string {
  return dia.tempo === "comum" || dia.tempo === "advento" || dia.tempo === "quaresma" || dia.tempo === "páscoa"
    ? `${dia.nome}, Ano ${dia.ano}` : dia.nome;
}
