// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { telaEstudo } from "../src/tela-estudo";

describe("Estudar: cada momento cantado", () => {
  const secao = (): HTMLElement => {
    const achada = telaEstudo("2026-12-20").querySelector<HTMLElement>(".momentos-cantados");
    if (!achada) throw new Error("Seção .momentos-cantados não achada; esperava a seção fechada de telaEstudo");
    return achada;
  };
  const corpo = (bloco: Element | null | undefined): HTMLElement | null | undefined => bloco?.querySelector(":scope > .corpo-estudo");
  const tocar = (bloco: Element | null | undefined): void => bloco?.querySelector<HTMLElement>(":scope > .abrir-estudo")?.click();

  it("começa fechada, e as partes e os momentos também", () => {
    const raiz = secao();
    expect(corpo(raiz)?.hidden).toBe(true);
    expect([...raiz.querySelectorAll(".parte-estudo")].every((p) => corpo(p)?.hidden)).toBe(true);
    expect([...raiz.querySelectorAll(".momento-estudo")].every((m) => corpo(m)?.hidden)).toBe(true);
  });

  it("abre um nível por toque: seção, parte, momento", () => {
    const raiz = secao();
    tocar(raiz);
    const ritos = raiz.querySelector(".parte-estudo");
    expect(ritos?.querySelector(".nome-parte-estudo")?.textContent).toBe("Ritos iniciais");
    tocar(ritos);
    const entrada = ritos?.querySelector(".momento-estudo");
    expect(corpo(entrada)?.hidden).toBe(true);
    tocar(entrada);
    expect([corpo(raiz)?.hidden, corpo(ritos)?.hidden, corpo(entrada)?.hidden]).toEqual([false, false, false]);
  });
});
