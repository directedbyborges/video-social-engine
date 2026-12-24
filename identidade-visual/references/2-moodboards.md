# Etapa 2: moodboards

Três direções que respondem aos mesmos requisitos de jeitos realmente diferentes. Se trocar as cores de uma faz ela virar a outra, são a mesma direção.

## Definir as direções antes de buscar imagem

Para cada uma, escreva: **nome** (2 ou 3 palavras), **tese** (uma frase ligada à pesquisa), **território** (época, lugar, material, movimento), **o que arrisca**. Uma mais próxima do código do setor, uma no espaço livre do mapa e uma nascida do detalhe único da história costuma dar bom contraste.

## Buscar referências

De 8 a 12 imagens por direção, misturando assuntos: marca e logo, tipografia, embalagem ou impresso, fotografia, textura e material, arquitetura ou objeto, cor. Só foto de produto do setor vira catálogo, não moodboard.

Use o que estiver disponível, nesta ordem:

1. Imagens ou pasta do Pinterest que o usuário mandar.
2. **Pinterest, Behance** e sites de imagem, pelo navegador ou por requisição, se a rede permitir. O Pinterest mostra pouco sem login. Behance e Unsplash recusam acesso automático (403/401); não insista. Se travar, passe ao usuário 3 termos de busca prontos por direção e siga com as outras fontes.
3. **Bancos de imagem conectados** (Magnific/Freepik `stock_search`, Unsplash, Canva, Adobe Stock). A busca e a prévia costumam ser grátis; baixar o original pode cobrar.
4. **Geração de imagem** só para preencher lacuna, identificada como gerada.

Busque em inglês, com termos concretos: "letterpress label serif 1920s" rende mais que "elegant vintage".

Baixe para `refs/<direcao>/`, olhe cada imagem e descarte as fracas ou com marca-d'água pesada. Registre a origem em `refs/fontes.csv` (arquivo, url, autor, licença). Imagem de terceiros é referência interna de moodboard: não entra em logo, manual nem aplicação final.

## Montar o documento

Copie `assets/deck.css` e `assets/gabarito.html` para `moodboards/`. Ordem das pranchas:

1. Capa.
2. O que descobrimos: 3 achados que mudam o projeto.
3. Mapa do setor: o que repetem × espaço livre.
4. Requisitos: atributos com limite, precisa, evitar.
5. Para cada direção, **duas pranchas**:
   - **Mosaico**: imagens em tamanhos variados, paleta (4 a 6 cores tiradas das imagens) e amostra de tipografia com o nome da marca.
   - **Análise objetiva**: tese, o que ela diz da marca, forma/cor/tipo que ela leva ao logo, ponto forte, risco.
6. Comparativo: as três lado a lado contra os requisitos, com a recomendação.

```bash
node scripts/render.js moodboards/moodboards.html moodboards/saida --pdf <marca>-moodboards.pdf
```

Abra os PNGs e corrija até a auditoria passar.

## Aprovação 1

Envie o PDF e pergunte qual direção segue. Peça também o que manter e o que tirar. Misturar direções pode: escolha a dominante e o que ela pega da outra. "A mais a B mais a C" sem dominante não é direção; proponha uma leitura e confirme.

Grave a escolha e os comentários em `projeto.json`.
