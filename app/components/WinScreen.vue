<script setup lang="ts">
import { levelInfo } from '~/utils/sudoku'
import type { WinSummary } from '~/composables/useGame'

const props = defineProps<{ summary: WinSummary }>()
defineEmits<{ again: []; home: [] }>()
const settings = useSettings()

const shown = ref(0)
onMounted(() => {
  const target = props.summary.score
  const startAt = performance.now()
  const dur = settings.value.animatedScore ? 1200 : 0
  const step = (t: number) => {
    const p = dur ? Math.min(1, (t - startAt) / dur) : 1
    shown.value = Math.round(target * (1 - Math.pow(1 - p, 3)))
    if (p < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
})

const level = computed(() => levelInfo(props.summary.level))
const message = computed(() => {
  const s = props.summary
  if (s.newBestScore) return 'Nova melhor pontuação neste nível!'
  if (s.newBestTime) return 'Novo recorde de tempo neste nível!'
  if (s.mistakes === 0 && s.hints === 0) return 'Partida perfeita: sem erros e sem dicas.'
  return `Você já venceu ${s.wins} ${s.wins === 1 ? 'partida' : 'partidas'} no nível ${level.value.name}, com ${s.winRate}% de aproveitamento.`
})

const confetti = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 12) * 0.12,
  dur: 2.4 + (i % 5) * 0.35,
  color: ['#2f86f0', '#ffcc33', '#ff5a8a', '#3ddc97', '#a77bff'][i % 5],
  rot: (i * 47) % 360,
}))
</script>

<template>
  <div class="win fixed inset-0 z-50 flex flex-col overflow-y-auto pt-safe pb-safe">
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      <span
        v-for="(c, i) in confetti"
        :key="i"
        class="confetti"
        :style="{ left: c.left + '%', background: c.color, animationDelay: c.delay + 's', animationDuration: c.dur + 's', transform: `rotate(${c.rot}deg)` }"
      />
    </div>
    <div class="relative mx-auto flex w-full max-w-md flex-1 flex-col items-center px-6 pb-8 pt-10 text-center text-white">
      <div class="trophy mb-5 flex h-28 w-28 items-center justify-center rounded-full">
        <Icon name="trophy" :size="64" :stroke="1.6" />
      </div>
      <h2 class="text-[34px] font-extrabold leading-tight">{{ summary.daily ? 'Desafio concluído!' : 'Excelente!' }}</h2>
      <p class="mt-2 text-white/80">{{ summary.daily ? formatLongDate(summary.daily) + ' · ' : '' }}{{ level.name }}</p>

      <div class="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-white/70">Pontuação</div>
      <div class="text-[56px] font-extrabold tabular-nums leading-none">{{ formatNumber(shown) }}</div>

      <div v-if="settings.statsMessages" class="mt-5 rounded-2xl bg-white/15 px-4 py-3 text-[15px] font-medium backdrop-blur">{{ message }}</div>

      <div class="mt-6 w-full overflow-hidden rounded-3xl bg-white/10 text-left backdrop-blur">
        <div class="row"><span>Tempo</span><b>{{ formatTime(summary.time) }}</b></div>
        <div class="row"><span>Pontos de jogadas</span><b>{{ formatNumber(summary.base) }}</b></div>
        <div class="row"><span>Bônus de conclusão</span><b>+{{ formatNumber(summary.bonus) }}</b></div>
        <div class="row"><span>Erros</span><b>{{ summary.mistakes }}</b></div>
        <div class="row"><span>Dicas usadas</span><b>{{ summary.hints }}</b></div>
      </div>

      <div v-for="l in summary.unlocked" :key="l" class="mt-4 flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left text-[#1c2433]">
        <Icon name="sparkles" :size="26" class="text-[#2f7bf0]" />
        <div>
          <div class="font-extrabold">Nível desbloqueado!</div>
          <div class="text-sm text-[#5b6474]">{{ levelInfo(l).name }} agora está disponível.</div>
        </div>
      </div>

      <div class="mt-auto flex w-full flex-col gap-3 pt-8">
        <button class="press w-full rounded-full bg-white py-4 text-lg font-bold text-[#2f7bf0]" @click="$emit('again')">Novo jogo · {{ level.name }}</button>
        <button class="press w-full rounded-full bg-white/15 py-4 text-lg font-bold text-white" @click="$emit('home')">Início</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.win {
  background: radial-gradient(120% 80% at 50% 0%, #4aa3ff 0%, #2f7bf0 40%, #1c4fb8 100%);
}
.trophy {
  background: radial-gradient(circle at 30% 30%, #ffe27a, #ffb400);
  color: #8a5300;
  box-shadow: 0 18px 50px rgba(255, 180, 0, 0.45), inset 0 -6px 14px rgba(0, 0, 0, 0.12);
  animation: bounce 0.9s cubic-bezier(0.2, 1.6, 0.4, 1);
}
@keyframes bounce {
  0% {
    transform: scale(0.3);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
.row {
  display: flex;
  justify-content: space-between;
  padding: 13px 18px;
  font-size: 15px;
}
.row + .row {
  border-top: 1px solid rgba(255, 255, 255, 0.14);
}
.row span {
  color: rgba(255, 255, 255, 0.8);
}
.confetti {
  position: absolute;
  top: -20px;
  width: 9px;
  height: 14px;
  border-radius: 2px;
  animation-name: fall;
  animation-timing-function: linear;
  animation-iteration-count: 2;
  opacity: 0.9;
}
@keyframes fall {
  0% {
    transform: translateY(0) rotate(0);
  }
  100% {
    transform: translateY(110vh) rotate(540deg);
  }
}
</style>
