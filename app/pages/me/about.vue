<script setup lang="ts">
const online = ref(true)
const sw = ref(false)
onMounted(async () => {
  online.value = navigator.onLine
  window.addEventListener('online', () => (online.value = true))
  window.addEventListener('offline', () => (online.value = false))
  sw.value = !!(await navigator.serviceWorker?.getRegistration())
})
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Sobre o jogo" back />
    <div class="flex flex-col items-center px-6 pt-10 text-center">
      <img src="/icon-192.png" alt="" class="h-24 w-24 rounded-[24px] shadow-xl" />
      <h2 class="mt-4 text-2xl font-extrabold">Sudoku<span class="text-primary">.</span>app</h2>
      <p class="mt-1 text-muted">Versão 2.0</p>
      <p class="mt-6 leading-relaxed text-muted">Um sudoku livre de anúncios, que funciona totalmente offline. Os tabuleiros são gerados no seu aparelho, sempre com solução única, e todo o seu progresso fica salvo localmente.</p>
      <div class="card mt-8 w-full overflow-hidden text-left">
        <div class="flex items-center justify-between px-5 py-4">
          <span>Conexão</span>
          <span class="font-semibold" :style="{ color: online ? 'var(--primary)' : 'var(--muted)' }">{{ online ? 'Online' : 'Offline' }}</span>
        </div>
        <div class="flex items-center justify-between border-t px-5 py-4" style="border-color: var(--line)">
          <span>Modo offline</span>
          <span class="font-semibold" :style="{ color: sw ? 'var(--primary)' : 'var(--muted)' }">{{ sw ? 'Pronto' : 'Preparando' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
