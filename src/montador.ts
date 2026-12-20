import { TONS_MAIORES, TONS_MENORES, ehMenor } from "./acorde";
import { diaDaSemana, diaLiturgico, somarDias, tituloDoDia, type DiaLiturgico } from "./calendario";
import type { Canto } from "./chordpro";
import { botao, el, seletor } from "./dom";
import { MOMENTOS, avisoDoDia, momentosSugeridos, type Momento } from "./estrutura-missa";
import type { ItemDeMissa, Missa } from "./missa";
import { paraJson, type Roteiros } from "./roteiros";
import { buscaDeCantos, filtroVazio, normalizar } from "./tela-cantos";

/**
 * Montar a missa: escolher a data, ver o que a liturgia pede e pôr um canto
 * em cada momento. Fica guardado no aparelho e pode ser exportado em JSON.
 */

export interface Rascunho { data: string; titulo: string; itens: ItemDeMissa[] }

export interface DepsDoMontador {
  cantos: ReadonlyMap<string, Canto>;
  roteiros: Roteiros;
  hoje: string;
  aoSalvar: (id: string) => void;
}

/** Momento da estrutura pelo nome livre do roteiro. Ex.: `"Salmo 88(89)"` → salmo. */
export function momentoPeloNome(nome: string): Momento | undefined {
  const alvo = normalizar(nome);
  return MOMENTOS.find((m) => normalizar(m.nome) === alvo || normalizar(m.chave) === alvo)
    ?? MOMENTOS.find((m) => alvo.startsWith(normalizar(m.chave)) || alvo.startsWith(normalizar(m.nome).split(" ")[0] ?? "-"));
}

/** Próximo domingo (ou hoje, se for domingo): a missa mais provável de montar. */
export function domingoSeguinte(hoje: string): string {
  return somarDias(hoje, (7 - diaDaSemana(hoje)) % 7);
}

/** Roteiro novo para o dia, com os momentos que a liturgia pede. Ex.: `rascunhoPara("2026-12-20")`. */
export function rascunhoPara(data: string): Rascunho {
  const dia = diaLiturgico(data);
  const itens = momentosSugeridos(dia).map((m) => ({ momento: m.nome, canto: null, ...nota(avisoDoDia(m.chave, dia)) }));
  return { data, titulo: tituloDoDia(dia), itens };
}

function nota(texto: string | undefined): { nota?: string } {
  return texto ? { nota: texto } : {};
}

/** Refaz os momentos para outro dia sem perder os cantos já escolhidos. */
export function refazerMomentos(atual: Rascunho, data: string): Rascunho {
  const novo = rascunhoPara(data);
  const escolhidos = new Map(atual.itens.filter((i) => i.canto).map((i) => [momentoPeloNome(i.momento)?.chave ?? i.momento, i]));
  const itens = novo.itens.map((item) => escolhidos.get(momentoPeloNome(item.momento)?.chave ?? "") ?? item);
  return { ...novo, itens };
}

function campo(rotulo: string, entrada: HTMLInputElement | HTMLTextAreaElement): HTMLLabelElement {
  return el("label", "campo", el("span", "", rotulo), entrada);
}

function entrada(tipo: string, valor: string, aoMudar: (valor: string) => void): HTMLInputElement {
  const caixa = el("input");
  caixa.type = tipo;
  caixa.value = valor;
  caixa.addEventListener("change", () => aoMudar(caixa.value));
  return caixa;
}

function cartaoDoDia(dia: DiaLiturgico): HTMLElement {
  return el("div", `liturgia cor-${dia.cor}`, el("span", "bolinha"),
    el("span", "", `${tituloDoDia(dia)} · cor ${dia.cor} · tempo ${dia.tempo}`));
}

/** Tons possíveis para o canto, no mesmo modo (maior ou menor) do original. */
function seletorDeTom(canto: Canto, item: ItemDeMissa, aoMudar: () => void): HTMLElement {
  if (!canto.tom) return el("span", "detalhe", "só letra");
  const tons = (ehMenor(canto.tom) ? TONS_MENORES : TONS_MAIORES).map((t) => [t, t === canto.tom ? `${t} (original)` : t] as const);
  return seletor("Tom", tons, item.tom ?? canto.tom, (tom) => {
    if (tom === canto.tom) delete item.tom; else item.tom = tom;
    aoMudar();
  });
}

class Montador {
  private aberto = -1;
  private readonly corpo = el("div", "montador");

  constructor(private rascunho: Rascunho, private readonly idAntigo: string | undefined, private readonly deps: DepsDoMontador) {}

