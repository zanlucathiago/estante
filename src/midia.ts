import type { Canto } from "./chordpro";
import { botao, el } from "./dom";
import { desenharMelodia } from "./partitura";
import type { TocadorDeMelodia } from "./tocador";

/**
 * Áudio, partitura e fontes de um canto, a partir dos metadados:
 *
 *     {meta: audio n082.mp3}                 arquivo ao lado do .cho
 *     {meta: audio https://youtu.be/...}     vídeo ou áudio na internet
 *     {meta: partitura a041.pdf}             PDF ou imagem
 *     {meta: link https://...}               página do hinário ou da cifra
 */

/** Nome do arquivo → endereço servido. Montado em main.ts a partir de acervo/. */
export type Anexos = ReadonlyMap<string, string>;

const AUDIO = /\.(mp3|m4a|ogg|oga|wav|aac)(\?|#|$)/i;
const IMAGEM = /\.(png|jpe?g|webp|gif)(\?|#|$)/i;
const PDF = /\.pdf(\?|#|$)/i;
const YOUTUBE = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/;

/** Endereço de um valor de metadado: URL como está; nome de arquivo, pelo anexo. */
export function resolverAnexo(valor: string, anexos: Anexos): string | undefined {
  if (/^https?:\/\//.test(valor)) return valor;
  return anexos.get(valor.split("/").pop() ?? valor);
}

/** Busca no YouTube pelo título; sem chave nem conta. Ex.: `buscaNoYoutube("Santo")`. */
export function buscaNoYoutube(titulo: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${titulo} canto católico missa`)}`;
}

function ancoraExterna(texto: string, endereco: string): HTMLAnchorElement {
  const a = el("a", "botao", texto);
  a.href = endereco;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

/** Vídeo só carrega quando pedido: sem internet ou na missa, nada é baixado sozinho. */
function videoSobDemanda(id: string): HTMLElement {
  const area = el("div", "video");
  const mostrar = botao("▶ Ver vídeo aqui", () => {
    const quadro = el("iframe");
    quadro.src = `https://www.youtube-nocookie.com/embed/${id}`;
    quadro.allow = "autoplay; encrypted-media; picture-in-picture";
    quadro.allowFullscreen = true;
    quadro.title = "Vídeo do canto";
    area.replaceChildren(quadro);
  });
  area.append(mostrar, ancoraExterna("Abrir no YouTube", `https://www.youtube.com/watch?v=${id}`));
  return area;
}

function desenharAudio(valor: string, anexos: Anexos): HTMLElement {
  const endereco = resolverAnexo(valor, anexos);
  if (!endereco) return el("p", "vazio", `Arquivo "${valor}" não encontrado em acervo/.`);
  const youtube = YOUTUBE.exec(endereco)?.[1];
  if (youtube) return videoSobDemanda(youtube);
  if (!AUDIO.test(endereco) && /^https?:/.test(valor)) return ancoraExterna(`Ouvir em ${new URL(endereco).hostname}`, endereco);
  const player = el("audio");
  player.controls = true;
  player.preload = "none";
  player.src = endereco;
  return player;
}

function desenharPartitura(valor: string, anexos: Anexos): HTMLElement {
  const endereco = resolverAnexo(valor, anexos);
  if (!endereco) return el("p", "vazio", `Arquivo "${valor}" não encontrado em acervo/.`);
  if (IMAGEM.test(endereco)) {
    const imagem = el("img", "partitura-imagem");
    imagem.src = endereco;
    imagem.alt = "Partitura";
    imagem.loading = "lazy";
    return imagem;
  }
  if (!PDF.test(endereco)) return ancoraExterna("Abrir partitura", endereco);
  const area = el("div", "partitura-pdf");
  area.append(botao("Mostrar partitura aqui", () => {
    const quadro = el("iframe");
    quadro.src = endereco;
    quadro.title = "Partitura";
    area.replaceChildren(quadro, ancoraExterna("Abrir em tela cheia", endereco));
  }), ancoraExterna("Abrir PDF", endereco));
  return area;
}

function rotuloDoLink(endereco: string): string {
  if (/hinariovirtual/.test(endereco)) return "Hinário Virtual";
  if (/diocesetoledo/.test(endereco)) return "Página no Hinário de Toledo (PDF)";
  if (/cifraclub/.test(endereco)) return "Cifra Club";
  return new URL(endereco).hostname;
}

function bloco(titulo: string, ...filhos: HTMLElement[]): HTMLElement[] {
  return filhos.length ? [el("section", "bloco-midia", el("h3", "", titulo), ...filhos)] : [];
}

export interface OpcoesDeMidia { anexos: Anexos; passos: number; tocador?: TocadorDeMelodia | undefined }

/** Seção "ouvir e estudar" do canto. Fora do modo missa: aqui pode haver som e internet. */
export function desenharMidia(canto: Canto, { anexos, passos, tocador }: OpcoesDeMidia): HTMLElement {
  const lista = (chave: string): readonly string[] => canto.listas[chave] ?? [];
  const audios = lista("audio").map((valor) => desenharAudio(valor, anexos));
  const busca = ancoraExterna("Procurar gravações no YouTube", buscaNoYoutube(canto.titulo));
  const partituras = lista("partitura").map((valor) => desenharPartitura(valor, anexos));
  const melodia = canto.abc ? [desenharMelodia(canto.abc, passos, tocador)] : [];
  const links = lista("link").filter((valor) => /^https?:\/\//.test(valor)).map((valor) => ancoraExterna(rotuloDoLink(valor), valor));
  const fonte = canto.metadados["fonte"] ? [el("p", "detalhe", `Fonte: ${canto.metadados["fonte"]}`)] : [];
  const rubrica = canto.metadados["rubrica"] ? [el("p", "detalhe", `Indicação do hinário: ${canto.metadados["rubrica"]}`)] : [];
  return el("aside", "midia",
    ...bloco("Ouvir", ...audios, el("div", "acoes-midia", busca)),
    ...bloco("Melodia", ...melodia),
    ...bloco("Partitura", ...partituras),
    ...bloco("Fontes", ...rubrica, ...fonte, ...(links.length ? [el("div", "acoes-midia", ...links)] : [])));
}
