import type { Acervo } from "./acervo";
import { el } from "./dom";
import type { Anexos } from "./midia";
import type { Missa } from "./missa";
import { ModoMissa } from "./modo-missa";
import { telaMontador } from "./montador";
import type { Armazem, Preferencias } from "./preferencias";
import type { Roteiros } from "./roteiros";
import { manterTelaAcesa } from "./tela-acesa";
import { telaAfinador, type Microfone } from "./tela-afinador";
import { filtroVazio, telaDeCantos } from "./tela-cantos";
import { telaEstudo } from "./tela-estudo";
import type { Tocador, TocadorDeMelodia } from "./tocador";
import { telaInicial } from "./inicio";
import { telaDaMissa, telaDoCanto } from "./telas";

export interface Servicos {
  acervo: Acervo;
  prefs: Preferencias;
  tocador: Tocador & TocadorDeMelodia;
  roteiros: Roteiros;
  anexos: Anexos;
  armazem: Armazem;
  microfone: Microfone;
}

const ABAS: ReadonlyArray<readonly [string, string, string]> = [
  ["", "⌂", "Início"], ["cantos", "♫", "Cantos"], ["montar", "＋", "Montar"],
  ["afinador", "◎", "Afinador"], ["estudar", "✝", "Estudar"],
];

/** Barra de abas no pé da tela: alcance do polegar no celular. */
function navegacao(atual: string): HTMLElement {
  const abas = ABAS.map(([rota, icone, nome]) => {
    const a = el("a", rota === atual ? "aba ativa" : "aba", el("span", "icone", icone), el("span", "", nome));
    a.href = `#/${rota}`;
    if (rota === atual) a.setAttribute("aria-current", "page");
    return a;
  });
  return el("nav", "abas", ...abas);
}

/** Liga endereço (#/canto/x, #/missa/y, #/tocar/y, #/montar…) à tela. Ex.: `new App(raiz, servicos).iniciar()`. */
export class App {
  private encerrarTela: () => void = () => {};
  private readonly filtro = filtroVazio();

  constructor(private readonly raiz: HTMLElement, private readonly s: Servicos) {}

  iniciar(): void {
    window.addEventListener("hashchange", () => { this.desenhar(); window.scrollTo(0, 0); });
    this.desenhar();
  }

  /** Missas do repositório e as montadas no aparelho; a local vence no mesmo id. */
  private missas(): Missa[] {
    const locais = this.s.roteiros.listar();
    const ids = new Set(locais.map((m) => m.id));
    return [...locais, ...this.s.acervo.missas.filter((m) => !ids.has(m.id))].sort((a, b) => b.data.localeCompare(a.data));
  }

  desenhar(): void {
    this.encerrarTela();
    this.encerrarTela = () => {};
    const [, tela = "", bruto = ""] = location.hash.split("/");
    const id = decodeURIComponent(bruto);
    const missa = this.missas().find((m) => m.id === id);
    if (tela === "tocar" && missa) return this.tocar(missa);
    this.raiz.replaceChildren(this.conteudo(tela, id, missa), navegacao(tela === "canto" ? "cantos" : tela === "missa" ? "" : tela));
  }

  private hoje(): string {
    return new Date().toLocaleDateString("sv-SE");
  }

  private conteudo(tela: string, id: string, missa: Missa | undefined): HTMLElement {
    const { acervo, prefs, tocador, anexos } = this.s;
    const canto = acervo.cantos.get(id);
    if (tela === "missa" && missa) return this.mostrarMissa(missa);
    if (tela === "canto" && canto) return telaDoCanto(canto, prefs, () => this.desenhar(), tocador, { anexos, melodia: tocador });
    if (tela === "cantos") return telaDeCantos([...acervo.cantos.values()], this.filtro);
    if (tela === "montar") return this.montar(missa);
    if (tela === "estudar") return telaEstudo(this.hoje(), [...acervo.cantos.values()]);
    if (tela === "afinador") return this.afinar();
    return telaInicial({ ...acervo, missas: this.missas() }, this.hoje());
  }

  private montar(missa: Missa | undefined): HTMLElement {
    const aoSalvar = (id: string): void => { location.hash = `#/missa/${id}`; };
    return telaMontador(missa, { cantos: this.s.acervo.cantos, roteiros: this.s.roteiros, hoje: this.hoje(), aoSalvar });
  }

  private afinar(): HTMLElement {
    const { tela, encerrar } = telaAfinador(this.s.armazem, this.s.tocador, this.s.microfone);
    this.encerrarTela = encerrar;
    return tela;
  }

  private mostrarMissa(missa: Missa): HTMLElement {
    const acoes = {
      tocador: this.s.tocador,
      redesenhar: () => this.desenhar(),
      iniciar: () => { location.hash = `#/tocar/${missa.id}`; },
      editar: () => { location.hash = `#/montar/${missa.id}`; },
    };
    return telaDaMissa(missa, this.s.acervo.cantos, this.s.prefs, acoes);
  }

  private tocar(missa: Missa): void {
    const sair = (): void => { location.hash = `#/missa/${missa.id}`; };
    const modo = new ModoMissa(missa, this.s.acervo.cantos, this.s.prefs, sair);
    const apagarTela = manterTelaAcesa();
    this.encerrarTela = () => { modo.fechar(); apagarTela(); };
    modo.abrir(this.raiz);
  }
}
