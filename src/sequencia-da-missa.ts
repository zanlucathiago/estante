import { L, M, P, R, T, type Fala } from "./falas-da-missa";

/**
 * A missa em ordem, passo a passo: em cada etapa, os atos e as falas de
 * padre, povo, músicos e demais ministérios, na sequência em que acontecem.
 * Fontes dos atos:
 * - IGMR (tradução brasileira): n. 43 (posturas), 45, 105, 115-198 (o rito
 *   passo a passo, com e sem diácono, acólito e leitor), 274-275 (gestos).
 * - Dir. Toledo: Diretório Diocesano para a Liturgia, Diocese de Toledo-PR,
 *   2ª ed., 2009, que aplica a IGMR, a CNBB Estudos 79 e o Doc. 43 no Brasil.
 * - LB: Livro de Bênçãos (EUA), n. 1509-1520, para a coroa do Advento.
 * As falas vêm de falas-da-missa.ts; `fonte` de cada etapa diz em qual
 * folheto elas foram conferidas.
 */

export type Ator =
  | "padre" | "povo" | "musicos" | "diacono" | "leitor" | "acolito" | "ministro" | "comentarista" | "acolhida" | "sacristao";

export type Postura = "de pé" | "sentados" | "de joelhos na consagração" | "de pé, depois sentados" | "em procissão";

export const ATORES: Readonly<Record<Ator, string>> = {
  padre: "Padre", povo: "Povo", musicos: "Músicos", diacono: "Diácono", leitor: "Leitor ou salmista",
  acolito: "Acólitos e coroinhas", ministro: "Ministros da comunhão", comentarista: "Comentarista",
  acolhida: "Acolhida", sacristao: "Sacristão",
};

/** Um ato de alguém, com a fonte que o prevê. */
export interface Ato {
  ator: Ator;
  faz: string;
  ref: string;
}

/** Marca o ponto em que entra o resumo da música da etapa (Etapa.musica). */
export interface MusicaDaEtapa {
  musica: true;
}

export interface Alternativa {
  nome: string;
  fonte: string;
  passos: readonly Passo[];
}

/** Fórmulas que se excluem: usa-se uma delas. Desenhadas lado a lado. */
export interface Alternativas {
  rotulo: string;
  opcoes: readonly Alternativa[];
}

export type Passo = Ato | Fala | Alternativas | MusicaDaEtapa;

export interface Sequencia {
  /** Postura do povo, segundo IGMR 43; ausente quando a fonte não diz. */
  postura?: Postura;
  /** Folhetos ou números onde as falas foram conferidas; vazio se não há falas. */
  fonte: string;
  passos: readonly Passo[];
}

export const ehAto = (p: Passo): p is Ato => "ator" in p;
export const ehFala = (p: Passo): p is Fala => "quem" in p;
export const ehAlternativas = (p: Passo): p is Alternativas => "opcoes" in p;

const quem = (ator: Ator) => (faz: string, ref: string): Ato => ({ ator, faz, ref });
const padre = quem("padre");
const diacono = quem("diacono");
const povo = quem("povo");
const musicos = quem("musicos");
const leitor = quem("leitor");
const acolito = quem("acolito");
const ministro = quem("ministro");
const comentarista = quem("comentarista");
const acolhida = quem("acolhida");
const sacristao = quem("sacristao");
const MUSICA: MusicaDaEtapa = { musica: true };
const opcao = (nome: string, fonte: string, ...passos: Passo[]): Alternativa => ({ nome, fonte, passos });
const escolha = (rotulo: string, ...opcoes: Alternativa[]): Alternativas => ({ rotulo, opcoes });
const seq = (postura: Postura | undefined, fonte: string, ...passos: Passo[]): Sequencia => ({ postura, fonte, passos });

const BENDITO = T("Bendito seja Deus, que nos reuniu no amor de Cristo.");

