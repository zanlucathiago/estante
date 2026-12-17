import type { Acervo } from "./acervo";
import type { Missa } from "./missa";
import { ModoMissa } from "./modo-missa";
import type { Preferencias } from "./preferencias";
import { manterTelaAcesa } from "./tela-acesa";
import type { Tocador } from "./tocador";
import { telaInicial } from "./inicio";
import { telaDaMissa, telaDoCanto } from "./telas";

/** Liga endereço (#/canto/x, #/missa/y, #/tocar/y) à tela. Ex.: `new App(raiz, acervo, prefs, tocador).iniciar()`. */
export class App {
  private encerrarTela: () => void = () => {};

  constructor(
    private readonly raiz: HTMLElement,
    private readonly acervo: Acervo,
    private readonly prefs: Preferencias,
    private readonly tocador: Tocador,
  ) {}

  iniciar(): void {
    window.addEventListener("hashchange", () => { this.desenhar(); window.scrollTo(0, 0); });
    this.desenhar();
  }

  desenhar(): void {
    this.encerrarTela();
    this.encerrarTela = () => {};
    const [, tela = "", id = ""] = location.hash.split("/");
    const canto = this.acervo.cantos.get(decodeURIComponent(id));
    const missa = this.acervo.missas.find((m) => m.id === decodeURIComponent(id));
    if (tela === "tocar" && missa) return this.tocar(missa);
    if (tela === "missa" && missa) return this.mostrarMissa(missa);
    if (tela === "canto" && canto) {
      return this.raiz.replaceChildren(telaDoCanto(canto, this.prefs, () => this.desenhar(), this.tocador));
    }
    this.raiz.replaceChildren(telaInicial(this.acervo, new Date().toLocaleDateString("sv-SE")));
  }

  private mostrarMissa(missa: Missa): void {
    const acoes = {
      tocador: this.tocador,
      redesenhar: () => this.desenhar(),
      iniciar: () => { location.hash = `#/tocar/${missa.id}`; },
    };
    this.raiz.replaceChildren(telaDaMissa(missa, this.acervo.cantos, this.prefs, acoes));
  }

  private tocar(missa: Missa): void {
    const sair = (): void => { location.hash = `#/missa/${missa.id}`; };
    const modo = new ModoMissa(missa, this.acervo.cantos, this.prefs, sair);
    const apagarTela = manterTelaAcesa();
    this.encerrarTela = () => { modo.fechar(); apagarTela(); };
    modo.abrir(this.raiz);
  }
}
