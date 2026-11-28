# Sudoku

Jogue em [sudoku.mylinks.dev](https://sudoku.mylinks.dev).

Sudoku em Nuxt 4 e Tailwind CSS, instalável como PWA, mobile first e 100% offline. Sem anúncios.

<div style="width: 100%; display: flex; justify-content: center;">
  <img src="./docs/img/home.png" alt="Início" width="320px" style="margin-right: 10px" />
  <img src="./docs/img/game.png" alt="Jogo" width="320px" style="margin-left: 10px"/>
</div>

## Recursos

- Tabuleiros gerados no próprio aparelho (em segundo plano), sempre com solução única
- Dificuldade definida pelas técnicas que o tabuleiro exige, as mesmas do guia Como jogar
- Seis níveis: Fácil, Médio e Difícil liberados desde o início; Especialista (5 vitórias no Difícil), Mestre (10 no Especialista) e Extremo (14 no Mestre)
- Pontuação por jogada com bônus de velocidade, combos de linha/coluna/bloco e bônus de conclusão
- Cronômetro com pausa automática ao sair do app
- Desfazer, apagar, anotações, dicas inteligentes que explicam a técnica, inserir mesmo número (toque e segure)
- Limite de 3 erros com segunda chance, verificação automática, destaque de duplicados, áreas e números idênticos
- Desafios diários com calendário e troféu mensal, desafio semanal de nível Mestre com pontos em dobro
- Sequência de dias jogando com bônus de pontuação e dica extra
- Modo zen: sem cronômetro, sem pontuação e sem limite de erros
- Anotar tudo e destaque do número escolhido, com as células onde ele ainda pode entrar
- Gráficos de tempo, pontuação e atividade
- Compartilhar resultado como imagem, sem revelar o tabuleiro
- Login com Google opcional (Firebase) para salvar e sincronizar o progresso entre aparelhos
- Acessibilidade: contraste revisado, avisos para leitor de tela, números maiores e menos animações
- Histórico de partidas, estatísticas por nível e prêmios
- Temas claro, sépia e escuro, ou automático pelo sistema, com controle de brilho
- Sons, vibração, animações e manter a tela acesa durante a partida

## Login com Google (opcional)

Sem configuração, o app funciona normalmente e a opção de login fica escondida.

### Configuração automática

Com as CLIs `firebase` e `gcloud` logadas na sua conta, rode na raiz do projeto:

```bash
scripts/setup-firebase.sh [dominio-do-site] [id-do-projeto]
```

Sem argumentos, o domínio usado é `sudoku.mylinks.dev`. O script cria o projeto, o app Web, o Firestore com as regras de `firestore.rules`, autoriza o domínio e grava `firebase.config.json`. Falta só ativar o provedor Google no console (o script mostra o link) e fazer commit de `firebase.config.json`; não é preciso cadastrar variáveis na Vercel.

### Configuração manual

1. Crie um projeto em https://console.firebase.google.com (o plano gratuito é suficiente).
2. Em **Authentication > Sign-in method**, ative o provedor **Google**.
3. Em **Authentication > Settings > Authorized domains**, adicione o domínio do site (por exemplo, o domínio da Vercel).
4. Em **Firestore Database**, crie o banco e publique as regras do arquivo `firestore.rules` deste repositório.
5. Em **Project settings > Your apps**, crie um app Web e copie os valores para as variáveis de ambiente (veja `.env.example`):
   - `NUXT_PUBLIC_FIREBASE_API_KEY`
   - `NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NUXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NUXT_PUBLIC_FIREBASE_APP_ID`
6. Na Vercel, cadastre essas variáveis em **Settings > Environment Variables** e faça um novo deploy. Como alternativa, coloque os mesmos valores em `firebase.config.json` (chaves `apiKey`, `authDomain`, `projectId`, `appId`) e faça commit.

Esses valores do Firebase são públicos por natureza; a proteção dos dados vem das regras do Firestore, que só permitem a cada usuário ler e gravar o próprio documento.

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
