import { describe, expect, it } from "vitest";
import { diaLiturgico, inicioDoAdvento, pascoa, tituloDoDia } from "../src/calendario";

// Datas conferidas no calendário litúrgico publicado (USCCB e Liturgia Diária da CNBB).
describe("calendário litúrgico", () => {
  it("calcula a Páscoa e o início do Advento", () => {
    expect([pascoa(2026), pascoa(2027), pascoa(2025)]).toEqual(["2026-04-05", "2027-03-28", "2025-04-20"]);
    expect([inicioDoAdvento(2026), inicioDoAdvento(2025)]).toEqual(["2026-11-29", "2025-11-30"]);
  });
  it("sábado à tarde já é o domingo: 19/12/2026 é o 4º do Advento, Ano B", () => {
    const dia = diaLiturgico("2026-12-19");
    expect([dia.data, dia.tempo, dia.ano, dia.cor, tituloDoDia(dia)])
      .toEqual(["2026-12-20", "advento", "B", "roxo", "4º Domingo do Advento, Ano B"]);
  });
  it("Gaudete e Laetare são rosa", () => {
    expect(diaLiturgico("2026-12-13").cor).toBe("rosa");
    expect(diaLiturgico("2027-03-07")).toMatchObject({ nome: "4º Domingo da Quaresma", cor: "rosa" });
  });
  it("conta os domingos do Tempo Comum antes e depois da Páscoa", () => {
    expect(diaLiturgico("2026-07-05").nome).toBe("14º Domingo do Tempo Comum");
    expect(diaLiturgico("2026-11-22").nome).toBe("Nosso Senhor Jesus Cristo, Rei do Universo");
    expect(diaLiturgico("2027-01-17").nome).toBe("2º Domingo do Tempo Comum");
    // Epifania em 7/1/2024: Batismo na segunda, e 14/1 já é o 2º domingo.
    expect(diaLiturgico("2024-01-14").nome).toBe("2º Domingo do Tempo Comum");
  });
  it("reconhece Natal, Ramos, Páscoa e Pentecostes", () => {
    expect(diaLiturgico("2026-12-25").nome).toBe("Natal do Senhor");
    expect(diaLiturgico("2026-12-27").nome).toBe("Sagrada Família");
    expect(diaLiturgico("2027-03-21")).toMatchObject({ tempo: "semana santa", cor: "vermelho" });
    expect(diaLiturgico("2027-03-28").nome).toBe("Domingo de Páscoa");
    expect(diaLiturgico("2027-05-16")).toMatchObject({ nome: "Pentecostes", cor: "vermelho", ano: "B" });
  });
});