function atoPenitencial(fonte: string, ...meio: Passo[]): Sequencia {
  return seq("de pé", fonte,
    padre("Convida ao arrependimento.", "IGMR 51"),
    povo("Recolhe-se em breve silêncio.", "IGMR 45, 51"),
    musicos("Nada toca neste silêncio.", "IGMR 45; Dir. Toledo 272"),
    MUSICA, ...meio,
    P("Deus todo-poderoso tenha compaixão de nós, perdoe os nossos pecados…"), T("Amém."),
    padre("A absolvição não tem a eficácia do sacramento da penitência.", "IGMR 51; Dir. Toledo 156"));
}

function caminhoDoEvangelho(): Passo[] {
  return [
    padre("Se houver incenso, põe no turíbulo; inclinado diante do altar, reza em silêncio e leva o Evangeliário ao ambão.", "IGMR 132-133"),
    diacono("Se houver diácono, ele pede a bênção ao padre e leva o Evangeliário.", "IGMR 175"),
    acolito("Acompanham o Evangeliário com velas e incenso.", "IGMR 133"),
  ];
}

/** Chave: o nome da etapa em roteiro-missa.ts. */
export const SEQUENCIAS: Readonly<Record<string, Sequencia>> = {
  "Preparação": seq(undefined, "",
    sacristao("Prepara o altar (toalha, velas, cruz), o Missal junto à cadeira, o Lecionário no ambão e, na credência, cálice, pão, vinho e água.", "IGMR 105a, 117-118"),
    padre("Veste-se na sacristia: alva, estola e casula.", "IGMR 119"),
    MUSICA,
    musicos("Deixam a letra ao alcance de todos e evitam afinar instrumentos em cima da hora.", "Dir. Toledo 260d, 311f"),
    acolhida("Recebe os fiéis à porta e ajuda a encontrar lugar.", "IGMR 105d; Dir. Toledo 90"),
    povo("Chega e guarda silêncio na igreja, para se dispor à celebração.", "IGMR 45")),

  "Coroa do Advento": seq(undefined, "Brasília 21/12/2025",
    comentarista("Anuncia a vela que se acende naquele domingo.", "Folheto de Brasília, 21/12/2025"),
    povo("Acompanha o acender das velas, uma a mais a cada domingo.", "LB 1513"),
    MUSICA,
    P("Senhor, acendemos as velas desta coroa…"), T("Amém."),
    padre("No 1º domingo, a bênção da coroa fecha a oração dos fiéis.", "LB 1517-1520")),

  "Canto de entrada": seq("de pé", "",
    povo("Põe-se de pé e canta com o coro.", "IGMR 43, 47-48"),
    MUSICA,
    acolito("Abrem a procissão: incenso, se houver, e a cruz entre velas; depois os demais ministros.", "IGMR 120, 188"),
    leitor("Pode levar o Evangeliário um pouco elevado e o depõe sobre o altar.", "IGMR 120d, 194-195"),
    diacono("Se houver, leva o Evangeliário à frente do padre e beija o altar com ele.", "IGMR 172-173"),
    padre("Chega ao altar, faz inclinação profunda, beija-o e, se for oportuno, incensa a cruz e o altar; vai à cadeira.", "IGMR 122-124"),
    musicos("O canto termina quando o padre chega à cadeira.", "Dir. Toledo 269")),

  "Saudação": seq("de pé", "IGMR 124",
    padre("Com todos, faz o sinal da cruz.", "IGMR 124"),
    P("Em nome do Pai e do Filho e do Espírito Santo."), T("Amém."),
    padre("Abre os braços e saúda o povo com uma das fórmulas.", "IGMR 124"),
    escolha("O padre saúda com uma das fórmulas",
      opcao("Fórmula 1", "Erechim 07/09/2025", P("A graça de nosso Senhor Jesus Cristo, o amor do Pai…"), BENDITO),
      opcao("Fórmula 2", "Goiânia 24/05/2026", P("A graça e a paz de Deus, nosso Pai, e de Jesus Cristo…"), BENDITO),
      opcao("Fórmula do tempo", "Brasília 21/12/2025", P("O Senhor, que encaminha os nossos corações…"), BENDITO)),
    comentarista("Pode introduzir a missa do dia em poucas palavras; as intenções podem ser lidas aqui.", "IGMR 105b, 124; Dir. Toledo 160a"),
    MUSICA),

  "Confesso a Deus": atoPenitencial("Goiânia 05/10/2025; Goiânia 27/09/2026",
    T("Confesso a Deus todo-poderoso e a vós, irmãos e irmãs, que pequei…")),
  "Tende compaixão": atoPenitencial("Brasília 21/12/2025",
    P("Tende compaixão de nós, Senhor."), T("Porque somos pecadores."),
    P("Manifestai, Senhor, a vossa misericórdia."), T("E dai-nos a vossa salvação.")),
  "Invocações com Kyrie": atoPenitencial("Goiânia 24/05/2026",
    R("Três invocações a Cristo, cada uma terminando em \"tende piedade de nós\"; o povo responde a cada uma:"),
    T("Kyrie, eleison, / Christe, eleison, / Kyrie, eleison!"), R("Ou em português.")),

  "Senhor, tende piedade": seq("de pé", "Brasília 21/12/2025",
    MUSICA,
    povo("Canta ou reza cada invocação com o coro ou cantor.", "IGMR 52"),
    P("Senhor, tende piedade de nós."), T("Senhor, tende piedade de nós."),
    P("Cristo, tende piedade de nós."), T("Cristo, tende piedade de nós."),
    P("Senhor, tende piedade de nós."), T("Senhor, tende piedade de nós.")),

  "Bênção e aspersão": seq("de pé", "",
    acolito("Traz a água preparada na credência.", "IGMR 118c"),
    padre("Abençoa a água e asperge o povo, em lembrança do batismo; não há ato penitencial.", "IGMR 51; Dir. Toledo 155"),
    MUSICA,
    povo("De pé, canta enquanto é aspergido.", "IGMR 43")),

  "Glória": seq("de pé", "Goiânia 24/05/2026",
    padre("Pode entoar o hino.", "IGMR 53"),
    MUSICA,
    povo("Canta com o coro, todos juntos ou alternando; se não for cantado, recita.", "IGMR 53; Dir. Toledo 158"),
    T("Glória a Deus nas alturas, e paz na terra aos homens por ele amados…")),

  "Oração do dia": seq("de pé", "IGMR 127",
    padre("De mãos unidas, convida:", "IGMR 127"),
    P("Oremos."),
    povo("Todos rezam um momento em silêncio.", "IGMR 127"),
    MUSICA,
    comentarista("Não lê intenções aqui: o silêncio é para a oração pessoal.", "Dir. Toledo 160a"),
    padre("De braços abertos, diz a oração do dia.", "IGMR 127"),
    T("Amém.")),

  "Primeira leitura": seq("sentados", "Brasília 21/12/2025",
    povo("Todos se sentam.", "IGMR 43, 128"),
    padre("Pode introduzir a liturgia da Palavra em poucas palavras.", "IGMR 128"),
    comentarista("Pode fazer uma breve admoestação antes das leituras, sem antecipar o texto.", "Dir. Toledo 226"),
    leitor("Vai ao ambão e proclama a leitura do Lecionário.", "IGMR 128; Dir. Toledo 230"),
    MUSICA,
    L("Palavra do Senhor."), T("Graças a Deus."),
    povo("Breve silêncio para meditar.", "IGMR 45, 128")),

  "Salmo responsorial": seq("sentados", "",
    leitor("O salmista canta os versos no ambão; sem salmista, o leitor os diz.", "IGMR 61, 129"),
    povo("Sentado, responde com o refrão.", "IGMR 43, 129"),
    MUSICA,
    musicos("Os instrumentos só apoiam, sem cobrir a voz do salmista.", "Dir. Toledo 281")),

  "Segunda leitura": seq("sentados", "Brasília 21/12/2025",
    leitor("Proclama a segunda leitura do ambão.", "IGMR 130"),
    MUSICA,
    L("Palavra do Senhor."), T("Graças a Deus."),
    povo("Breve silêncio para meditar.", "IGMR 130")),

  "Sequência": seq("sentados", "",
    MUSICA,
    povo("Ainda sentado, acompanha o hino.", "IGMR 43")),

  "Aleluia": seq("de pé", "Brasília 21/12/2025",
    povo("Todos se põem de pé.", "IGMR 43, 131"),
    MUSICA,
    T("Aleluia, aleluia, aleluia!"),
    R("O cantor canta o versículo; todos repetem o Aleluia."),
    ...caminhoDoEvangelho(),
    musicos("A aclamação dura a procissão do Evangeliário; é costume repeti-la depois do Evangelho.", "Dir. Toledo 284")),

  "Aclamação da Quaresma": seq("de pé", "",
    povo("Todos se põem de pé.", "IGMR 43, 131"),
    MUSICA,
    R("Aclamação e versículo do Lecionário, no lugar do Aleluia."),
    ...caminhoDoEvangelho()),

  "Evangelho e homilia": seq("de pé, depois sentados", "IGMR 134; Brasília 21/12/2025",
    diacono("Se houver diácono, é ele quem proclama.", "IGMR 175"),
    padre("No ambão, de mãos unidas:", "IGMR 134"),
    P("O Senhor esteja convosco."), T("Ele está no meio de nós."),
    P("Proclamação do Evangelho de Jesus Cristo segundo…"),
    povo("Com o polegar, todos traçam a cruz na fronte, na boca e no peito, voltados para o ambão.", "IGMR 133-134"),
    T("Glória a vós, Senhor."),
    padre("Incensa o livro, se houver incenso, e proclama o Evangelho.", "IGMR 134"),
    MUSICA,
    P("Palavra da Salvação."), T("Glória a vós, Senhor."),
    padre("Beija o livro.", "IGMR 134"),
    povo("Todos se sentam.", "IGMR 43"),
    padre("Faz a homilia, da cadeira ou do ambão; o diácono pode fazê-la se o padre pedir. Depois, silêncio.", "IGMR 136, 171c")),

  "Creio": seq("de pé", "Goiânia 24/05/2026",
    povo("Todos se levantam.", "IGMR 43, 137"),
    P("Cheios de confiança, professemos a nossa fé."),
    MUSICA,
    escolha("Um dos dois símbolos",
      opcao("Niceno-constantinopolitano", "Erechim 26/10/2025", T("Creio em um só Deus, Pai todo-poderoso, criador do céu e da terra…")),
      opcao("Dos Apóstolos", "Brasília 21/12/2025", T("Creio em Deus Pai todo-poderoso, Criador do céu e da terra…"))),
    povo("Inclina-se em \"e se encarnou\" (no dos Apóstolos, em \"concebido pelo poder do Espírito Santo\"); no Natal e na Anunciação, ajoelha-se.", "IGMR 137; Dir. Toledo 168")),

  "Oração dos fiéis": seq("de pé", "Brasília 21/12/2025",
    padre("Da cadeira, de mãos unidas, convida à oração.", "IGMR 138"),
    leitor("Propõe as intenções do ambão, voltado para o povo; pode ser o cantor ou o diácono.", "IGMR 138, 177, 197"),
    T("Cristo, ouvi-nos, Cristo, atendei-nos!"),
    R("A resposta muda conforme o folheto."),
    MUSICA,
    musicos("É bom cantar com o povo o refrão depois de cada prece.", "Dir. Toledo 171"),
    padre("De braços abertos, conclui com uma oração.", "IGMR 138"),
    T("Amém.")),

  "Preparação dos dons": seq("sentados", "",
    povo("Todos se sentam.", "IGMR 43, 139"),
    MUSICA,
    acolito("Põe no altar corporal, purificatório, cálice e Missal.", "IGMR 139, 190"),
    povo("Alguns fiéis levam pão e vinho em procissão; recolhem-se as ofertas para os pobres e a igreja.", "IGMR 73, 105c, 140"),
    padre("Recebe os dons e apresenta o pão e o vinho, rezando em silêncio.", "IGMR 140-142"),
    povo("Se não houver canto nem órgão, o padre pode rezar em voz alta e o povo responde \"Bendito seja Deus para sempre\".", "IGMR 142"),
    padre("Inclina-se, incensa se houver incenso, e lava as mãos.", "IGMR 143-145"),
    musicos("O canto vai até o padre lavar as mãos, sem se alongar.", "IGMR 74; Dir. Toledo 287")),

  "Oração sobre as oferendas": seq("de pé", "Brasília 21/12/2025",
    padre("No centro do altar, voltado para o povo:", "IGMR 146"),
    P("Orai, irmãos e irmãs, para que esta nossa família…"),
    povo("Põe-se de pé.", "IGMR 43, 146"),
    T("Receba o Senhor por tuas mãos este sacrifício, para glória do seu nome…"),
    padre("De braços abertos, diz a oração sobre as oferendas.", "IGMR 146"),
    MUSICA,
    T("Amém.")),

  "Prefácio e Santo": seq("de pé", "Goiânia 26/10/2025",
    padre("Estende as mãos:", "IGMR 148"),
    P("O Senhor esteja convosco."), T("Ele está no meio de nós."),
    padre("Eleva as mãos:", "IGMR 148"),
    P("Corações ao alto."), T("O nosso coração está em Deus."),
    P("Demos graças ao Senhor, nosso Deus."), T("É nosso dever e nossa salvação."),
    padre("Reza o Prefácio de mãos estendidas; no fim, une as mãos.", "IGMR 148"),
    MUSICA,
    T("Santo, Santo, Santo…")),

  "Oração eucarística": seq("de joelhos na consagração", "Brasília 21/12/2025",
    padre("Só ele reza a oração eucarística, escolhida entre as do Missal.", "IGMR 147"),
    MUSICA,
    diacono("Fica um pouco atrás do padre; ajoelha-se da epiclese até a apresentação do cálice.", "IGMR 179"),
    R("Na Oração eucarística III, antes da consagração, o povo aclama:"),
    T("Enviai o vosso Espírito Santo!"),
    acolito("Pode tocar a campainha antes da consagração e em cada elevação; incensa, se houver incenso.", "IGMR 150"),
    povo("Ajoelha-se na consagração; quem não pode, inclina-se quando o padre faz genuflexão.", "IGMR 43"),
    padre("Na consagração, mostra a hóstia e o cálice ao povo e faz genuflexão depois de cada um.", "IGMR 274")),

  "Mistério da fé e Amém": seq("de pé", "Brasília 21/12/2025",
    povo("Todos de pé.", "Dir. Toledo 291"),
    MUSICA,
    escolha("Depois da consagração, uma das três",
      opcao("1", "Erechim 26/10/2025", P("Mistério da fé!"),
        T("Anunciamos, Senhor, a vossa morte e proclamamos a vossa ressurreição. Vinde, Senhor Jesus!")),
      opcao("2", "Goiânia 27/09/2026", P("Mistério da fé e do amor!"),
        T("Todas as vezes que comemos deste pão e bebemos deste cálice…")),
      opcao("3", "Brasília 21/12/2025", P("Mistério da fé para a salvação do mundo!"),
        T("Salvador do mundo, salvai-nos, vós que nos libertastes pela cruz e ressurreição!"))),
    R("Na Oração eucarística III, o povo aclama em seguida:"),
    T("Aceitai, ó Senhor, a nossa oferta!"), T("O Espírito nos una num só corpo!"),
    T("Fazei de nós uma perfeita oferenda!"), T("Lembrai-vos, ó Pai, da vossa Igreja!"),
    padre("Eleva a patena com a hóstia; o diácono, se houver, eleva o cálice.", "IGMR 151, 180"),
    P("Por Cristo, com Cristo, e em Cristo, a vós, Deus Pai todo-poderoso…"), T("Amém."),
    musicos("Combinem a melodia com o padre, ensaiem as aclamações com o povo e valorizem o Amém cantado.", "Dir. Toledo 291-292, 296")),

  "Pai-nosso": seq("de pé", "Penha 28/06/2025",
    padre("De mãos unidas, convida à oração do Senhor; reza-a com o povo de braços abertos.", "IGMR 152"),
    MUSICA,
    T("Pai nosso…"),
    padre("Diz sozinho, de braços abertos:", "IGMR 153"),
    P("Livrai-nos de todos os males, ó Pai, e dai-nos hoje a vossa paz…"),
    T("Vosso é o Reino, o poder e a glória para sempre!"),
    povo("Não se diz Amém depois do Pai-nosso na missa.", "Dir. Toledo 186")),

  "Rito da paz": seq("de pé", "IGMR 154; Penha 28/06/2025; Penha 05/10/2025",
    P("Senhor Jesus Cristo, dissestes aos vossos apóstolos…"), T("Amém."),
    padre("Voltado para o povo, estende e une as mãos:", "IGMR 154"),
    P("A paz do Senhor esteja sempre convosco."), T("O amor de Cristo nos uniu."),
    diacono("Se houver diácono, é ele quem faz o convite.", "IGMR 181"),
    P("Irmãos e irmãs saudai-vos em Cristo Jesus."),
    povo("Dá a paz, com sobriedade, só a quem está perto.", "IGMR 82, 154; Dir. Toledo 189"),
    padre("Pode dar a paz aos ministros, sem sair do presbitério.", "IGMR 154"),
    MUSICA,
    musicos("O canto da paz é facultativo e não pode tirar o lugar do Cordeiro de Deus.", "Dir. Toledo 299")),

  "Cordeiro de Deus": seq("de pé", "IGMR 83",
    padre("Parte a hóstia sobre a patena e põe uma partícula no cálice.", "IGMR 155"),
    MUSICA,
    R("O coro ou cantor canta a súplica \"Cordeiro de Deus\" e o povo responde. Repete-se durante a fração; a última termina em \"dai-nos a paz\"."),
    musicos("Quem entoa é o cantor ou o comentarista, não o padre.", "Dir. Toledo 301"),
    padre("Reza em silêncio, de mãos unidas, a oração antes da comunhão.", "IGMR 156")),

  "Comunhão": seq("em procissão", "IGMR 161; Penha 28/06/2025",
    padre("Faz genuflexão e mostra a hóstia ao povo:", "IGMR 157"),
    P("Eis o Cordeiro de Deus, que tira o pecado do mundo."),
    T("Senhor, eu não sou digno(a) de que entreis em minha morada…"),
    padre("Comunga o Corpo e o Sangue de Cristo.", "IGMR 158"),
    MUSICA,
    diacono("Comunga das mãos do padre e ajuda a distribuir.", "IGMR 182"),
    ministro("Só agora se aproximam do altar e recebem do padre o cibório.", "IGMR 162"),
    musicos("Os cantores procuram comungar antes da assembleia, e o canto não passa do fim da procissão.", "IGMR 86; Dir. Toledo 304, 307"),
    povo("Vai em procissão e faz reverência antes de receber.", "IGMR 160"),
    M("O Corpo de Cristo."), T("Amém."),
    povo("Comunga ali mesmo, diante do ministro.", "IGMR 161; Dir. Toledo 199"),
    padre("No fim, consome o vinho consagrado que sobrou, guarda as hóstias e purifica os vasos, ou deixa para depois da missa.", "IGMR 163")),

  "Oração em silêncio": seq("sentados", "",
    padre("Pode voltar à cadeira.", "IGMR 164"),
    MUSICA,
    povo("Sentado, se for conveniente, louva e reza no íntimo.", "IGMR 43, 45"),
    musicos("Com ou sem canto de ação de graças, haja silêncio sagrado.", "Dir. Toledo 309")),

  "Salmo ou hino de louvor": seq(undefined, "",
    MUSICA,
    povo("Toda a assembleia canta o salmo ou hino.", "IGMR 88, 164"),
    musicos("Não é necessário quando já houve canto de comunhão com o povo.", "Dir. Toledo 309")),

  "Oração depois da comunhão": seq("de pé", "IGMR 165",
    padre("De pé, junto à cadeira ou ao altar, de mãos unidas:", "IGMR 165"),
    P("Oremos."),
    povo("Todos de pé; silêncio, se ainda não houve.", "IGMR 43, 165"),
    padre("De braços abertos, reza a oração depois da comunhão.", "IGMR 165"),
    MUSICA,
    T("Amém.")),

  "Avisos": seq(undefined, "",
    MUSICA,
    diacono("Faz breves comunicações, a não ser que o padre prefira fazê-las.", "IGMR 166, 184"),
    comentarista("Pode dar os avisos e conduzir homenagens, sempre depois da oração, nunca antes.", "Dir. Toledo 208, 227")),

  "Bênção": seq("de pé", "IGMR 167",
    padre("Estende as mãos e saúda o povo:", "IGMR 167"),
    P("O Senhor esteja convosco."), T("Ele está no meio de nós."),
    diacono("Na bênção solene, convida o povo a inclinar-se.", "IGMR 185"),
    escolha("Uma das bênçãos",
      opcao("Simples", "IGMR 167", P("Abençoe-vos Deus todo-poderoso,"), R("traçando o sinal da cruz:"), P("Pai, e Filho, e Espírito Santo."), T("Amém.")),
      opcao("Solene", "Erechim 26/10/2025", R("Três invocações, cada uma com Amém."),
        P("E a bênção de Deus todo-poderoso, Pai e Filho e Espírito Santo, desça sobre vós…"), T("Amém."))),
    MUSICA),

  "Despedida": seq("de pé", "",
    padre("O padre ou o diácono, de mãos unidas, despede o povo.", "IGMR 168, 185"),
    escolha("Uma das despedidas",
      opcao("1", "IGMR 168; Itabira 27/07/2025", P("Ide em paz, e o Senhor vos acompanhe."), T("Graças a Deus.")),
      opcao("2", "Erechim 07/09/2025", P("Em nome do Senhor, ide em paz e o Senhor vos acompanhe."), T("Graças a Deus.")),
      opcao("3", "Erechim 26/10/2025", P("A alegria do Senhor seja a vossa força; ide em paz e o Senhor vos acompanhe."), T("Graças a Deus."))),
    povo("É enviado em missão.", "Dir. Toledo 209"),
    MUSICA),

  "Saída e canto final": seq(undefined, "",
    padre("Beija o altar e, com os ministros, faz inclinação profunda e sai.", "IGMR 169, 186"),
    acolito("Voltam à sacristia em procissão, na mesma ordem da entrada.", "IGMR 193"),
    MUSICA,
    povo("Não é obrigado a ficar para o canto final: já foi despedido.", "Dir. Toledo 310")),
};

/**
 * Sequência de uma etapa, pelo nome dela.
 * Ex.: `sequenciaDe("Creio")?.postura === "de pé"`.
 */
export function sequenciaDe(nome: string): Sequencia | undefined {
  return SEQUENCIAS[nome];
}
