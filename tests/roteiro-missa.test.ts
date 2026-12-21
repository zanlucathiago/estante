// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { diaLiturgico } from "../src/calendario";
import { lerCanto, type Canto } from "../src/chordpro";
import { cantosParaEtapa } from "../src/cantos-da-etapa";
import { ROTEIRO, diasDoCaminho, ehBifurcacao, estadoGeral, gruposPorDia, tipoDoDia, todasAsEtapas, type Etapa } from "../src/roteiro-missa";
import { caminhoDaMissa } from "../src/tela-roteiro";

function etapaChamada(nome: string): Etapa {
  const achada = todasAsEtapas().find((e) => e.nome === nome);
  if (!achada) throw new Error(`etapa "${nome}" não existe; esperava um nome de todasAsEtapas()`);
  return achada;
}

const canto = (id: string, titulo: string, momento: string, tempo: string): Canto =>
  lerCanto(id, `{title: ${titulo}}\n{key: C}\n{meta: momento ${momento}}\n{meta: tempo ${tempo}}\n[C]Letra`);

const ACERVO_DE_TESTE: readonly Canto[] = [
  canto("a", "Zé da comunhão", "comunhão", "comum"),
  canto("b", "Advento na comunhão", "comunhão", "advento"),
  canto("c", "Entrada qualquer", "entrada", "comum"),
  canto("d", "Ó luz do Senhor", "coroa do advento", "advento"),
  canto("e", "Refrão para acender", "refrão orante", "diversos"),
];

describe("caminho da missa: dados", () => {
  it("tem as quatro partes e toda etapa diz o que os músicos fazem e de onde vem", () => {
    expect(ROTEIRO.map((p) => p.nome)).toEqual(["Ritos iniciais", "Liturgia da Palavra", "Liturgia eucarística", "Ritos finais"]);
    for (const e of todasAsEtapas()) {
      expect(e.musica.length, e.nome).toBeGreaterThan(10);
      expect(e.fontes, e.nome).toMatch(/IGMR|MS|Missal|Costume|Bênçãos/);
    }
  });

  it("agrupa os dias do Glória: pula no Advento e na Quaresma (IGMR 53) e no dia de semana", () => {
    const grupos = gruposPorDia(etapaChamada("Glória"));
    expect(grupos.map((g) => [g.estado, g.dias])).toEqual([
      ["sempre", ["dom", "pas", "sol"]], ["nao", ["adv", "qua"]], ["nao", ["sem"]],
    ]);
    expect(estadoGeral(etapaChamada("Glória"))).toBe("depende");
    expect(estadoGeral(etapaChamada("Cordeiro de Deus"))).toBe("sempre");
  });

  it("o Aleluia vale fora da Quaresma e a aspersão não vale em dia de semana", () => {
    const [aleluia, quaresma] = ROTEIRO[1]?.nos.find(ehBifurcacao)?.caminhos ?? [];
    expect(aleluia && diasDoCaminho(aleluia)).not.toContain("qua");
    expect(quaresma && diasDoCaminho(quaresma)).toEqual(["qua"]);
    const perdao = ROTEIRO[0]?.nos.find(ehBifurcacao)?.caminhos ?? [];
    expect(perdao.map((c) => c.nome)).toEqual(["Confesso", "Tende compaixão", "Invocações", "Aspersão da água"]);
    const aspersao = perdao[3];
    expect(aspersao && diasDoCaminho(aspersao)).not.toContain("sem");
  });

  it("escolhe o tipo pelo calendário", () => {
    expect(tipoDoDia(diaLiturgico("2026-12-20"))).toBe("adv");
    expect(tipoDoDia(diaLiturgico("2027-03-28"))).toBe("pas");
    expect(tipoDoDia(diaLiturgico("2027-03-21"))).toBe("qua");
    expect(tipoDoDia(diaLiturgico("2026-12-25"))).toBe("sol");
    expect(tipoDoDia({ data: "2027-07-07", tempo: "comum", ano: "A", cor: "verde", nome: "14ª Semana do Tempo Comum" })).toBe("sem");
  });

  it("a coroa do Advento só vale no Advento e diz onde entra, com fonte", () => {
    const coroa = etapaChamada("Coroa do Advento");
    expect(gruposPorDia(coroa).map((g) => [g.estado, g.dias])).toEqual([["depende", ["adv"]], ["nao", ["dom", "qua", "pas", "sol", "sem"]]]);
    expect(coroa.lugares?.map((l) => l.quando)).toEqual(["1º domingo", "2º ao 4º domingo", "Brasília", "Goiânia"]);
    expect(cantosParaEtapa(coroa, ACERVO_DE_TESTE, "advento").map((c) => c.titulo)).toEqual(["Ó luz do Senhor", "Refrão para acender"]);
  });

  it("os cantos de uma etapa vêm do momento certo, primeiro os do tempo", () => {
    const nomes = cantosParaEtapa(etapaChamada("Comunhão"), ACERVO_DE_TESTE, "advento").map((c) => c.titulo);
    expect(nomes).toEqual(["Advento na comunhão", "Zé da comunhão"]);
  });
});

