import { describe, expect, it } from "vitest";
import { juntarEmUmArquivo, missaMaisRecente, paraPdf } from "../ferramentas/arquivo-unico";
import { abrirArmazem } from "../src/preferencias";

const HTML = '<html><head><link rel="stylesheet" href="/a.css"><script type="module" crossorigin src="/a.js"></script></head><body></body></html>';

describe("arquivo único", () => {
  it("embute tudo sem deixar ligação externa nem corromper o código", () => {
    const pronto = juntarEmUmArquivo({ html: HTML, js: 'x("$&</script>")', css: "a{}" });
    expect(pronto).not.toMatch(/src=|href=/);
    expect(pronto).toContain('x("$&<\\/script>")');
    expect(pronto).toContain("<style>a{}</style>");
  });
  it("recusa HTML incompleto", () => {
    expect(() => juntarEmUmArquivo({ html: "oi", js: "", css: "" })).toThrow("oi");
  });
  it("no celular põe cada momento em uma página; no A4 só evita partir canto", () => {
    expect(paraPdf(HTML, "celular")).toContain(".momento~.momento{break-before:page");
    expect(paraPdf(HTML, "a4")).toContain("size:A4");
    expect(paraPdf(HTML, "a4")).not.toContain("break-before");
  });
  it("escolhe a missa datada mais recente", () => {
    expect(missaMaisRecente(["demonstracao.json", "2026-12-19-b.json", "2026-11-01-a.json"])).toBe("2026-12-19-b");
    expect(() => missaMaisRecente(["demonstracao.json"])).toThrow("demonstracao.json");
  });
});

describe("abrirArmazem", () => {
  it("usa a memória quando o navegador bloqueia o armazenamento", () => {
    const armazem = abrirArmazem(() => { throw new Error("SecurityError"); });
    armazem.setItem("fonte", "30");
    expect([armazem.getItem("fonte"), armazem.getItem("x")]).toEqual(["30", null]);
  });
});
