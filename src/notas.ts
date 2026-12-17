import { partesDoAcorde, semitomDe } from "./acorde";

// Números MIDI: 60 é o dó central. Grave o bastante para soar como base e
// agudo o bastante para o alto-falante de um celular reproduzir.
const OITAVA_DO_BAIXO = 48;
const OITAVA_DO_ACORDE = 60;
const NOTA_COM_OITAVA = /^([A-G][#b]?)([1-6])$/;

/** Altura de uma nota escrita com oitava. Ex.: `lerNota("B3")` → `59`. */
export function lerNota(nota: string): number {
  const [, nome, oitava] = NOTA_COM_OITAVA.exec(nota) ?? [];
  if (!nome || !oitava) throw new Error(`Nota inválida: "${nota}". Esperado A-G, # ou b opcional e oitava de 1 a 6, como B3.`);
  // Cb e B# mudam de nome sem mudar de oitava na escrita.
  const virada = nome === "Cb" ? -12 : nome === "B#" ? 12 : 0;
  return 12 * (Number(oitava) + 1) + semitomDe(nome) + virada;
}

function terca(tipo: string): number {
  if (/sus2/.test(tipo)) return 2;
  if (/sus|^7?4/.test(tipo)) return 5;
  return /^(m(?!aj)|dim|°|º)/.test(tipo) ? 3 : 4;
}

function quinta(tipo: string): number {
  if (/dim|°|º|b5|5-/.test(tipo)) return 6;
  return /aug|\+|#5/.test(tipo) ? 8 : 7;
}

function acrescimos(tipo: string): number[] {
  if (/^(dim|°|º)7?/.test(tipo)) return tipo.includes("7") ? [9] : [];
  const maior = /7M|maj7|M7|7\+/.test(tipo);
  const setima = maior ? [11] : /7/.test(tipo) ? [10] : [];
  return [...setima, ...(/6/.test(tipo) ? [9] : []), ...(/(?<![b#])9/.test(tipo) ? [2] : [])];
}

/** Notas que soam: baixo e acorde fechado. Ex.: `notasDoAcorde("D/F#")` → `[54, 62, 66, 69]`. */
export function notasDoAcorde(acorde: string): number[] {
  const partes = partesDoAcorde(acorde);
  if (!partes) return [];
  const fundamental = semitomDe(partes.fundamental);
  const { tipo } = partes;
  const intervalos = [0, terca(tipo), quinta(tipo), ...acrescimos(tipo)];
  const altas = intervalos.map((passo) => OITAVA_DO_ACORDE + ((fundamental + passo) % 12));
  return [OITAVA_DO_BAIXO + semitomDe(partes.baixo), ...altas.sort((a, b) => a - b)];
}
