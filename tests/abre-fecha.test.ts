// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { abreEFecha } from "../src/abre-fecha";

describe("abreEFecha", () => {
  it("começa fechado e alterna pelo botão, sem abrir o painel de fora", () => {
    const botao = document.createElement("button");
    const painel = document.createElement("div");
    const caixa = document.createElement("div");
    caixa.append(botao, painel);
    let cliquesFora = 0;
    caixa.addEventListener("click", () => { cliquesFora += 1; });
    const estado = abreEFecha(botao, painel, caixa);
    expect([painel.hidden, caixa.classList.contains("recolhido"), botao.getAttribute("aria-expanded")]).toEqual([true, true, "false"]);
    botao.click();
    expect([estado.aberto(), painel.hidden, caixa.classList.contains("recolhido")]).toEqual([true, false, false]);
    botao.click();
    expect(estado.aberto()).toBe(false);
    expect(cliquesFora).toBe(0);
  });
});
