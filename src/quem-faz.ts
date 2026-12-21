/**
 * Quem faz o quê em cada etapa da missa: padre, povo, músicos e os outros
 * ministérios, com a postura do povo. Fontes:
 * - IGMR (tradução brasileira): n. 43 (posturas), 45, 105, 115-198 (o rito
 *   passo a passo, com e sem diácono, acólito e leitor), 274-275 (gestos).
 * - Dir. Toledo: Diretório Diocesano para a Liturgia, Diocese de Toledo-PR,
 *   2ª ed., 2009, que aplica a IGMR, a CNBB Estudos 79 e o Doc. 43 no Brasil.
 * - LB: Livro de Bênçãos (EUA), n. 1509-1520, para a coroa do Advento.
 * Os textos são resumos com as palavras deste app; as falas exatas ficam em
 * falas-da-missa.ts.
 */

export type Ator =
  | "padre" | "diacono" | "povo" | "musicos" | "leitor" | "acolito" | "ministro" | "comentarista" | "acolhida" | "sacristao";

export type Postura = "de pé" | "sentados" | "de joelhos na consagração" | "de pé, depois sentados" | "em procissão";

export interface Atuacao {
  ator: Ator;
  faz: string;
  ref: string;
}

export interface QuemFaz {
  /** Postura do povo, segundo IGMR 43; ausente quando a fonte não diz. */
  postura?: Postura;
  acoes: readonly Atuacao[];
}

/** Ordem em que os participantes aparecem no cartão. */
export const ATORES: Readonly<Record<Ator, string>> = {
  padre: "Padre", povo: "Povo", musicos: "Músicos", diacono: "Diácono", leitor: "Leitor ou salmista",
  acolito: "Acólitos e coroinhas", ministro: "Ministros da comunhão", comentarista: "Comentarista",
  acolhida: "Acolhida", sacristao: "Sacristão",
};

const quem = (ator: Ator) => (faz: string, ref: string): Atuacao => ({ ator, faz, ref });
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

const ATO_PENITENCIAL: QuemFaz = { postura: "de pé", acoes: [
  padre("Convida ao arrependimento e, depois de um silêncio, conclui com a absolvição, que não substitui a confissão.", "IGMR 51; Dir. Toledo 156"),
  povo("Recolhe-se em silêncio e reza a fórmula escolhida.", "IGMR 45, 51"),
] };

const CAMINHO_DO_EVANGELHO = [
  padre("Se houver incenso, põe no turíbulo; inclinado diante do altar, reza em silêncio e leva o Evangeliário ao ambão.", "IGMR 132-133"),
  diacono("Se houver diácono, ele pede a bênção ao padre e leva o Evangeliário ao ambão.", "IGMR 175"),
  acolito("Acompanham o Evangeliário com velas e incenso.", "IGMR 133"),
];

