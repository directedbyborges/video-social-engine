# Etapa 3: geração de alternativas

Três identidades completas dentro do moodboard aprovado. Mesmo universo, soluções diferentes.

## Garantir variedade

- **A: símbolo + tipografia.** O ícone funciona sozinho.
- **B: só tipografia.** A ideia mora nas letras (corte, ligação, proporção, uma letra redesenhada).
- **C: monograma, emblema ou sistema.** Iniciais, selo ou uma forma que vira padrão.

Mude a distribuição se o projeto pedir (nome longo, uso forte como ícone de app), mantendo três construções diferentes.

## Do rascunho ao vetor

1. Liste de 8 a 10 ideias em uma linha cada, juntando dois elementos da pesquisa (ex.: "S de Serra + curva de nível"). A primeira ideia costuma ser a de todo mundo.
2. Desenhe em SVG as 5 ou 6 melhores, em preto. Cor cedo demais esconde forma ruim.
3. Renderize lado a lado, olhe e corte para 3 com o `references/revisor.md`.
4. Só então cor, versões e aplicações.

### Tipografia

```bash
python3 scripts/fontes.py "Familia" --pesos 400,700 --saida fontes/
python3 scripts/letreiro.py --fonte fontes/Familia/Familia-700.ttf --texto "Serra" --tracking -10 --saida alternativas/a/tipografia.svg
```

O letreiro sai com um `<path>` por letra (`id="l0-S"`), pronto para mexer. Fonte pura digitada raramente é logo: ajuste espaçamento ótico, corte, una ou redesenhe pelo menos uma letra com motivo. Confira acentos e cedilha. Escolha fontes com licença comercial; as do Google Fonts têm.

### Desenho do símbolo

- Geometria com intenção: grade, círculos e ângulos repetidos (15°, 30°, 45°), espessuras iguais, poucos nós. Calcule coordenadas; não chute.
- Compensação ótica: círculo e ponta passam um pouco da linha; triângulo centraliza pela massa, não pela caixa.
- Vazados de verdade (`fill-rule="evenodd"`), nunca forma branca por cima: em uma cor ou fundo escuro isso quebra.
- Sem `<text>`, `<image>`, sombra, filtro ou degradê no arquivo mestre.
- Símbolo e letra dividem alguma coisa: espessura, raio, ângulo ou terminação.

### Arquivos mestres e versões

Use marcadores de cor nos SVGs: `fill="{{c1}}"`, `fill="{{c2}}"`. Em `alternativas/a/logo.json`:

```json
{
  "marca": "serra",
  "versoes": {"principal": "principal.svg", "horizontal": "horizontal.svg", "simbolo": "simbolo.svg", "tipografia": "tipografia.svg"},
  "favicon": "simbolo",
  "variantes": {
    "positiva": {"c1": "#1F3D2B", "c2": "#E2703A", "fundo": "#FFFFFF"},
    "negativa": {"c1": "#F4F1EA", "c2": "#E2703A", "fundo": "#1F3D2B"}
  }
}
```

Alternativa só tipográfica não precisa de `simbolo`; o favicon pode ser uma letra. As versões mono preta e mono branca saem sozinhas. Se uma parte colorida some em uma cor, o script acusa: faça um vazado ou desenhe um mestre próprio e aponte em `"mono": {"simbolo": "simbolo-mono.svg"}`.

```bash
node scripts/logo_kit.js alternativas/a/logo.json alternativas/a/logo
```

Abra a `folha-de-teste.png`: versões nos fundos, 16 a 64 px, desfocado e em uma cor. Se o símbolo some em 24 px ou vira mancha no desfoque, simplifique.

### Cor

```bash
python3 scripts/cores.py alternativas/a/cores.json --saida alternativas/a/cores
```

Papéis claros (dominante, apoio, destaque, neutros) e proporção de uso. Compare com o mapa do setor. Texto precisa de contraste 4,5:1.

## Aplicações

Mínimo de 5 por alternativa, escolhidas pelo uso real da marca (requisitos), entre: fachada, cartão, embalagem, uniforme, sacola, veículo, ícone de app, perfil e 3 posts de Instagram, papelaria, cardápio, site.

- **Planas e digitais** (post, cartão, app, site): em HTML/CSS com os SVGs. Ficam exatas.
- **Fotográficas**: ferramenta de mockup conectada (Magnific `mockups_generate`, Brave Lab, Canva, Adobe) recebendo o PNG do logo pronto. Informe o custo antes. Confira letra por letra: se o logo saiu deformado, refaça ou aplique o PNG por cima da cena vazia. O arquivo gerado no Magnific vem de `pikaso.cdnpk.net`: se a rede bloquear, siga com cenas em SVG e peça a liberação no fim.
- **Sem ferramenta de mockup**: monte cenas em CSS/SVG (perspectiva, sombra, material). Honesto e limpo vale mais que foto falsa.

Repita as mesmas 5 aplicações nas três, para comparar a marca e não o mockup. Inclua a primeira dobra de um site com texto real da marca.

## Documento

Copie `deck.css` e `gabarito.html` para `alternativas/`. Para cada alternativa, defina as variáveis de cor e fonte na `section` e siga:

1. Abertura: logo grande, sozinho.
2. Ideia: de onde veio, em até 40 palavras, com o desenho que explica.
3. Anatomia: o que é ícone, o que é tipografia, como foi construído. Diga com todas as letras se é só tipografia ou só ícone.
4. Versões e redução.
5. Cores e tipografia.
6. Aplicações (2 ou 3 pranchas).
7. Preview do site.

Abra com uma prancha lembrando o moodboard escolhido e os requisitos. Feche com o comparativo do revisor e a recomendação.

Passe o `references/revisor.md` no documento renderizado antes de enviar.

## Aprovação 2

Envie o PDF e pergunte qual segue e o que ajustar. Se nenhuma servir, descubra o que incomoda (forma, cor, letra ou ideia) antes de redesenhar; se for a ideia, talvez o moodboard precise voltar.