  tela(): HTMLElement {
    this.desenhar();
    return el("main", "pagina", this.corpo);
  }

  private get dia(): DiaLiturgico { return diaLiturgico(this.rascunho.data); }

  private desenhar(): void {
    const salvarNoTopo = botao("Salvar", () => this.salvar());
    salvarNoTopo.classList.add("primario");
    this.corpo.replaceChildren(this.cabecalho(salvarNoTopo), ...this.rascunho.itens.map((item, i) => this.desenharItem(item, i)), this.rodape());
    // Ao abrir a escolha, leva a lista para a tela: em celular ela nasce abaixo da dobra.
    this.corpo.querySelector(".item-montador.aberto")?.scrollIntoView?.({ block: "start", behavior: "smooth" });
  }

  private cabecalho(salvar: HTMLElement): HTMLElement {
    const sugestao = tituloDoDia(this.dia);
    const titulo = entrada("text", this.rascunho.titulo, (valor) => { this.rascunho.titulo = valor; });
    const data = entrada("date", this.rascunho.data, (valor) => {
      if (!valor) return;
      const tituloEraSugerido = this.rascunho.titulo === sugestao;
      this.rascunho = { ...this.rascunho, data: valor, ...(tituloEraSugerido ? { titulo: tituloDoDia(diaLiturgico(valor)) } : {}) };
      this.desenhar();
    });
    const refazer = botao("Refazer momentos para este dia", () => { this.rascunho = refazerMomentos(this.rascunho, this.rascunho.data); this.desenhar(); },
      "Troca a lista de momentos pela que a liturgia do dia pede, mantendo os cantos escolhidos");
    return el("header", "cabecalho-tela",
      el("h1", "", this.idAntigo ? "Editar missa" : "Montar missa"),
      el("div", "linha-campos", campo("Data da missa", data), campo("Título", titulo)),
      cartaoDoDia(this.dia),
      el("p", "detalhe", "Sábado à tarde já é a missa do domingo. Confira a liturgia no folheto ou na Liturgia Diária da CNBB."),
      el("div", "acoes", salvar, refazer));
  }

  private desenharItem(item: ItemDeMissa, indice: number): HTMLElement {
    const momento = momentoPeloNome(item.momento);
    const canto = this.deps.cantos.get(item.canto ?? "");
    const nome = entrada("text", item.momento, (valor) => { item.momento = valor; this.desenhar(); });
    nome.className = "nome-momento";
    nome.setAttribute("aria-label", "Nome do momento");
    const anotacao = entrada("text", item.nota ?? "", (valor) => { if (valor) item.nota = valor; else delete item.nota; });
    anotacao.placeholder = "Anotação (quem canta, repetições, aviso)";
    return el("section", indice === this.aberto ? "item-montador aberto" : "item-montador",
      el("div", "topo-item", el("span", "numero", String(indice + 1)), nome, ...this.botoesDoItem(indice)),
      ...(momento ? [el("p", "regra", `${momento.regra} (${momento.ref})`)] : []),
      this.escolha(item, indice, canto), anotacao,
      ...(indice === this.aberto ? [this.seletorDeCanto(item, momento)] : []));
  }

  private botoesDoItem(indice: number): HTMLElement[] {
    const mover = (passo: number) => (): void => {
      const itens = this.rascunho.itens;
      const destino = indice + passo;
      if (destino < 0 || destino >= itens.length) return;
      [itens[indice], itens[destino]] = [itens[destino] as ItemDeMissa, itens[indice] as ItemDeMissa];
      this.aberto = -1;
      this.desenhar();
    };
    const tirar = (): void => { this.rascunho.itens.splice(indice, 1); this.aberto = -1; this.desenhar(); };
    return [botao("↑", mover(-1), "Subir"), botao("↓", mover(1), "Descer"), botao("✕", tirar, "Tirar este momento")];
  }

  private escolha(item: ItemDeMissa, indice: number, canto: Canto | undefined): HTMLElement {
    const alternar = (): void => { this.aberto = this.aberto === indice ? -1 : indice; this.desenhar(); };
    if (!canto) {
      const vazio = item.canto ? `"${item.canto}" não está no acervo` : "Sem canto";
      return el("div", "escolha", el("span", "vazio", vazio), botao(this.aberto === indice ? "Fechar" : "Escolher canto", alternar));
    }
    const link = el("a", "", canto.titulo);
    link.href = `#/canto/${canto.id}`;
    const limpar = botao("Sem canto", () => { item.canto = null; delete item.tom; this.desenhar(); }, "Deixar este momento sem canto");
    return el("div", "escolha", el("strong", "", link), seletorDeTom(canto, item, () => this.desenhar()),
      botao(this.aberto === indice ? "Fechar" : "Trocar", alternar), limpar);
  }

