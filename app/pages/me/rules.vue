<script setup lang="ts">
const sample = '530070000600195000098000060800060003400803001700020006060000280000419005000080079'.split('').map(Number)
const row = Array.from({ length: 9 }, (_, i) => 36 + i)
const col = Array.from({ length: 9 }, (_, i) => i * 9 + 4)
const box = [30, 31, 32, 39, 40, 41, 48, 49, 50]
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Regras" back />
    <article class="flex flex-col gap-5 px-5 pt-6 text-[16px] leading-relaxed">
      <p>O sudoku é jogado em uma grade de 9 × 9 células, dividida em 9 blocos de 3 × 3. Algumas células já começam preenchidas e o objetivo é completar todas as outras com números de 1 a 9.</p>
      <div class="card p-4">
        <h2 class="mb-1 text-lg font-bold">1. Linhas</h2>
        <p class="mb-3 text-muted">Cada linha deve conter os números de 1 a 9, sem repetição.</p>
        <MiniGrid :values="sample" :area="row" />
      </div>
      <div class="card p-4">
        <h2 class="mb-1 text-lg font-bold">2. Colunas</h2>
        <p class="mb-3 text-muted">Cada coluna deve conter os números de 1 a 9, sem repetição.</p>
        <MiniGrid :values="sample" :area="col" />
      </div>
      <div class="card p-4">
        <h2 class="mb-1 text-lg font-bold">3. Blocos</h2>
        <p class="mb-3 text-muted">Cada bloco de 3 × 3 deve conter os números de 1 a 9, sem repetição.</p>
        <MiniGrid :values="sample" :area="box" />
      </div>
      <p class="text-muted">Todo sudoku deste aplicativo tem exatamente uma solução, e ela pode ser encontrada apenas com lógica, sem precisar chutar.</p>
    </article>
  </div>
</template>
