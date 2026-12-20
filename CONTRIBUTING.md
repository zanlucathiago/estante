# Como contribuir

Obrigado por ajudar quem toca e canta na missa. Toda contribuição é bem-vinda: correção de cifra, canto novo, melhoria no app ou na documentação.

## Cantos: só com direito de publicar

Este repositório é público. Só entram em `acervo/publico/` cantos:

- em **domínio público** (autor falecido há mais de 70 anos, como hinos e cantos gregorianos antigos), ou
- com **autorização escrita** do autor ou da editora, citada no campo `{meta: fonte ...}`.

Cantos atuais de hinários e editoras **não** podem entrar, mesmo que circulem na internet ([Lei 9.610/98](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm), arts. 29 e 46). Para uso pessoal, guarde-os em `acervo/privado/`, que o git ignora. Detalhes em [docs/04-acervo-e-direitos.md](docs/04-acervo-e-direitos.md).

Pull request com canto protegido será fechado, para proteger o projeto e quem o usa.

## Como adicionar um canto

1. Crie `acervo/publico/nome-do-canto.cho` no [formato do acervo](docs/04-acervo-e-direitos.md#formato).
2. Informe a fonte (`{meta: fonte ...}`) e, se a cifra for sua, marque `{meta: situacao conferir}` até alguém revisar.
3. Rode `npm test`: um teste lê todo o acervo e aponta erro de formato.

## Código

    npm install
    npm run dev      # app em http://localhost:5173
    npm test         # verificação de tipos e testes

- TypeScript com uma só dependência de produção, a [abcjs](https://github.com/paulrosen/abcjs) (MIT), para desenhar partitura. Prefira funções pequenas, nomes em português e explícitos.
- Toda função nova ganha teste; correção de bug ganha teste que a reproduz.
- Comente o **porquê**, não o quê.
- O modo missa nunca pode depender de internet nem tocar som: ele é usado durante a celebração.

## Pull request

1. Faça um fork e crie um branch.
2. Garanta `npm test` passando.
3. Descreva o que mudou e por quê. Para cantos, diga a fonte e por que pode ser publicado.

Dúvidas e ideias: abra uma [issue](../../issues).
