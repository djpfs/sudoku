<script setup lang="ts">
const { state, apply, later } = useUpdate()
const open = computed(() => state.available && !state.dismissed)
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="fixed inset-0 z-[90] flex items-end justify-center bg-black/55 p-4 pb-[calc(env(safe-area-inset-bottom)+16px)] sm:items-center">
        <div class="card w-full max-w-sm p-6 text-center" style="box-shadow: var(--shadow)" role="dialog" aria-modal="true" aria-labelledby="update-title">
          <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full" style="background: var(--primary-soft); color: var(--primary)">
            <Icon name="download" :size="30" />
          </div>
          <h2 id="update-title" class="text-xl font-extrabold">Nova versão disponível</h2>
          <p class="mt-2 text-[15px] leading-relaxed text-muted">Atualize agora para ter as últimas melhorias. Seu jogo em andamento e seu progresso são mantidos.</p>
          <button class="press mt-6 w-full rounded-full py-4 text-lg font-bold text-white disabled:opacity-60" style="background: var(--primary-strong)" :disabled="state.applying" @click="apply">
            {{ state.applying ? 'Atualizando...' : 'Atualizar agora' }}
          </button>
          <button class="press mt-2 w-full rounded-full py-3.5 font-semibold text-muted" :disabled="state.applying" @click="later">Depois</button>
          <p class="mt-1 text-[12px] text-muted">Se escolher depois, a atualização será aplicada na próxima vez que o app for aberto.</p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