/** Chave: o nome da etapa em roteiro-missa.ts. */
export const QUEM_FAZ: Readonly<Record<string, QuemFaz>> = {
  "Preparação": { acoes: [
    sacristao("Prepara o altar (toalha, velas, cruz), o Missal junto à cadeira, o Lecionário no ambão e, na credência, cálice, pão, vinho e água.", "IGMR 105a, 117-118"),
    padre("Veste-se na sacristia: alva, estola e casula.", "IGMR 119"),
    acolhida("Recebe os fiéis à porta e ajuda a encontrar lugar.", "IGMR 105d; Dir. Toledo 90"),
    povo("Chega e guarda silêncio na igreja, para se dispor à celebração.", "IGMR 45"),
    musicos("Deixam a letra ao alcance de todos e evitam afinar instrumentos em cima da hora.", "Dir. Toledo 260d, 311f"),
  ] },
  "Coroa do Advento": { acoes: [
    comentarista("Anuncia a vela que se acende naquele domingo.", "Folheto de Brasília, 21/12/2025"),
    padre("Depois de acesas as velas, reza uma oração; no 1º domingo, abençoa a coroa ao fim da oração dos fiéis.", "Folheto de Brasília, 21/12/2025; LB 1517-1520"),
    povo("Acompanha o acender das velas, uma a mais a cada domingo.", "LB 1513"),
  ] },
  "Canto de entrada": { postura: "de pé", acoes: [
    acolito("Abrem a procissão: incenso, se houver, e a cruz entre velas; depois os demais ministros.", "IGMR 120, 188"),
    leitor("Pode levar o Evangeliário um pouco elevado e o depõe sobre o altar.", "IGMR 120d, 194-195"),
    diacono("Se houver, leva o Evangeliário à frente do padre e beija o altar com ele.", "IGMR 172-173"),
    padre("Faz inclinação profunda, beija o altar e, se for oportuno, incensa a cruz e o altar; vai à cadeira.", "IGMR 122-124"),
    povo("De pé, canta com o coro.", "IGMR 43, 47-48"),
    musicos("O canto termina quando o padre chega à cadeira.", "Dir. Toledo 269"),
  ] },
  "Saudação": { postura: "de pé", acoes: [
    padre("Faz o sinal da cruz com todos e saúda o povo de braços abertos.", "IGMR 124"),
    povo("Faz o sinal da cruz e responde.", "IGMR 124"),
    comentarista("Pode introduzir a missa do dia em poucas palavras; as intenções podem ser lidas aqui.", "IGMR 105b, 124; Dir. Toledo 160a"),
  ] },
  "Confesso a Deus": ATO_PENITENCIAL,
  "Tende compaixão": ATO_PENITENCIAL,
  "Invocações com Kyrie": ATO_PENITENCIAL,
  "Senhor, tende piedade": { postura: "de pé", acoes: [
    povo("Canta ou reza cada invocação com o coro ou cantor.", "IGMR 52"),
  ] },
  "Bênção e aspersão": { postura: "de pé", acoes: [
    acolito("Traz a água preparada na credência.", "IGMR 118c"),
    padre("Abençoa a água e asperge o povo, em lembrança do batismo; não há ato penitencial.", "IGMR 51; Dir. Toledo 155"),
    povo("De pé, canta enquanto é aspergido.", "IGMR 43"),
  ] },
  "Glória": { postura: "de pé", acoes: [
    padre("Pode entoar o hino.", "IGMR 53"),
    povo("Canta com o coro, todos juntos ou alternando; se não for cantado, recita.", "IGMR 53; Dir. Toledo 158"),
  ] },
  "Oração do dia": { postura: "de pé", acoes: [
    padre("Diz \"Oremos\" de mãos unidas, guarda silêncio e reza de braços abertos.", "IGMR 127"),
    povo("Reza em silêncio e responde Amém.", "IGMR 54, 127"),
    comentarista("Não lê intenções aqui: o silêncio é para a oração pessoal.", "Dir. Toledo 160a"),
  ] },
  "Primeira leitura": { postura: "sentados", acoes: [
    padre("Pode introduzir a liturgia da Palavra em poucas palavras.", "IGMR 128"),
    comentarista("Pode fazer uma breve admoestação antes das leituras, sem antecipar o texto.", "Dir. Toledo 226"),
    leitor("Proclama do ambão, pelo Lecionário, e termina com a aclamação.", "IGMR 128; Dir. Toledo 230"),
    povo("Sentado, escuta, responde e medita em breve silêncio.", "IGMR 43, 128"),
  ] },
  "Salmo responsorial": { postura: "sentados", acoes: [
    leitor("O salmista canta os versos no ambão; sem salmista, o leitor os diz.", "IGMR 61, 129"),
    povo("Sentado, responde com o refrão.", "IGMR 43, 129"),
    musicos("Os instrumentos só apoiam, sem cobrir a voz do salmista.", "Dir. Toledo 281"),
  ] },
  "Segunda leitura": { postura: "sentados", acoes: [
    leitor("Proclama do ambão e termina com a aclamação.", "IGMR 130"),
    povo("Escuta e responde; segue-se breve silêncio.", "IGMR 130"),
  ] },
  "Sequência": { postura: "sentados", acoes: [
    povo("Ainda sentado, acompanha o hino; levanta-se para o Aleluia.", "IGMR 43, 131"),
  ] },
  "Aleluia": { postura: "de pé", acoes: [
    povo("Põe-se de pé e aclama, repetindo o Aleluia.", "IGMR 43, 62a, 131"),
    ...CAMINHO_DO_EVANGELHO,
    musicos("A aclamação dura a procissão do Evangeliário; é costume repeti-la depois do Evangelho.", "Dir. Toledo 284"),
  ] },
  "Aclamação da Quaresma": { postura: "de pé", acoes: [
    povo("De pé, canta a aclamação no lugar do Aleluia.", "IGMR 62b, 131"),
    ...CAMINHO_DO_EVANGELHO,
  ] },
  "Evangelho e homilia": { postura: "de pé, depois sentados", acoes: [
    padre("Saúda o povo, traça a cruz no livro e em si, proclama e beija o livro.", "IGMR 134"),
    diacono("Se houver, é ele quem proclama; pode fazer a homilia se o padre pedir.", "IGMR 171c, 175"),
    povo("Voltado para o ambão, faz a cruz na fronte, na boca e no peito; senta-se para a homilia.", "IGMR 43, 133-134"),
    padre("Faz a homilia, da cadeira ou do ambão; depois, silêncio.", "IGMR 136"),
  ] },
  "Creio": { postura: "de pé", acoes: [
    padre("Reza ou canta com o povo.", "IGMR 137"),
    povo("Inclina-se em \"e se encarnou\" (no dos Apóstolos, em \"concebido pelo poder do Espírito Santo\"); no Natal e na Anunciação, ajoelha-se.", "IGMR 137; Dir. Toledo 168"),
  ] },
  "Oração dos fiéis": { postura: "de pé", acoes: [
    padre("Da cadeira, convida à oração e, de braços abertos, conclui.", "IGMR 138"),
    leitor("Propõe as intenções do ambão, voltado para o povo; pode ser o cantor ou o diácono.", "IGMR 138, 177, 197"),
    povo("Responde a cada intenção.", "IGMR 138"),
    musicos("É bom cantar com o povo o refrão depois de cada prece.", "Dir. Toledo 171"),
  ] },
  "Preparação dos dons": { postura: "sentados", acoes: [
    acolito("Põe no altar corporal, purificatório, cálice e Missal.", "IGMR 139, 190"),
    povo("Alguns fiéis levam pão e vinho em procissão; recolhem-se as ofertas para os pobres e a igreja.", "IGMR 73, 105c, 140"),
    padre("Recebe os dons, apresenta o pão e o vinho rezando em silêncio, inclina-se e lava as mãos.", "IGMR 141-145"),
    povo("Sem canto nem órgão, o padre pode rezar em voz alta e o povo responde \"Bendito seja Deus para sempre\".", "IGMR 142"),
    musicos("O canto vai até os dons estarem no altar e o padre lavar as mãos, sem se alongar.", "IGMR 74; Dir. Toledo 287"),
  ] },
  "Oração sobre as oferendas": { postura: "de pé", acoes: [
    padre("No centro do altar, convida \"Orai, irmãos e irmãs\" e reza de braços abertos.", "IGMR 146"),
    povo("Põe-se de pé, responde e aclama Amém.", "IGMR 43, 146"),
  ] },
  "Prefácio e Santo": { postura: "de pé", acoes: [
    padre("Dialoga com o povo, eleva as mãos em \"Corações ao alto\", reza o Prefácio e canta o Santo com todos.", "IGMR 148"),
    povo("Responde o diálogo e canta o Santo.", "IGMR 79b, 148"),
  ] },
  "Oração eucarística": { postura: "de joelhos na consagração", acoes: [
    padre("Só ele reza a oração; na consagração mostra a hóstia e o cálice e faz genuflexão depois de cada um.", "IGMR 147, 274"),
    povo("Une-se em silêncio e pelas aclamações; ajoelha-se na consagração (quem não pode, inclina-se quando o padre faz genuflexão).", "IGMR 43, 147"),
    acolito("Pode tocar a campainha antes da consagração e em cada elevação; incensa, se houver incenso.", "IGMR 150"),
    diacono("Fica um pouco atrás do padre; ajoelha-se da epiclese até a apresentação do cálice.", "IGMR 179"),
  ] },
  "Mistério da fé e Amém": { postura: "de pé", acoes: [
    padre("Diz \"Mistério da fé\"; no fim, eleva a patena e o cálice e diz sozinho \"Por Cristo…\".", "IGMR 151"),
    povo("Responde com uma das três aclamações e conclui com o grande Amém.", "IGMR 151; Dir. Toledo 291"),
    diacono("Eleva o cálice na doxologia até o Amém.", "IGMR 180"),
    musicos("Combinem a melodia com o padre, ensaiem as aclamações com o povo e valorizem o Amém cantado.", "Dir. Toledo 291-292, 296"),
  ] },
  "Pai-nosso": { postura: "de pé", acoes: [
    padre("Convida de mãos unidas, reza com o povo de braços abertos e diz sozinho o \"Livrai-nos\".", "IGMR 152-153"),
    povo("Reza ou canta com o padre e conclui \"Vosso é o reino\", sem Amém.", "IGMR 81, 153; Dir. Toledo 186"),
  ] },
  "Rito da paz": { postura: "de pé", acoes: [
    padre("Reza pela paz, anuncia-a ao povo e pode dá-la aos ministros, sem sair do presbitério.", "IGMR 154"),
    diacono("Pode fazer o convite \"saudai-vos em Cristo Jesus\".", "IGMR 181"),
    povo("Dá a paz, com sobriedade, só a quem está perto.", "IGMR 82, 154; Dir. Toledo 189"),
    musicos("O canto da paz é facultativo e não pode tirar o lugar do Cordeiro de Deus.", "Dir. Toledo 299"),
  ] },
  "Cordeiro de Deus": { postura: "de pé", acoes: [
    padre("Parte a hóstia sobre a patena, põe uma partícula no cálice e reza em silêncio.", "IGMR 155-156"),
    povo("Canta ou diz a súplica com o coro.", "IGMR 155"),
    musicos("Quem entoa é o cantor ou o comentarista, não o padre.", "Dir. Toledo 301"),
  ] },
  "Comunhão": { postura: "em procissão", acoes: [
    padre("Faz genuflexão, mostra a hóstia ao povo, comunga e depois distribui a comunhão.", "IGMR 157-158, 160"),
    povo("Responde \"Senhor, eu não sou digno\", vai em procissão, faz reverência, responde Amém e comunga diante do ministro.", "IGMR 157, 160-161; Dir. Toledo 199"),
    ministro("Só se aproximam do altar depois que o padre comunga e recebem dele o cibório.", "IGMR 162"),
    diacono("Comunga das mãos do padre e ajuda a distribuir.", "IGMR 182"),
    musicos("Os cantores procuram comungar antes da assembleia, e o canto não passa do fim da procissão.", "IGMR 86; Dir. Toledo 304, 307"),
    padre("No fim, consome o vinho consagrado que sobrou, guarda as hóstias e purifica os vasos, ou deixa para depois da missa.", "IGMR 163"),
  ] },
  "Oração em silêncio": { postura: "sentados", acoes: [
    padre("Pode voltar à cadeira e rezar em silêncio com todos.", "IGMR 164"),
    povo("Sentado, se for conveniente, louva e reza no íntimo.", "IGMR 43, 45"),
    musicos("Com ou sem canto de ação de graças, haja silêncio sagrado.", "Dir. Toledo 309"),
  ] },
  "Salmo ou hino de louvor": { acoes: [
    povo("Toda a assembleia canta o salmo ou hino.", "IGMR 88, 164"),
    musicos("Não é necessário quando já houve canto de comunhão com o povo.", "Dir. Toledo 309"),
  ] },
  "Oração depois da comunhão": { postura: "de pé", acoes: [
    padre("De pé, na cadeira ou no altar, diz \"Oremos\" e reza de braços abertos.", "IGMR 165"),
    povo("De pé, responde Amém.", "IGMR 43, 165"),
  ] },
  "Avisos": { acoes: [
    diacono("Faz breves comunicações, a não ser que o padre prefira fazê-las.", "IGMR 166, 184"),
    comentarista("Pode dar os avisos e conduzir homenagens, sempre depois da oração, nunca antes.", "Dir. Toledo 208, 227"),
  ] },
  "Bênção": { postura: "de pé", acoes: [
    padre("Saúda o povo de braços abertos e o abençoa traçando a cruz; em certos dias, bênção solene ou oração sobre o povo.", "IGMR 167"),
    diacono("Na bênção solene, convida o povo a inclinar-se.", "IGMR 185"),
    povo("Responde Amém.", "IGMR 167"),
  ] },
  "Despedida": { postura: "de pé", acoes: [
    padre("O padre ou o diácono despede o povo, de mãos unidas.", "IGMR 168, 185"),
    povo("Responde \"Graças a Deus\" e é enviado em missão.", "IGMR 168; Dir. Toledo 209"),
  ] },
  "Saída e canto final": { acoes: [
    padre("Beija o altar e, com os ministros, faz inclinação profunda e sai.", "IGMR 169, 186"),
    acolito("Voltam à sacristia em procissão, na mesma ordem da entrada.", "IGMR 193"),
    povo("Não é obrigado a ficar para o canto final: já foi despedido.", "Dir. Toledo 310"),
  ] },
};

/**
 * Quem faz o quê numa etapa, pelo nome dela.
 * Ex.: `quemFazNa("Creio")?.postura === "de pé"`.
 */
export function quemFazNa(nome: string): QuemFaz | undefined {
  return QUEM_FAZ[nome];
}
