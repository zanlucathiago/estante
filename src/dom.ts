type Filho = Node | string;

/** Cria elemento sem innerHTML, para letra de canto nunca virar HTML. Ex.: `el("p", "nota", "Oi")`. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, classe = "", ...filhos: Filho[]
): HTMLElementTagNameMap[K] {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  elemento.append(...filhos);
  return elemento;
}

/** Botão com ação. Ex.: `botao("Imprimir", () => print())`. */
export function botao(rotulo: string, aoClicar: () => void, descricao = rotulo): HTMLButtonElement {
  const elemento = el("button", "", rotulo);
  elemento.type = "button";
  elemento.title = descricao;
  elemento.setAttribute("aria-label", descricao);
  elemento.addEventListener("click", aoClicar);
  return elemento;
}

/** Lista de opções. Ex.: `seletor("Tom", [["G", "Sol"]], "G", mudarTom)`. */
export function seletor(
  rotulo: string, opcoes: ReadonlyArray<readonly [string, string]>,
  atual: string, aoMudar: (valor: string) => void,
): HTMLLabelElement {
  const lista = el("select");
  lista.append(...opcoes.map(([valor, texto]) => new Option(texto, valor, false, valor === atual)));
  lista.addEventListener("change", () => aoMudar(lista.value));
  return el("label", "", `${rotulo} `, lista);
}
