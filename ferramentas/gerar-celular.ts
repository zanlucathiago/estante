// Uso: npm run celular [-- id-da-missa]
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build, type Rolldown } from "vite";
import { juntarEmUmArquivo, missaMaisRecente, paraPdf, type FormatoDoPdf } from "./arquivo-unico.ts";

// Dentro de /privado/ (fora do git): o arquivo leva letras protegidas embutidas.
const DESTINO = resolve("privado/celular");
const CHROME = process.env["CHROME"] ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

async function montarHtml(): Promise<string> {
  // Áudio e partitura embutidos: o arquivo único abre sem servidor.
  const resultado = await build({ logLevel: "warn", build: { write: false, assetsInlineLimit: () => true } });
  const { output } = (Array.isArray(resultado) ? resultado[0] : resultado) as Rolldown.RolldownOutput;
  const texto = (extensao: string): string => output
    .filter((arquivo) => arquivo.fileName.endsWith(extensao))
    .map((arquivo) => (arquivo.type === "chunk" ? arquivo.code : String(arquivo.source)))
    .join("\n");
  return juntarEmUmArquivo({ html: texto(".html"), js: texto(".js"), css: texto(".css") });
}

function imprimirPdf(html: string, missa: string, formato: FormatoDoPdf, nome: string): void {
  const pasta = mkdtempSync(join(tmpdir(), "missa-"));
  try {
    const pagina = join(pasta, "missa.html");
    writeFileSync(pagina, paraPdf(html, formato));
    execFileSync(CHROME, ["--headless", "--no-pdf-header-footer", `--user-data-dir=${join(pasta, "perfil")}`,
      `--print-to-pdf=${join(DESTINO, nome)}`, `${pathToFileURL(pagina).href}#/missa/${missa}`],
    { stdio: "pipe", timeout: 60_000 });
  } finally {
    rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

// Roteiros pessoais ficam em missas/privado/, fora do git.
const roteiros = [...readdirSync("missas"), ...readdirSync("missas/privado")];
const missa = process.argv[2] ?? missaMaisRecente(roteiros);
if (!roteiros.includes(`${missa}.json`)) {
  throw new Error(`Missa "${missa}" não existe; esperado o nome de um arquivo de missas/ sem .json.`);
}
const html = await montarHtml();
mkdirSync(DESTINO, { recursive: true });
writeFileSync(join(DESTINO, "missa.html"), html);
imprimirPdf(html, missa, "celular", "missa.pdf");
imprimirPdf(html, missa, "a4", "missa-a4.pdf");
console.log(`Pronto (${missa}): missa.html, missa.pdf e missa-a4.pdf em privado/celular/`);