  private seletorDeCanto(item: ItemDeMissa, momento: Momento | undefined): HTMLElement {
    // Cantos que acompanham o rito dependem do tempo; os do ordinário, não.
    const doTempo = momento?.funcao === "acompanha" || momento?.chave === "aclamação ao evangelho";
    const filtro = { ...filtroVazio(), momento: momento?.chave ?? "", tempo: doTempo ? this.dia.tempo : "" };
    const cantos = [...this.deps.cantos.values()];
    const temAlgum = cantos.some((c) => (!filtro.momento || normalizar(c.metadados["momento"] ?? "") === normalizar(filtro.momento))
      && (!filtro.tempo || normalizar(c.metadados["tempo"] ?? "") === normalizar(filtro.tempo)));
    if (!temAlgum) filtro.tempo = "";
    return el("div", "seletor-de-canto",
      el("p", "detalhe", "Filtrado pelo momento e pelo tempo do dia. Toque em \"Todos\" para ver mais."),
      buscaDeCantos(cantos, { filtro, aoEscolher: (canto) => {
        item.canto = canto.id;
        delete item.tom;
        this.aberto = -1;
        this.desenhar();
      } }));
  }

  private rodape(): HTMLElement {
    const faltando = MOMENTOS.filter((m) => !this.rascunho.itens.some((i) => momentoPeloNome(i.momento)?.chave === m.chave));
    const adicionar = seletor("Adicionar momento", [["", "Escolha…"], ...faltando.map((m) => [m.chave, m.nome] as const), ["outro", "Outro (nome livre)"]], "", (chave) => {
      const nome = MOMENTOS.find((m) => m.chave === chave)?.nome ?? "Outro momento";
      this.inserirNaOrdem({ momento: nome, canto: null });
      this.desenhar();
    });
    return el("footer", "rodape-montador", adicionar, el("div", "acoes",
      botao("Salvar", () => this.salvar()), botao("Exportar JSON", () => this.exportar(), "Baixar o arquivo para guardar em missas/privado/"),
      ...(this.idAntigo ? [botao("Apagar", () => this.apagar())] : [])));
  }

  /** Novo momento entra na posição litúrgica, não no fim. */
  private inserirNaOrdem(item: ItemDeMissa): void {
    const ordem = (nome: string): number => { const i = MOMENTOS.findIndex((m) => m === momentoPeloNome(nome)); return i < 0 ? MOMENTOS.length : i; };
    const posicao = this.rascunho.itens.findIndex((outro) => ordem(outro.momento) > ordem(item.momento));
    this.rascunho.itens.splice(posicao < 0 ? this.rascunho.itens.length : posicao, 0, item);
  }

  private missa(): Missa {
    const titulo = this.rascunho.titulo.trim() || tituloDoDia(this.dia);
    return { id: this.idAntigo ?? "", data: this.rascunho.data, titulo, itens: this.rascunho.itens, exemplo: false };
  }

  private salvar(): void {
    this.deps.aoSalvar(this.deps.roteiros.salvar(this.missa(), this.idAntigo));
  }

  private exportar(): void {
    const arquivo = new Blob([paraJson(this.missa())], { type: "application/json" });
    const link = el("a");
    link.href = URL.createObjectURL(arquivo);
    link.download = `${this.rascunho.data}-${normalizar(this.missa().titulo).replace(/[^a-z0-9]+/g, "-").slice(0, 40)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  private apagar(): void {
    if (!this.idAntigo || !confirm("Apagar este roteiro do aparelho? Não dá para desfazer.")) return;
    this.deps.roteiros.apagar(this.idAntigo);
    location.hash = "#/";
  }
}

/**
 * Tela de montar ou editar. Sem `missa`, começa pelo próximo domingo.
 * Ex.: `telaMontador(undefined, { cantos, roteiros, hoje: "2026-12-17", aoSalvar })`.
 */
export function telaMontador(missa: Missa | undefined, deps: DepsDoMontador): HTMLElement {
  const rascunho = missa
    ? { data: missa.data, titulo: missa.titulo, itens: missa.itens.map((item) => ({ ...item })) }
    : rascunhoPara(domingoSeguinte(deps.hoje));
  return new Montador(rascunho, missa?.local ? missa.id : undefined, deps).tela();
}