describe("caminho da missa: tela", () => {
  const tela = (): HTMLElement => caminhoDaMissa({ cantos: ACERVO_DE_TESTE, destaque: "adv", tempo: "advento" });
  const cartaoDe = (raiz: HTMLElement, nome: string): HTMLElement | undefined =>
    [...raiz.querySelectorAll<HTMLElement>(".cartao-etapa")].find((c) => c.querySelector(".nome-etapa")?.textContent === nome);

  it("não tem filtro: as possibilidades estão nas paradas, com a próxima celebração marcada", () => {
    const raiz = tela();
    expect(raiz.querySelector(".seletor-dia")).toBeNull();
    expect(raiz.querySelectorAll(".bifurcacao").length).toBe(3);
    const gloria = cartaoDe(raiz, "Glória");
    expect(gloria?.querySelector(".possibilidade.nao .dia.proximo")?.textContent).toBe("Advento");
    expect(raiz.textContent).toContain("MS 66");
  });

  it("o desenho começa fechado: só as partes aparecem, com o resumo de cada uma", () => {
    const raiz = tela();
    const partes = [...raiz.querySelectorAll<HTMLElement>(".trecho")];
    expect(partes.map((t) => t.querySelector("strong")?.textContent)).toEqual(["Antes de começar", "Ritos iniciais", "Liturgia da Palavra", "Liturgia eucarística", "Ritos finais"]);
    expect(partes.every((t) => t.querySelector<HTMLElement>(".paradas-da-parte")?.hidden)).toBe(true);
    expect([...raiz.querySelectorAll<HTMLElement>(".ramos")].every((r) => r.hidden)).toBe(true);
    expect(raiz.querySelector<HTMLElement>(".legenda-caminho > div")?.hidden).toBe(true);
    expect(partes[1]?.querySelector(".resumo-parte")?.textContent).toBe("4 paradas · 1 escolha");
  });

  it("tocar na parte abre suas paradas, e na escolha abre os caminhos", () => {
    const ritos = tela().querySelectorAll<HTMLElement>(".trecho")[1];
    ritos?.querySelector<HTMLElement>(".estacao-parte")?.click();
    expect(ritos?.querySelector<HTMLElement>(".paradas-da-parte")?.hidden).toBe(false);
    const perdao = ritos?.querySelector<HTMLElement>(".bifurcacao");
    expect(perdao?.querySelector(".dica-ramos")?.textContent).toContain("Confesso · Tende compaixão");
    perdao?.querySelector<HTMLElement>(".nome-bifurcacao")?.click();
    expect(perdao?.querySelector<HTMLElement>(".ramos")?.hidden).toBe(false);
    expect(ritos?.querySelector<HTMLElement>(".paradas-da-parte")?.hidden).toBe(false);
  });

  it("todo cartão começa fechado; tocar abre, e tocar no título fecha", () => {
    const raiz = tela();
    const miolos = [...raiz.querySelectorAll<HTMLElement>(".miolo-etapa")];
    expect(miolos.length).toBeGreaterThan(30);
    expect(miolos.every((m) => m.hidden)).toBe(true);
    const creio = cartaoDe(raiz, "Creio");
    creio?.querySelector<HTMLElement>(".musica-etapa")?.click();
    expect(creio?.querySelector<HTMLElement>(".miolo-etapa")?.hidden).toBe(false);
    creio?.querySelector<HTMLElement>(".falas")?.click();
    expect(creio?.querySelector<HTMLElement>(".miolo-etapa")?.hidden).toBe(false);
    creio?.querySelector<HTMLElement>(".cabeca-etapa")?.click();
    expect(creio?.querySelector<HTMLElement>(".miolo-etapa")?.hidden).toBe(true);
    expect(creio?.querySelector(".cabeca-etapa")?.getAttribute("aria-expanded")).toBe("false");
  });

  it("o botão de cantos abre e fecha a lista do momento", () => {
    const comunhao = cartaoDe(tela(), "Comunhão");
    const botao = comunhao?.querySelector<HTMLButtonElement>(".abrir-cantos");
    expect(botao?.textContent).toContain("2 cantos");
    botao?.click();
    expect([...comunhao?.querySelectorAll(".cantos-etapa strong") ?? []].map((s) => s.textContent)).toEqual(["Advento na comunhão", "Zé da comunhão"]);
    botao?.click();
    expect(comunhao?.querySelector<HTMLElement>(".cantos-etapa")?.hidden).toBe(true);
  });

  it("marca no trilho os três lugares onde a coroa pode entrar", () => {
    const marcos = [...tela().querySelectorAll(".marco .texto-marco")].map((m) => m.textContent);
    expect(marcos).toHaveLength(3);
    for (const texto of marcos) expect(texto).toMatch(/^Coroa do Advento:/);
  });

  it("momento sem canto no acervo avisa e não abre", () => {
    const santo = cartaoDe(tela(), "Prefácio e Santo");
    expect(santo?.querySelector<HTMLButtonElement>(".abrir-cantos")?.disabled).toBe(true);
  });
});
