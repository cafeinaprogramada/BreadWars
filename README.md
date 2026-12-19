# BreadWars

**Duelo nas Nuvens** é um jogo de artilharia tática por turnos para uma pessoa. Monte seu esquadrão de pães guerreiros e enfrente os bots nas Ilhas Sakura. Para vencer, elimine a equipe vermelha. Se ninguém sobreviver, a partida termina empatada.

## Jogar

Baixe o [ZIP da branch main](https://github.com/cafeinaprogramada/BreadWars/archive/refs/heads/main.zip), extraia a pasta inteira e abra **index.html** em um navegador de desktop atualizado. Funciona offline, sem instalação ou servidor. Mantenha as pastas ao lado do HTML.

1. Escolha a formação de 1 × 1 a 4 × 4 e um dos três níveis dos bots.
2. Clique no retrato para trocar o nome, a cor e o acessório. As setas mudam a ordem de atuação e a posição inicial. Os dois times têm o mesmo número de integrantes. As preferências ficam no navegador quando o armazenamento local está disponível.
3. Clique em **Batalhar**. O lado azul começa. Mova-se se quiser, escolha uma ação e ataque quando estiver no chão. Depois de resolvidas as explosões e quedas, o outro time joga.
4. No final, escolha **Revanche** para restaurar a arena ou volte à formação.

## Controles

| Entrada | Ação |
| --- | --- |
| A / D, W, Q | Andar, pular e virar. Andar e pular dividem o limite de movimento. |
| Mouse | Apontar. A granada ajusta a força e a elevação para o ponto indicado, dentro dos limites físicos. |
| Botão direito | Fixar ou liberar a mira. Durante a carga, cancela o disparo. |
| Clique esquerdo ou Espaço | Toque para atacar com o ajuste atual. Segure e solte para dosar a força da granada desde o mínimo. |
| ↑ ↓, ← →, roda do mouse | Ajustar ângulo e potência. Segure Shift para ajustes finos. |
| R, F | Alternar arco baixo ou alto e escolher pavio de 1 a 4 segundos. |
| 1, 2, 3, 4 | Granada, rifle, chute ou passar o turno imediatamente. |
| Esc | Pausa ou retorno. A janela de ajuda também pausa a simulação. |

Em telas sensíveis ao toque, use o aparelho na horizontal. Toque na arena para mirar e use o botão de ataque para confirmar. A interface prioriza mouse e teclado.

## Combate

- **Granada** — A linha pontilhada simula vento, obstáculos e ricochetes. O contato com um personagem antecipa a explosão. O círculo indica o raio do dano, que diminui com a distância. A explosão escava a ilha e pode atingir aliados.
- **Rifle** — O primeiro alvo na linha recebe 32 de dano no corpo ou 50 na cabeça. Cobertura bloqueia o tiro e sofre uma pequena perfuração.
- **Chute** — Causa 19 de dano e um grande empurrão a curta distância. Cair na água ou sair pelos lados elimina o combatente independentemente da vida.
- **Cenário** — A grama e a rocha têm colisão. O portal, as bandeiras e o castelo são decorativos. A ilha central cria cobertura e pode servir de ponto de tiro após um salto.
- **Bots** — Avaliam adversários, custo de acertar aliados, trajetórias, terreno, distância e oportunidades de eliminação. A dificuldade altera a margem de erro e a escolha entre ações. Não há adversários humanos ou serviços online.

## Desenvolvimento

Os scripts clássicos são carregados em ordem para que o jogo rode também a partir do disco. A simulação usa passos fixos de 1/120 s. A camada visual pode ser substituída sem mudar as regras.

| Caminho | Responsabilidade |
| --- | --- |
| `src/game.js` | Regras, turnos, mapa de colisão, movimento, projéteis e IA. A prévia e o disparo usam o mesmo integrador. |
| `src/art.js` | Personagens modulares, acessórios e desenho do relevo a partir da máscara de colisão. |
| `src/render.js` | Cena, sobreposição de vida, mira, dano e câmera. |
| `src/effects.js` | Partículas PixiJS, alternativa Canvas 2D e sons sintetizados com Web Audio. |
| `src/app.js` | Preparação, preferências locais, controles, menus e ciclo de atualização. |
| `index.html`, `style.css` | Interface em português e adaptação da tela de referência de 1440 × 810. |
| `assets/`, `vendor/` | Fundo ilustrado, biblioteca e fontes locais. |
| `tests/game.test.cjs` | Testes de física, dano, turnos, vitória e partidas automatizadas. |

Para testar com Node.js 20 ou superior, execute na raiz do repositório.

```sh
node --test tests/game.test.cjs
```

Para ajustar o cenário, comece por `surface`, `slots` e `Ground` em `src/game.js`. Mantenha os pontos de surgimento sobre terreno sólido. A camada visual é refeita quando muda a versão do terreno.

## Recursos

Arte de fundo criada para o projeto com geração de imagem. Personagens, ícones, relevo e efeitos são desenhados por código. PixiJS 7.4.3 é distribuído sob a licença MIT. Lilita One e Nunito usam a SIL Open Font License. Os textos das licenças acompanham os arquivos em `vendor/`.

