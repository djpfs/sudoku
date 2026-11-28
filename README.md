# Sudoku

Sudoku em Nuxt 4 e Tailwind CSS, instalável como PWA, mobile first e 100% offline. Sem anúncios.

<div style="width: 100%; display: flex; justify-content: center;">
  <img src="./docs/img/home.png" alt="Início" width="320px" style="margin-right: 10px" />
  <img src="./docs/img/game.png" alt="Jogo" width="320px" style="margin-left: 10px"/>
</div>

## Recursos

- Tabuleiros gerados no próprio aparelho, sempre com solução única
- Seis níveis: Fácil, Médio e Difícil liberados desde o início; Especialista (5 vitórias no Difícil), Mestre (10 no Especialista) e Extremo (14 no Mestre)
- Pontuação por jogada com bônus de velocidade, combos de linha/coluna/bloco e bônus de conclusão
- Cronômetro com pausa automática ao sair do app
- Desfazer, apagar, anotações, dicas inteligentes que explicam a técnica, inserir mesmo número (toque e segure)
- Limite de 3 erros com segunda chance, verificação automática, destaque de duplicados, áreas e números idênticos
- Desafios diários com calendário e troféu mensal
- Histórico de partidas, estatísticas por nível e prêmios
- Temas claro, sépia e escuro, ou automático pelo sistema, com controle de brilho
- Sons, vibração, animações e manter a tela acesa durante a partida

## Desenvolvimento

```bash
yarn install
yarn dev
```

## Produção

```bash
yarn build
```

Gera um site estático em `.output/public` com service worker e manifest. Publique em qualquer hospedagem estática (Vercel, Netlify, GitHub Pages). Para testar localmente:

```bash
yarn preview
```
