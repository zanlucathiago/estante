// Uso: npm run android. Gera privado/android/estante.apk com os cantos deste computador.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";

const SDK = process.env["ANDROID_HOME"] ?? join(homedir(), "Library/Android/sdk");
const PLATAFORMA = join(SDK, "platforms/android-36/android.jar");
const CHAVE = join(homedir(), ".android/debug.keystore");
// Dentro de /privado/ (fora do git): o APK leva letras protegidas.
const DESTINO = resolve("privado/android/estante.apk");

/** Build-tools mais novo instalado. Ex.: `["35.0.0", "36.1.0"]` → `"36.1.0"`. */
function ferramenta(nome: string): string {
  const versoes = readdirSync(join(SDK, "build-tools")).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const ultima = versoes.at(-1);
  if (!ultima) throw new Error(`Nenhum build-tools em ${SDK}; instale pelo Android Studio (SDK Manager).`);
  return join(SDK, "build-tools", ultima, nome);
}

function rodar(programa: string, args: readonly string[]): void {
  execFileSync(programa, args, { stdio: ["ignore", "ignore", "inherit"] });
}

function compilar(obra: string): void {
  const classes = join(obra, "classes");
  const fontes = execFileSync("find", ["android/src", "-name", "*.java"], { encoding: "utf8" }).trim().split("\n");
  rodar("javac", ["-source", "11", "-target", "11", "-Xlint:-options", "-classpath", PLATAFORMA, "-d", classes, ...fontes]);
  const arquivos = execFileSync("find", [classes, "-name", "*.class"], { encoding: "utf8" }).trim().split("\n");
  rodar(ferramenta("d8"), ["--lib", PLATAFORMA, "--min-api", "26", "--output", obra, ...arquivos]);
}

function empacotar(obra: string): void {
  const recursos = join(obra, "recursos.zip");
  const assets = join(obra, "assets");
  mkdirSync(assets);
  cpSync("privado/celular/missa.html", join(assets, "index.html"));
  rodar(ferramenta("aapt2"), ["compile", "--dir", "android/res", "-o", recursos]);
  const cru = join(obra, "cru.apk");
  rodar(ferramenta("aapt2"), ["link", "-o", cru, "-I", PLATAFORMA, "--manifest", "android/AndroidManifest.xml", "-A", assets, recursos]);
  rodar("zip", ["-qj", cru, join(obra, "classes.dex")]);
  const alinhado = join(obra, "alinhado.apk");
  rodar(ferramenta("zipalign"), ["-f", "-p", "4", cru, alinhado]);
  mkdirSync(resolve("privado/android"), { recursive: true });
  // Chave de depuração do Android Studio: serve para instalar direto, não para loja.
  rodar(ferramenta("apksigner"), ["sign", "--v4-signing-enabled", "false", "--ks", CHAVE, "--ks-pass", "pass:android", "--out", DESTINO, alinhado]);
}

if (!existsSync("privado/celular/missa.html")) throw new Error("Falta privado/celular/missa.html; rode antes: npm run celular");
if (!existsSync(CHAVE)) throw new Error(`Falta ${CHAVE}; abra o Android Studio uma vez para criá-la.`);
const obra = mkdtempSync(join(tmpdir(), "estante-"));
try {
  compilar(obra);
  empacotar(obra);
  console.log(`Pronto: ${DESTINO}`);
} finally {
  rmSync(obra, { recursive: true, force: true });
}
