# Reino Arcano

## Publicar no GitHub Pages
1. Envie todo o conteúdo desta pasta para a raiz do repositório (o `index.html` fica na raiz).
2. No GitHub: Settings > Pages > Source: "Deploy from a branch", branch `main`, pasta `/ (root)`.
3. Abra o endereço que o GitHub mostrar.

## Instalar no celular
- Android (Chrome): menu > "Instalar app" ou "Adicionar à tela inicial".
- iPhone (Safari): Compartilhar > "Adicionar à Tela de Início".
Depois da primeira abertura completa, o jogo funciona sem internet.

## Gerar o APK (Android)
1. Publique o site no GitHub Pages e confira se ele abre.
2. Acesse https://www.pwabuilder.com e cole o endereço do site.
3. Escolha "Package for stores" > Android e baixe o pacote.
4. Renomeie o arquivo `.apk` para `reino-arcano.apk` e envie para a raiz do repositório.
5. O botão "Baixar APK" aparece sozinho na tela inicial.

Guarde a chave de assinatura que vem no pacote: ela é necessária para atualizar o app. Não envie a chave para o repositório.
O APK abre o site dentro de um app. Se aparecer a barra de endereço, siga as instruções sobre `assetlinks.json` que vêm no pacote.

## Onde mexer
- `dados.js`: criaturas, pontos, cartas e fases.
- `regras.js`: movimentos e efeitos.
- `ia.js`: computador.
- `tela.js`: telas e animações.
- `estilo.css`: visual.
- Imagens de personagens ficam na raiz, com o nome da criatura (por exemplo, `leao.webp`).

Ao publicar uma versão nova, mude `VERSAO` em `sw.js`.
