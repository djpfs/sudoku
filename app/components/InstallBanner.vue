<script setup lang="ts">
const { installed, install, isMobile } = useInstall()
const dismissedAt = persisted<number>('sudoku:installBanner', () => 0)
const show = computed(() => !installed.value && Date.now() - dismissedAt.value > 7 * 24 * 3600 * 1000)
const host = typeof location !== 'undefined' ? location.host : ''
</script>

<template>
  <Transition name="pop">
    <div v-if="show" class="banner relative mx-5 mt-5 flex items-center gap-3 overflow-hidden rounded-[20px] p-3.5 pr-10 text-white">
      <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-white/20">
        <Icon :name="isMobile ? 'download' : 'phone'" :size="22" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block text-[15px] font-extrabold leading-tight">{{ isMobile ? 'Instale o app' : 'Jogue no celular' }}</span>
        <span class="block text-[12.5px] leading-snug opacity-90">
          {{ isMobile ? 'A experiência é melhor: tela cheia, abre mais rápido e funciona offline.' : `A experiência é melhor no iPhone ou Android. Abra ${host} no celular e instale.` }}
        </span>
      </span>
      <button class="press shrink-0 rounded-full bg-white px-3.5 py-2 text-[13px] font-bold text-[#2f6fe0]" @click="install">{{ isMobile ? 'Instalar' : 'Como' }}</button>
      <button class="press absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full text-white/80" aria-label="Dispensar" @click="dismissedAt = Date.now()">
        <Icon name="close" :size="15" :stroke="2.6" />
      </button>
    </div>
  </Transition>
</template>

<style scoped>
.banner {
  background: linear-gradient(120deg, #2f86f0 0%, #6b4dfa 100%);
  box-shadow: 0 12px 28px rgba(60, 80, 240, 0.28);
}
</style>
