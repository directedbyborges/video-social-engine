# Etapa 4: refino e entrega

## Refino

1. Liste os pedidos do cliente nas palavras dele em `projeto.json`, com a mudança concreta que cada um vira.
2. Trabalhe em `final/`, copiando a alternativa escolhida.
3. Mostre antes e depois lado a lado, com 2 variações quando o pedido for aberto ("mais leve").
4. Se um pedido prejudica a marca, faça e mostre junto a opção que você defende, dizendo o porquê em uma linha.
5. Passe a folha de teste e o `revisor.md` de novo.

**Aprovação 3**: confirme que o logo está fechado e peça o link da pasta do Drive. Só então monte o pacote, porque tudo deriva do logo.

## O pacote

```
entrega/<Marca> - Identidade Visual/
├── 00_LEIA-ME.txt            o que é cada pasta e qual arquivo usar quando
├── 01_Logo/                  saída do logo_kit.js (SVG, PNG, PDF, Favicon)
├── 02_Apresentacao/          PDF da apresentação do logo
├── 03_Manual-de-Marca/       PDF do manual
├── 04_Tipografia/            TTF + licença, ou ONDE-BAIXAR.txt
├── 05_Cores/                 .ase, .css, tabela
├── 06_Aplicacoes/            mockups e artes em PNG
├── 07_Redes-Sociais/         avatar 1080, capa, 3 posts modelo, destaques
├── 08_Preview-Site/          index.html + prints desktop e celular
└── 09_Pesquisa-e-Processo/   pesquisa, moodboards, alternativas
```

Gere tudo por um script só (`final/montar.sh`): mudou o logo ou uma cor, roda de novo e nenhuma peça fica com a versão antiga.

**Apresentação** vende a ideia: contexto, conceito, logo, aplicações. De 10 a 15 pranchas.

**Manual** ensina a usar: conceito em uma prancha; versões e quando usar cada uma; área de proteção medida por um elemento do próprio logo; tamanho mínimo em px e mm (o que passou na folha de teste); cores com códigos e proporção; tipografia com hierarquia e substituta de sistema; fundos permitidos; usos errados desenhados; grafismos, ícones e estilo de foto; aplicações; tom de voz se a pesquisa sustentar.

**Tipografia**: com licença aberta (OFL, Apache), envie os TTFs e a licença. Fonte paga não se redistribui: escreva em `ONDE-BAIXAR.txt` nome, pesos, link oficial, tipo de licença e uma alternativa gratuita. Se a fonte veio de um logo antigo e você não tem certeza, diga "parece ser X" e liste as candidatas.

**Cores**: o CMYK gerado é conversão matemática; peça prova de cor antes de imprimir. Não invente código Pantone: indique que deve ser escolhido na escala física.

**Preview de site**: uma página responsiva em um `index.html` só, com fontes e imagens embutidas, seções de verdade para aquele negócio e textos vindos da pesquisa. Sem depoimento, número ou selo inventado; o que faltar fica entre colchetes. Se existir uma skill de design de interface, use junto. Tire prints em 1440 e 390 px.

## Conferir e enviar

```bash
python3 scripts/pacote.py "entrega/<Marca> - Identidade Visual"
```

O script aponta pasta vazia, arquivo faltando e SVG com texto não convertido; gera o zip ao lado e `envio.json` com cada arquivo, sua subpasta, tipo e hash.

No Drive:

1. Tire o ID do link da pasta e confira nome e permissão de escrita antes de enviar.
2. Se já houver uma pasta com o mesmo nome, pergunte; não sobrescreva.
3. Crie a pasta do projeto e as subpastas, guardando os IDs. Envie os arquivos na ordem do `envio.json`, sem converter para formato Google. Se a ferramenta aceitar referência de arquivo, use o campo `referencia` em vez de colar o conteúdo.
4. Liste o que chegou e compare a contagem com o `envio.json`.
5. Não altere o compartilhamento da pasta sem pedido.

Arquivo grande demais para o conector: envie o zip direto ao usuário e diga quais itens ficaram fora do Drive. Sem conector do Drive, entregue o zip.

Feche com o link da pasta, o que ficou de fora e os cuidados que sobram: busca de registro no INPI, prova de impressão e compra de fonte paga, se houver.
