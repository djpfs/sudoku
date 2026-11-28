<script setup lang="ts">
const open = ref<number | null>(0)
const faq = [
  { q: 'O jogo funciona sem internet?', a: 'Sim. Depois do primeiro acesso, todo o aplicativo fica salvo no aparelho. Os tabuleiros são gerados localmente, então você pode jogar no modo avião.' },
  { q: 'Como instalo o aplicativo na tela inicial?', a: 'No iPhone, abra no Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início". No Android e no computador, use a opção "Instalar aplicativo" do menu Eu ou do navegador.' },
  { q: 'Como desbloqueio os níveis Especialista, Mestre e Extremo?', a: 'Fácil, Médio e Difícil já vêm liberados. Vença 5 partidas no Difícil para liberar o Especialista, 10 no Especialista para o Mestre e 14 no Mestre para o Extremo. O progresso aparece ao tocar em Novo jogo.' },
  { q: 'Como a pontuação é calculada?', a: 'Cada número correto vale pontos de acordo com a dificuldade. Acertos feitos em menos de 10 segundos após o anterior valem 50% a mais. Completar uma linha, coluna ou bloco rende um combo, completar todos os 9 de um número rende bônus, e ao terminar você ganha um bônus de conclusão maior quanto mais rápido for. Sem erros e sem dicas, o bônus aumenta 25%.' },
  { q: 'Como os níveis são definidos?', a: 'Cada tabuleiro é resolvido pelo app usando as técnicas da página Como jogar. O Fácil e o Médio só exigem técnicas básicas, o Difícil exige apontadores ou redução bloco/linha, o Especialista exige pares ou triplas, o Mestre exige X-Wing, Y-Wing ou Swordfish, e o Extremo vai além de todas elas. Ao vencer, você vê quais técnicas o tabuleiro exigiu.' },
  { q: 'Posso perder meu progresso?', a: 'Tudo fica salvo apenas neste aparelho. No iPhone, se você joga pelo Safari sem instalar o app, o sistema pode apagar os dados após alguns dias sem uso. Para não perder nada, entre com sua conta Google em Configurações (é opcional): seu progresso fica salvo na nuvem e sincroniza entre aparelhos. Você também pode exportar um backup em Eu, Direito à privacidade.' },
  { q: 'Por que não vejo meus erros?', a: 'Ative "Verificação automática de erros" em Configurações para marcar em vermelho os números que não correspondem à solução. "Destacar duplicados" mostra números repetidos na mesma linha, coluna ou bloco.' },
  { q: 'Quantas dicas tenho?', a: 'Cada partida tem 3 dicas. Com "Dicas inteligentes" ligado, a dica explica a técnica antes de preencher a célula. Se houver um número errado no tabuleiro, a dica aponta e corrige o erro primeiro.' },
  { q: 'O que acontece quando cometo 3 erros?', a: 'Com "Limite de erros" ligado, a partida termina no terceiro erro. Você pode usar uma segunda chance por partida, reiniciar o mesmo tabuleiro ou começar outro.' },
  { q: 'Como uso "Inserir mesmo número"?', a: 'Toque e segure um número no teclado até ele ficar destacado. Agora cada célula que você tocar recebe esse número. Toque no número novamente para soltá-lo.' },
  { q: 'A vibração não funciona no meu iPhone.', a: 'O Safari do iOS não permite que sites vibrem o aparelho. A opção funciona no Android e em navegadores compatíveis.' },
  { q: 'Troquei de aparelho. Como levo meu progresso?', a: 'Em Eu, Direito à privacidade, use "Exportar meus dados" para baixar um arquivo e "Importar dados" no novo aparelho.' },
]
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Ajuda" back />
    <div class="flex flex-col gap-3 px-4 pt-6">
      <div class="px-2 pb-1 text-[13px] font-semibold uppercase tracking-wider text-muted">Perguntas frequentes</div>
      <div v-for="(f, i) in faq" :key="i" class="card overflow-hidden">
        <button class="press flex w-full items-center gap-3 px-5 py-4 text-left" :aria-expanded="open === i" @click="open = open === i ? null : i">
          <span class="flex-1 text-[16px] font-semibold leading-snug">{{ f.q }}</span>
          <Icon name="chevron" :size="18" class="shrink-0 text-muted transition-transform duration-200" :style="{ transform: open === i ? 'rotate(90deg)' : 'none' }" />
        </button>
        <div class="grid transition-[grid-template-rows] duration-300" :style="{ gridTemplateRows: open === i ? '1fr' : '0fr' }">
          <p class="overflow-hidden px-5 text-[15px] leading-relaxed text-muted" :class="open === i ? 'pb-4' : ''">{{ f.a }}</p>
        </div>
      </div>
      <NuxtLink to="/me/requests" class="card press mt-3 flex items-center gap-4 p-5">
        <span class="flex h-11 w-11 items-center justify-center rounded-full text-white" style="background: #5e5ce6"><Icon name="mail" :size="22" /></span>
        <span class="flex-1">
          <span class="block font-bold">Não encontrou sua resposta?</span>
          <span class="block text-sm text-muted">Crie uma solicitação de ajuda</span>
        </span>
        <Icon name="chevron" :size="18" class="text-muted" />
      </NuxtLink>
    </div>
  </div>
</template>
