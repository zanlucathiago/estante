/** Teoria mínima para cifras: transpor acordes e extrair a nota do baixo. */

const SEMITONS: Readonly<Record<string, number>> = {
  C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6,
  G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11, Cb: 11, "E#": 5, "B#": 0, Fb: 4,
};
const COM_SUSTENIDO = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const COM_BEMOL = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
export const TONS_MAIORES = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
export const TONS_MENORES = ["Cm", "C#m", "Dm", "Ebm", "Em", "Fm", "F#m", "Gm", "G#m", "Am", "Bbm", "Bm"];
const TONS_COM_BEMOL = new Set([
  "F", "Bb", "Eb", "Ab", "Db", "Gb", "Dm", "Gm", "Cm", "Fm", "Bbm", "Ebm",
]);
// O baixo só conta como nota quando fecha o acorde: em "C7/9" o "/9" é extensão.
const ACORDE = /^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/;

export function ehMenor(tom: string): boolean {
  return tom.endsWith("m");
}

export function semitomDe(nota: string): number {
  const semitom = SEMITONS[nota];
  if (semitom === undefined) {
    throw new Error(`Nota inválida: "${nota}". Esperado A-G com # ou b opcional.`);
  }
  return semitom;
}

function notaEm(semitom: number, usaBemol: boolean): string {
  const escala = usaBemol ? COM_BEMOL : COM_SUSTENIDO;
  return escala[((semitom % 12) + 12) % 12] ?? "C";
}

/** Nome usual do tom após subir `passos` semitons. Ex.: `transporTom("Em", 1)` → `"Fm"`. */
export function transporTom(tom: string, passos: number): string {
  const tonica = semitomDe(tom.replace(/m$/, ""));
  const nomes = ehMenor(tom) ? TONS_MENORES : TONS_MAIORES;
  return nomes[(((tonica + passos) % 12) + 12) % 12] ?? tom;
}

/** Menor distância em semitons (-5 a 6). Ex.: `distancia("G", "F")` → `-2`. */
export function distancia(origem: string, destino: string): number {
  const de = semitomDe(origem.replace(/m$/, ""));
  const para = semitomDe(destino.replace(/m$/, ""));
  const subida = (para - de + 12) % 12;
  return subida > 6 ? subida - 12 : subida;
}

/** Transpõe um acorde com a grafia do tom final. Ex.: `transporAcorde("D/F#", -2, "F")` → `"C/E"`. */
export function transporAcorde(acorde: string, passos: number, tomFinal: string): string {
  const partes = ACORDE.exec(acorde);
  if (passos === 0 || !partes?.[1]) return acorde;
  const usaBemol = TONS_COM_BEMOL.has(tomFinal);
  const mover = (nota: string): string => notaEm(semitomDe(nota) + passos, usaBemol);
  const baixo = partes[3] ? `/${mover(partes[3])}` : "";
  return `${mover(partes[1])}${partes[2] ?? ""}${baixo}`;
}

export interface PartesDoAcorde { fundamental: string; tipo: string; baixo: string }

/** Separa a cifra; `undefined` se não for acorde. Ex.: `partesDoAcorde("Dm7/C")` → D, m7, C. */
export function partesDoAcorde(acorde: string): PartesDoAcorde | undefined {
  const [, fundamental, tipo = "", baixo] = ACORDE.exec(acorde) ?? [];
  return fundamental ? { fundamental, tipo, baixo: baixo ?? fundamental } : undefined;
}

/** Nota que o baixista toca. Ex.: `notaDoBaixo("D7/F#")` → `"F#"`. */
export function notaDoBaixo(acorde: string): string {
  return partesDoAcorde(acorde)?.baixo ?? acorde;
}
