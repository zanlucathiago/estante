# Estante

**Cantos e cifras para quem toca e canta na missa.** Abre a missa do dia, avança canto a canto com um toque, troca o tom na hora e funciona sem internet.

Site: [estante.thiagozanluca.com](https://estante.thiagozanluca.com)

## O que faz

- **Modo missa:** tela cheia, um momento por vez. Um botão (ou Espaço, ou pedal Bluetooth) rola a letra e, no fim, passa ao próximo canto. A tela não apaga.
- **Tom e instrumento:** transpõe a cifra, mostra o formato com capo no violão e só a nota do baixo para o baixista.
- **Ouvir para estudar:** toque num acorde para ouvi-lo. "Dar o tom" toca o acorde do tom e, quando a partitura informa, a primeira nota da voz. No modo missa nada soa.
- **Montar a missa:** escolha a data; o app mostra o dia litúrgico (tempo, Ano A/B/C, cor), sugere os momentos que a liturgia pede (sem Glória nos domingos do Advento e da Quaresma) e filtra os cantos que servem a cada momento. Fica guardado no aparelho e exporta em JSON.
- **Ouvir e ler música:** áudio e vídeo do canto, partitura em PDF ou imagem e melodia em ABC desenhada e tocada no tom escolhido.
- **Afinador:** violão, baixo de 4 e 5 cordas, cavaquinho e ukulele, pelo microfone, com notas de referência.
- **Estudar a missa:** cada parte, o sentido e a regra, com os números da IGMR.
- **Sem internet:** o site fica guardado no aparelho depois da primeira visita.
- **Papel:** imprime o roteiro inteiro, com cada canto no tom escolhido.
- **Fundamentado:** a documentação explica cada parte da missa e o que a Igreja pede de quem canta, com as fontes.

| Documento | Conteúdo |
|---|---|
| [A missa e seus cantos](docs/01-missa-e-cantos.md) | Cada parte da missa, o sentido e o papel do canto |
| [Normas para músicos](docs/02-normas-para-musicos.md) | O que a Igreja pede de quem toca e canta, com fontes |
| [Plano de estudo](docs/03-plano-de-estudo.md) | Rotina para quem está começando |
| [Acervo e direitos](docs/04-acervo-e-direitos.md) | Formato dos cantos e direitos autorais |

## Usar no seu computador

    npm install
    npm run dev

| No modo missa | Tecla |
|---|---|
| Avançar (rola a letra; no fim, vai ao próximo canto) | Espaço ou PageDown |
| Próximo / canto anterior direto | → / ← |
| Voltar a rolagem | PageUp |
| Tom acima / abaixo | + / - |
| Letra maior / menor | ] / [ |
| Sair | Esc |

### Seus cantos, só para você

O site público só traz cantos de domínio público. Cantos de hinários atuais têm direito autoral: guarde-os em `acervo/privado/`, que o git ignora, e os roteiros da sua paróquia em `missas/privado/`. Para levar ao aparelho:

    npm run celular    # privado/celular: missa.html, missa.pdf (celular) e missa-a4.pdf
    npm run android    # privado/android/estante.apk, app Android com seus cantos dentro

O APK não precisa de internet nem de loja. Passe para o Android (LocalSend, cabo com OpenMTP) e instale, permitindo "instalar apps desconhecidos". Para atualizar, gere e instale de novo. O app Android usa o SDK do Android Studio e Java 17.

Esses arquivos levam letras protegidas: use só no seu aparelho, não publique nem repasse.

## Contribuir

Veja [CONTRIBUTING.md](CONTRIBUTING.md). Cantos novos só se forem de domínio público ou autorizados.

## Licença

[MIT](LICENSE).
