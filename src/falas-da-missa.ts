/**
 * Falas do padre, do povo e dos ministros em cada etapa da missa, como estão
 * no Missal Romano em uso no Brasil (3ª edição, Edições CNBB, obrigatória
 * desde o Advento de 2023). Cada texto foi conferido num folheto diocesano
 * de 2025-2026 que reproduz o Ordinário, ou na IGMR. Textos longos (Glória,
 * Creio, Confesso…) ficam só no início, com "…": o resto está no folheto.
 */

export type Quem = "padre" | "povo" | "leitor" | "ministro" | "rubrica";

export interface Fala {
  quem: Quem;
  texto: string;
}

export interface Alternativa {
  nome: string;
  falas: readonly Fala[];
  fonte: string;
}

/** Fórmulas que se excluem: o padre usa uma delas. Desenhadas lado a lado. */
export interface Alternativas {
  rotulo: string;
  opcoes: readonly Alternativa[];
}

export type BlocoDeFalas = Fala | Alternativas;

export interface FalasDaEtapa {
  blocos: readonly BlocoDeFalas[];
  fonte: string;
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

const padre = (texto: string): Fala => ({ quem: "padre", texto });
const povo = (texto: string): Fala => ({ quem: "povo", texto });
const leitor = (texto: string): Fala => ({ quem: "leitor", texto });
const ministro = (texto: string): Fala => ({ quem: "ministro", texto });
const rubrica = (texto: string): Fala => ({ quem: "rubrica", texto });
const opcao = (nome: string, fonte: string, ...falas: Fala[]): Alternativa => ({ nome, fonte, falas });
const escolha = (rotulo: string, ...opcoes: Alternativa[]): Alternativas => ({ rotulo, opcoes });
const falas = (fonte: string, ...blocos: BlocoDeFalas[]): FalasDaEtapa => ({ fonte, blocos });

export const ehAlternativas = (bloco: BlocoDeFalas): bloco is Alternativas => "opcoes" in bloco;

const ABSOLVICAO = [padre("Deus todo-poderoso tenha compaixão de nós, perdoe os nossos pecados…"), povo("Amém.")];
const BENDITO = povo("Bendito seja Deus, que nos reuniu no amor de Cristo.");

export const F_SAUDACAO = falas("IGMR 124; folhetos",
  padre("Em nome do Pai e do Filho e do Espírito Santo."), povo("Amém."),
  escolha("O padre saúda com uma das fórmulas",
    opcao("Fórmula 1", "Erechim 07/09/2025", padre("A graça de nosso Senhor Jesus Cristo, o amor do Pai…"), BENDITO),
    opcao("Fórmula 2", "Goiânia 24/05/2026", padre("A graça e a paz de Deus, nosso Pai, e de Jesus Cristo…"), BENDITO),
    opcao("Fórmula do tempo", "Brasília 21/12/2025", padre("O Senhor, que encaminha os nossos corações…"), BENDITO)));

export const F_CONFESSO = falas("Goiânia 05/10/2025; Goiânia 27/09/2026",
  rubrica("Convite e breve silêncio."), povo("Confesso a Deus todo-poderoso e a vós, irmãos e irmãs, que pequei…"), ...ABSOLVICAO);

export const F_COMPAIXAO = falas("Brasília 21/12/2025",
  padre("Tende compaixão de nós, Senhor."), povo("Porque somos pecadores."),
  padre("Manifestai, Senhor, a vossa misericórdia."), povo("E dai-nos a vossa salvação."), ...ABSOLVICAO);

export const F_INVOCACOES = falas("Goiânia 24/05/2026",
  rubrica("Três invocações a Cristo, cada uma terminando em \"tende piedade de nós\"; o povo responde a cada uma:"),
  povo("Kyrie, eleison, / Christe, eleison, / Kyrie, eleison!"), rubrica("Ou em português."), ...ABSOLVICAO);

export const F_ASPERSAO = falas("Missal, apêndice; IGMR 51",
  rubrica("Bênção da água e aspersão do povo, com canto. Depois vem o Glória."));

export const F_KYRIE = falas("Brasília 21/12/2025",
  padre("Senhor, tende piedade de nós."), povo("Senhor, tende piedade de nós."),
  padre("Cristo, tende piedade de nós."), povo("Cristo, tende piedade de nós."),
  padre("Senhor, tende piedade de nós."), povo("Senhor, tende piedade de nós."));

export const F_COROA = falas("Brasília 21/12/2025",
  rubrica("Comentário; acendem-se as velas."), padre("Senhor, acendemos as velas desta coroa…"), povo("Amém."));

export const F_GLORIA = falas("Goiânia 24/05/2026", povo("Glória a Deus nas alturas, e paz na terra aos homens por ele amados…"));

export const F_COLETA = falas("IGMR 127; Brasília 21/12/2025",
  padre("Oremos."), rubrica("Silêncio; o padre reza a oração do dia."), povo("Amém."));

export const F_LEITURA = falas("Brasília 21/12/2025", rubrica("Leitura."), leitor("Palavra do Senhor."), povo("Graças a Deus."));

export const F_SALMO = falas("IGMR 61", rubrica("O salmista canta os versos; o povo responde com o refrão."));

export const F_ALELUIA = falas("Brasília 21/12/2025", povo("Aleluia, aleluia, aleluia!"), rubrica("O cantor canta o versículo; todos repetem o Aleluia."));

export const F_ACLAMACAO_QUARESMA = falas("IGMR 62b", rubrica("Aclamação e versículo do Lecionário, no lugar do Aleluia."));

export const F_EVANGELHO = falas("IGMR 134; Brasília 21/12/2025",
  padre("O Senhor esteja convosco."), povo("Ele está no meio de nós."),
  padre("Proclamação do Evangelho de Jesus Cristo segundo…"), povo("Glória a vós, Senhor."),
  rubrica("Evangelho."), padre("Palavra da Salvação."), povo("Glória a vós, Senhor."), rubrica("Homilia e silêncio."));

export const F_CREIO = falas("folhetos",
  escolha("Um dos dois símbolos",
    opcao("Niceno-constantinopolitano", "Erechim 26/10/2025", povo("Creio em um só Deus, Pai todo-poderoso, criador do céu e da terra…")),
    opcao("Dos Apóstolos", "Brasília 21/12/2025", povo("Creio em Deus Pai todo-poderoso, Criador do céu e da terra…"))));

export const F_PRECES = falas("IGMR 71; Brasília 21/12/2025",
  padre("(convite e resposta do dia)"), leitor("(intenções)"), povo("Cristo, ouvi-nos, Cristo, atendei-nos!"),
  rubrica("A resposta muda conforme o folheto."), padre("(oração final)"), povo("Amém."));

export const F_OFERENDAS = falas("Brasília 21/12/2025",
  padre("Orai, irmãos e irmãs, para que esta nossa família…"),
  povo("Receba o Senhor por tuas mãos este sacrifício, para glória do seu nome…"),
  padre("(oração sobre as oferendas)"), povo("Amém."));

export const F_PREFACIO = falas("Goiânia 26/10/2025",
  padre("O Senhor esteja convosco."), povo("Ele está no meio de nós."),
  padre("Corações ao alto."), povo("O nosso coração está em Deus."),
  padre("Demos graças ao Senhor, nosso Deus."), povo("É nosso dever e nossa salvação."),
  rubrica("Prefácio."), povo("Santo, Santo, Santo…"));

export const F_ORACAO_EUCARISTICA = falas("Brasília 21/12/2025",
  rubrica("O padre escolhe a oração eucarística (I, II, III, IV…). Na III, o povo aclama:"),
  povo("Enviai o vosso Espírito Santo!"), povo("Aceitai, ó Senhor, a nossa oferta!"),
  povo("O Espírito nos una num só corpo!"), povo("Fazei de nós uma perfeita oferenda!"),
  povo("Lembrai-vos, ó Pai, da vossa Igreja!"));

export const F_MISTERIO = falas("Brasília 21/12/2025",
  escolha("Depois da consagração, uma das três",
    opcao("1", "Erechim 26/10/2025", padre("Mistério da fé!"),
      povo("Anunciamos, Senhor, a vossa morte e proclamamos a vossa ressurreição. Vinde, Senhor Jesus!")),
    opcao("2", "Goiânia 27/09/2026", padre("Mistério da fé e do amor!"),
      povo("Todas as vezes que comemos deste pão e bebemos deste cálice…")),
    opcao("3", "Brasília 21/12/2025", padre("Mistério da fé para a salvação do mundo!"),
      povo("Salvador do mundo, salvai-nos, vós que nos libertastes pela cruz e ressurreição!"))),
  padre("Por Cristo, com Cristo, e em Cristo, a vós, Deus Pai todo-poderoso…"), povo("Amém."));

export const F_PAI_NOSSO = falas("Penha 28/06/2025",
  padre("(convite)"), povo("Pai nosso…"), padre("Livrai-nos de todos os males, ó Pai, e dai-nos hoje a vossa paz…"),
  povo("Vosso é o Reino, o poder e a glória para sempre!"));

export const F_PAZ = falas("IGMR 154; Penha 28/06/2025; Penha 05/10/2025",
  padre("Senhor Jesus Cristo, dissestes aos vossos apóstolos…"), povo("Amém."),
  padre("A paz do Senhor esteja sempre convosco."), povo("O amor de Cristo nos uniu."),
  padre("Irmãos e irmãs saudai-vos em Cristo Jesus."));

export const F_CORDEIRO = falas("IGMR 83",
  rubrica("O coro ou cantor canta a súplica \"Cordeiro de Deus\" e o povo responde. Repete-se durante a fração; a última termina em \"dai-nos a paz\"."));

export const F_COMUNHAO = falas("IGMR 161; Penha 28/06/2025",
  padre("Eis o Cordeiro de Deus, que tira o pecado do mundo."),
  povo("Senhor, eu não sou digno(a) de que entreis em minha morada…"),
  ministro("O Corpo de Cristo."), povo("Amém."));

export const F_POS_COMUNHAO = falas("IGMR 165; Brasília 21/12/2025", padre("Oremos."), rubrica("Silêncio e oração."), povo("Amém."));

export const F_BENCAO = falas("folhetos; IGMR 90b",
  padre("O Senhor esteja convosco."), povo("Ele está no meio de nós."),
  escolha("Uma das bênçãos",
    opcao("Simples", "IGMR 167", padre("Abençoe-vos Deus todo-poderoso,"), rubrica("traçando o sinal da cruz:"), padre("Pai, e Filho, e Espírito Santo."), povo("Amém.")),
    opcao("Solene", "Erechim 26/10/2025", rubrica("Três invocações, cada uma com Amém."),
      padre("E a bênção de Deus todo-poderoso, Pai e Filho e Espírito Santo, desça sobre vós…"), povo("Amém."))));

export const F_DESPEDIDA = falas("folhetos",
  escolha("Uma das despedidas",
    opcao("1", "IGMR 168; Itabira 27/07/2025", padre("Ide em paz, e o Senhor vos acompanhe."), povo("Graças a Deus.")),
    opcao("2", "Erechim 07/09/2025", padre("Em nome do Senhor, ide em paz e o Senhor vos acompanhe."), povo("Graças a Deus.")),
    opcao("3", "Erechim 26/10/2025", padre("A alegria do Senhor seja a vossa força; ide em paz e o Senhor vos acompanhe."), povo("Graças a Deus."))));
