import { transporTom } from "./acorde";
import type { Canto } from "./chordpro";
import { botao, el } from "./dom";
import { desenharFolha } from "./folha";
import type { ItemDeMissa, Missa } from "./missa";
import type { Preferencias } from "./preferencias";
import { comandoDaTecla, proximaRolagem, type Comando } from "./teclado";

/** Tom do canto nesta missa: escolha salva, depois o roteiro, depois o original. */
export function tomNaMissa(missa: Missa, indice: number, canto: Canto, prefs: Preferencias): string {
  return prefs.tom(`${missa.id}:${indice}:${canto.id}`, missa.itens[indice]?.tom ?? canto.tom);
}

/** Tela cheia para tocar na missa, um item por vez. Ex.: `new ModoMissa(missa, cantos, prefs, sair).abrir(raiz)`. */
export class ModoMissa {
  private indice = 0;
  private readonly palco = el("main", "palco");
  private readonly titulo = el("strong");
  private readonly seguinte = el("span", "seguinte");
  private readonly escutarTecla = (evento: KeyboardEvent): void => this.aoTeclar(evento);

  constructor(
    private readonly missa: Missa,
    private readonly cantos: ReadonlyMap<string, Canto>,
    private readonly prefs: Preferencias,
    private readonly aoSair: () => void,
  ) {}

  abrir(raiz: HTMLElement): void {
    const executar = (comando: Comando) => () => this.executar(comando);
    const barra = el("header", "barra",
      botao("✕", executar("sair"), "Sair"), this.titulo,
      botao("A−", executar("fonteMenor"), "Letra menor"), botao("A+", executar("fonteMaior"), "Letra maior"),
      botao("♭", executar("tomAbaixo"), "Meio tom abaixo"), botao("♯", executar("tomAcima"), "Meio tom acima"));
    const rodape = el("footer", "barra",
      botao("◀", executar("anterior"), "Canto anterior"), this.seguinte,
      botao("Avançar ▶", executar("avancar"), "Avançar"));
    raiz.replaceChildren(el("div", "modo-missa", barra, this.palco, rodape));
    document.addEventListener("keydown", this.escutarTecla);
    this.desenhar();
  }

  fechar(): void {
    document.removeEventListener("keydown", this.escutarTecla);
  }

  private aoTeclar(evento: KeyboardEvent): void {
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
    const comando = comandoDaTecla(evento.key);
    if (!comando) return;
    // Sem isto, Espaço também acionaria o botão focado e avançaria duas vezes.
    evento.preventDefault();
    // Tecla presa não pode atravessar vários cantos.
    if (!evento.repeat) this.executar(comando);
  }

  private executar(comando: Comando): void {
    const acoes: Record<Comando, () => void> = {
      avancar: () => this.avancar(),
      recuar: () => { this.palco.scrollTop -= this.palco.clientHeight * 0.85; },
      proximo: () => this.irPara(this.indice + 1),
      anterior: () => this.irPara(this.indice - 1),
      tomAcima: () => this.mudarTom(1),
      tomAbaixo: () => this.mudarTom(-1),
      fonteMaior: () => this.mudarFonte(2),
      fonteMenor: () => this.mudarFonte(-2),
      sair: () => this.aoSair(),
    };
    acoes[comando]();
  }

  private get item(): ItemDeMissa | undefined { return this.missa.itens[this.indice]; }
  private get canto(): Canto | undefined { return this.cantos.get(this.item?.canto ?? ""); }

  private avancar(): void {
    const rolagem = proximaRolagem(this.palco);
    if (rolagem === null) return this.irPara(this.indice + 1);
    this.palco.scrollTop = rolagem;
  }

  private irPara(indice: number): void {
    if (indice < 0 || indice >= this.missa.itens.length) return;
    this.indice = indice;
    this.desenhar();
    this.palco.scrollTop = 0;
  }

  private mudarTom(passos: number): void {
    const { canto } = this;
    if (!canto?.tom) return;
    const novo = transporTom(tomNaMissa(this.missa, this.indice, canto, this.prefs), passos);
    this.prefs.salvarTom(`${this.missa.id}:${this.indice}:${canto.id}`, novo);
    this.desenhar();
  }

  private mudarFonte(variacao: number): void {
    this.prefs.fonte += variacao;
    this.desenhar();
  }

  private desenhar(): void {
    const proximo = this.missa.itens[this.indice + 1];
    this.titulo.textContent = `${this.indice + 1}/${this.missa.itens.length} · ${this.item?.momento ?? ""}`;
    this.seguinte.textContent = proximo ? `Depois: ${proximo.momento}` : "Último canto";
    this.palco.style.fontSize = `${this.prefs.fonte}px`;
    this.palco.replaceChildren(...this.conteudo());
  }

  private conteudo(): HTMLElement[] {
    const { canto, item } = this;
    const nota = item?.nota ? [el("p", "nota", item.nota)] : [];
    if (!canto) return [...nota, el("p", "vazio", item?.canto ? `Canto "${item.canto}" não está no acervo.` : "Sem canto definido.")];
    const { instrumento, capo } = this.prefs;
    const tom = tomNaMissa(this.missa, this.indice, canto, this.prefs);
    return [...nota, desenharFolha(canto, { tom, instrumento, capo })];
  }
}
