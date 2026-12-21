/**
 * Falas do padre, do povo e dos ministros, como estão no Missal Romano em
 * uso no Brasil (3ª edição, Edições CNBB, obrigatória desde o Advento de
 * 2023). Cada texto foi conferido num folheto diocesano de 2025-2026 que
 * reproduz o Ordinário, ou na IGMR. Textos longos (Glória, Creio,
 * Confesso…) ficam só no início, com "…": o resto está no folheto.
 * As falas entram na ordem da missa em sequencia-da-missa.ts.
 */

export type Quem = "padre" | "povo" | "leitor" | "ministro" | "rubrica";

export interface Fala {
  quem: Quem;
  texto: string;
}

/** Siglas das fontes das falas e onde ler cada uma. */
export const FONTES_DAS_FALAS: Readonly<Record<string, readonly [string, string]>> = {
  "Goiânia 24/05/2026": ["Folheto Comunhão e Participação, Pentecostes", "https://arquidiocesedegoiania.org.br/wp-content/uploads/2026/03/29_Sol._Pentecostes_Ano_A_n._2457_24-mai-26.pdf"],
  "Goiânia 27/09/2026": ["Folheto Comunhão e Participação, 26º Dom. Comum", "https://arquidiocesedegoiania.org.br/wp-content/uploads/2026/08/48_26o_D.T.C._Ano_A_n._2476_27-set-26.pdf"],
  "Goiânia 26/10/2025": ["Folheto Comunhão e Participação, 30º Dom. Comum", "https://arquidiocesedegoiania.org.br/wp-content/uploads/2025/07/53_30o_D.T.C._Ano_C_n._2424_26-out-25-1.pdf"],
  "Brasília 21/12/2025": ["Folheto O Povo de Deus, 4º Dom. do Advento", "https://arqbrasilia.com.br/wp-content/uploads/2025/12/04.-QUARTO-DOM-ADVENTO-1.pdf"],
  "Itabira 27/07/2025": ["Folheto da Diocese de Itabira, 17º Dom. Comum", "https://dioceseitabira.org.br/wp-content/uploads/2025/06/1670-17dtc-27-7-2025.pdf"],
  "Erechim 07/09/2025": ["Folheto Comunidade em Oração, 23º Dom. Comum", "https://diocesedeerexim.org.br/wp-content/uploads/2025/08/23-DTC-C.pdf"],
  "Erechim 26/10/2025": ["Folheto Comunidade em Oração, 30º Dom. Comum", "https://diocesedeerexim.org.br/wp-content/uploads/2025/10/Missa-30-DTC.pdf"],
  "Goiânia 05/10/2025": ["Folheto Comunhão e Participação, 27º Dom. Comum", "https://arquidiocesedegoiania.org.br/wp-content/uploads/2025/07/50_27o_D.T.C._Ano_C_n._2421_05-out-25.pdf"],
  "Penha 28/06/2025": ["Folheto da Catedral e N. Sra. da Penha, S. Pedro e S. Paulo", "https://docs.google.com/document/d/1rvSy1aIlhc3udr1Mp4uhzLFni2RbWCdn/export?format=pdf"],
  "Penha 05/10/2025": ["Folheto da Catedral e N. Sra. da Penha, 27º Dom. Comum", "https://docs.google.com/document/d/11Fqme8-R2fXYEXXJWz1icxFV5wzy9bZA/export?format=pdf"],
};

const dita = (quem: Quem) => (texto: string): Fala => ({ quem, texto });

/** Atalhos para escrever falas: P. padre, T. todos, L. leitor, M. ministro, R. rubrica. */
export const P = dita("padre");
export const T = dita("povo");
export const L = dita("leitor");
export const M = dita("ministro");
export const R = dita("rubrica");
