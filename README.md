# Missão Código da Vida

**Projeto de Antônio Cauan**

Jogo educativo de Biologia sobre o caminho do DNA até a proteína. O aluno é um estagiário
num laboratório de genética e resolve casos usando as bases nitrogenadas: copia DNA,
monta RNA mensageiro, traduz códons em proteína e investiga mutações.

## Como jogar

Abra o `index.html` em qualquer navegador. Funciona no computador, no tablet e no celular,
sem instalar nada.

## As quatro estações

| Estação | O que o aluno faz | O que aprende |
| --- | --- | --- |
| 1. Replicação | Encaixa as bases complementares numa fita de DNA | Purinas e pirimidinas, pontes de hidrogênio, pareamento A–T e G–C, replicação semiconservativa |
| 2. Transcrição | Monta o RNA mensageiro a partir da fita molde | Diferenças entre DNA e RNA, uracila no lugar da timina |
| 3. Tradução | Escolhe o tRNA certo para cada códon | Códons, anticódons, códon de início e de parada, código degenerado |
| 4. Detetive de mutações | Acha a base trocada e diagnostica o efeito | Mutações silenciosa, de sentido trocado e sem sentido |

## A ideia principal: a forma ensina a regra

As peças têm o formato da molécula. Purinas (A e G) são peças altas, de dois anéis.
Pirimidinas (C, T e U) são peças baixas, de um anel. Os "dentinhos" são as pontes de
hidrogênio: 2 para A–T e A–U, 3 para G–C. Quando o par está certo, a soma das alturas é
sempre a mesma, e é por isso que a dupla hélice tem largura constante. Cada erro mostra o
motivo científico.

## Progressão e recompensas

- 12 missões, liberadas em sequência.
- De 1 a 3 estrelas por missão, pela precisão (3 estrelas = nenhum erro).
- Diário do cientista com 16 conceitos desbloqueáveis, que serve de resumo para estudar.

## Acessibilidade

- Cada base tem letra, cor e formato próprios (cores seguras para daltonismo).
- Jogável só pelo teclado: A, T, C, G e U para bases; 1 a 4 para tRNAs; L para liberar a proteína.
- Modo sem tempo, opção de letra grande e respeito à configuração de "reduzir movimento".
- Textos de feedback anunciados para leitores de tela.

## Conteúdo científico

Todo o conteúdo fica no arquivo `data.js`, para ser fácil de conferir. A tabela de códons é o
código genético padrão e foi checada códon por códon (64 códons).

Simplificações assumidas: o jogo não mostra promotores, íntrons nem o processamento do RNA,
e usa genes bem curtos. Isso é explicado ao aluno no próprio diário.

## Arquivos

- `index.html`: estrutura da página
- `style.css`: visual
- `data.js`: bases, código genético, diário e missões
- `game.js`: lógica do jogo

Feito com HTML, CSS e JavaScript puro, sem bibliotecas.
