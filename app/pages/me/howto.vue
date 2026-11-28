<script setup lang="ts">
const tips = [
  { icon: 'grid', title: 'Selecione e preencha', text: 'Toque em uma célula vazia e depois em um número do teclado para preenchê-la. Você também pode usar o teclado físico e as setas.' },
  { icon: 'pencil', title: 'Anotações', text: 'Ative as anotações para marcar candidatos pequenos em uma célula. Ao inserir um número, ele é removido das anotações vizinhas automaticamente.' },
  { icon: 'target', title: 'Inserir mesmo número', text: 'Toque e segure um número para fixá-lo. Depois, basta tocar nas células para inseri-lo várias vezes. Toque no número novamente para soltá-lo.' },
  { icon: 'bulb', title: 'Dicas inteligentes', text: 'Cada partida tem 3 dicas. Elas mostram a técnica usada (último candidato ou único lugar possível) antes de aplicar o número.' },
  { icon: 'undo', title: 'Desfazer e apagar', text: 'Desfaça qualquer jogada ou apague o conteúdo de uma célula que você preencheu.' },
  { icon: 'medal', title: 'Pontuação', text: 'Cada acerto vale pontos conforme a dificuldade. Acertos rápidos em sequência valem 50% a mais, completar linhas, colunas e blocos rende combos, e terminar rápido aumenta o bônus final.' },
  { icon: 'lock', title: 'Desbloqueie níveis', text: 'Fácil, Médio e Difícil já estão liberados. Vença 5 jogos no Difícil para liberar o Especialista, 10 no Especialista para o Mestre e 14 no Mestre para o Extremo.' },
  { icon: 'calendar', title: 'Desafios diários', text: 'Todo dia há um novo tabuleiro. Complete todos os dias do mês para ganhar o troféu mensal.' },
]

const steps = '000000000000000000000000000000000000123456780000000000000000000000000000000000000'.split('').map(Number)
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Como jogar" back />
    <div class="flex flex-col gap-4 px-4 pt-6">
      <div class="card p-4">
        <p class="mb-3 text-[15px] leading-relaxed text-muted">Nesta linha faltam apenas um número. Os números de 1 a 8 já estão nela, então a última célula só pode ser <b class="text-primary">9</b>.</p>
        <MiniGrid :values="steps.map((v, i) => (i === 44 ? 9 : v))" :mark="Array.from({ length: 8 }, (_, i) => 36 + i)" :accent="[44]" />
      </div>
      <div v-for="t in tips" :key="t.title" class="card flex gap-4 p-4">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style="background: var(--primary-soft); color: var(--primary)"><Icon :name="t.icon" :size="22" /></span>
        <div>
          <h2 class="font-bold">{{ t.title }}</h2>
          <p class="mt-1 text-[14.5px] leading-relaxed text-muted">{{ t.text }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
