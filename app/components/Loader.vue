<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="useGame().ui.generating" class="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-black/50 backdrop-blur-sm">
        <div class="grid grid-cols-3 gap-1.5">
          <span v-for="i in 9" :key="i" class="dot h-4 w-4 rounded-[5px] bg-white" :style="{ animationDelay: (i % 3) * 0.12 + Math.floor((i - 1) / 3) * 0.12 + 's' }" />
        </div>
        <span class="text-sm font-semibold text-white">Gerando tabuleiro...</span>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dot {
  animation: blink 0.9s ease-in-out infinite;
}
@keyframes blink {
  0%,
  100% {
    opacity: 0.25;
    transform: scale(0.8);
  }
  50% {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
