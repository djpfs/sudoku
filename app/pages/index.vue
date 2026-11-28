<script setup lang="ts">
import { LEVELS, levelInfo, type Level } from '~/utils/sudoku'

const { game, isActive, start, startWeekly, restart } = useGame()
const history = useHistory()
const bestScore = useBestScore()
const sheet = ref(false)

const today = dateKey()
const todayDone = computed(() => history.value.some((r) => r.daily === today && r.result === 'won'))
const todayLevel = levelInfo(dailyLevel(today))

const nextUnlock = computed(() => {
  const l = LEVELS.find((x) => x.unlock && !isUnlocked(history.value, x.id))
  if (!l || !l.unlock) return null
  const wins = winsIn(history.value, l.unlock.from)
  return { level: l, from: levelInfo(l.unlock.from), wins, need: l.unlock.wins }
})

const monthDone = computed(() => {
  const prefix = today.slice(0, 7)
  return new Set(history.value.filter((r) => r.daily?.startsWith(prefix) && r.result === 'won').map((r) => r.daily)).size
})
const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()

const { installed } = useInstall()
const installDismissed = persisted<number>('sudoku:installBanner', () => 0)
const installBannerVisible = computed(() => !installed.value && Date.now() - installDismissed.value > 7 * 24 * 3600 * 1000)

const weekKey = isoWeek()
const weekDone = computed(() => history.value.some((r) => r.weekly === weekKey && r.result === 'won'))
const weekLeft = ref(timeLeft(weekEnd()))
const streak = computed(() => playStreak(history.value))
const bonusPct = computed(() => Math.round(streakBonus(streak.value.current) * 100))
const milestone = computed(() => nextMilestone(streak.value.current))
let clock: ReturnType<typeof setInterval> | null = null
onMounted(() => (clock = setInterval(() => (weekLeft.value = timeLeft(weekEnd())), 60000)))
onBeforeUnmount(() => clock && clearInterval(clock))

async function play(level: Level, zen = false) {
  await start(level, { zen })
  navigateTo('/game')
}

async function playDaily() {
  const existing = game.value
  if (existing?.daily === today && isActive.value) return navigateTo('/game')
  await start(todayLevel.id, { daily: today })
  navigateTo('/game')
}

async function playWeekly() {
  if (game.value?.weekly === weekKey && isActive.value) return navigateTo('/game')
  await startWeekly()
  navigateTo('/game')
}

function doRestart() {
  restart()
  navigateTo('/game')
}
</script>

<template>
  <div class="mx-auto flex min-h-[100dvh] max-w-xl flex-col lg:max-w-3xl pb-[calc(env(safe-area-inset-bottom)+90px)] pt-safe">
    <h1 class="mt-[max(16px,3dvh)] text-center text-[34px] font-extrabold tracking-tight">Sudoku<span class="text-primary">.</span>app</h1>

    <div class="no-scrollbar mt-[max(14px,3dvh)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-7 -mb-5 lg:justify-center">
      <div class="promo press snap-start" style="background: linear-gradient(160deg, #0f8fd6 0%, #0b63c4 100%)" @click="playDaily">
        <span class="chip">{{ formatLongDate(today) }}</span>
        <div class="art">
          <svg viewBox="0 0 80 80" class="h-16 w-16">
            <rect x="10" y="16" width="60" height="54" rx="12" fill="#fff" />
            <rect x="10" y="16" width="60" height="18" rx="9" fill="#ff5a6e" />
            <rect x="22" y="8" width="6" height="16" rx="3" fill="#1c3f8f" />
            <rect x="52" y="8" width="6" height="16" rx="3" fill="#1c3f8f" />
            <text x="40" y="62" text-anchor="middle" font-size="26" font-weight="800" fill="#1c3f8f">{{ new Date().getDate() }}</text>
          </svg>
        </div>
        <span class="kicker">Desafio diário</span>
        <span class="title">{{ todayDone ? 'Concluído hoje!' : todayLevel.name }}</span>
        <button class="cta bg-white text-[#0b63c4]">{{ todayDone ? 'Ver' : 'Jogar' }}</button>
      </div>

      <div class="promo press snap-start" style="background: linear-gradient(160deg, #d8561f 0%, #a93214 100%)" @click="playWeekly">
        <span class="chip"><Icon name="clock" :size="13" :stroke="2.6" />{{ weekLeft }}</span>
        <div class="art">
          <svg viewBox="0 0 80 80" class="h-16 w-16">
            <circle cx="40" cy="44" r="26" fill="#ffd257" />
            <circle cx="40" cy="44" r="19" fill="#f5a400" />
            <path d="m40 31 4 8.2 9 1.3-6.5 6.3 1.5 9-8-4.2-8 4.2 1.5-9-6.5-6.3 9-1.3Z" fill="#fff6d6" />
            <path d="M26 8h10l6 14H32ZM54 8H44l-6 14h10Z" fill="#fff" opacity="0.9" />
          </svg>
        </div>
        <span class="kicker">Desafio semanal</span>
        <span class="title">{{ weekDone ? 'Concluído!' : 'Mestre · x2' }}</span>
        <button class="cta bg-white text-[#a93214]">{{ weekDone ? 'Jogar de novo' : 'Jogar' }}</button>
      </div>

      <div class="promo press snap-start" style="background: linear-gradient(160deg, #c8215f 0%, #8a0a48 100%)" @click="nextUnlock ? play(nextUnlock.from.id) : (sheet = true)">
        <span class="chip"><Icon name="lock" :size="13" :stroke="2.6" />{{ nextUnlock ? `${nextUnlock.wins}/${nextUnlock.need}` : 'Tudo liberado' }}</span>
        <div class="art">
          <svg viewBox="0 0 80 80" class="h-16 w-16">
            <path d="M24 34v-8a16 16 0 0 1 32 0v8" fill="none" stroke="#ffd257" stroke-width="7" stroke-linecap="round" />
            <rect x="16" y="32" width="48" height="38" rx="10" fill="#ffd257" />
            <circle cx="40" cy="49" r="6" fill="#9c0d52" />
            <rect x="37.5" y="50" width="5" height="11" rx="2.5" fill="#9c0d52" />
          </svg>
        </div>
        <span class="kicker">Próximo nível</span>
        <span class="title">{{ nextUnlock ? nextUnlock.level.name : 'Extremo' }}</span>
        <button class="cta bg-white/20 text-white">Jogar</button>
      </div>

      <div class="promo press snap-start" style="background: linear-gradient(160deg, #6d43d9 0%, #46198a 100%)" @click="navigateTo('/daily')">
        <span class="chip">{{ monthDone }}/{{ daysInMonth }}</span>
        <div class="art">
          <svg viewBox="0 0 80 80" class="h-16 w-16">
            <path d="M24 14h32v18a16 16 0 0 1-32 0Z" fill="#ffd257" />
            <path d="M24 20H14a10 10 0 0 0 10 14M56 20h10a10 10 0 0 1-10 14" fill="none" stroke="#ffd257" stroke-width="5" />
            <rect x="36" y="46" width="8" height="12" fill="#e7a800" />
            <rect x="26" y="58" width="28" height="9" rx="3" fill="#ffd257" />
          </svg>
        </div>
        <span class="kicker">Troféu do mês</span>
        <span class="title">{{ MONTHS[new Date().getMonth()] }}</span>
        <button class="cta bg-white/20 text-white">Ver</button>
      </div>
    </div>

    <div class="mx-5 mt-5 flex items-center gap-3 rounded-[20px] bg-surface p-3.5" role="status" :aria-label="`Sequência de ${streak.current} dias jogando`">
      <span class="flame flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px]" :class="{ lit: streak.current > 0 }">
        <Icon name="flame" :size="24" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block text-[15px] font-extrabold leading-tight">{{ streak.current }} {{ streak.current === 1 ? 'dia seguido' : 'dias seguidos' }}</span>
        <span class="block text-[12.5px] leading-snug text-muted">
          <template v-if="!streak.playedToday">{{ streak.current ? 'Vença uma partida hoje para manter a sequência' : 'Vença uma partida para começar uma sequência' }}</template>
          <template v-else-if="milestone">Faltam {{ milestone - streak.current }} {{ milestone - streak.current === 1 ? 'dia' : 'dias' }} para o prêmio de {{ milestone }} dias</template>
          <template v-else>Sequência lendária!</template>
        </span>
      </span>
      <span v-if="bonusPct" class="shrink-0 rounded-full px-2.5 py-1 text-[12px] font-extrabold" style="background: var(--primary-soft); color: var(--primary)">+{{ bonusPct }}% pts</span>
    </div>

    <InstallBanner v-if="installBannerVisible" />
    <BackupReminder v-else />

    <div class="mt-auto flex flex-col items-center pt-6">
      <span class="text-[17px] text-muted">Maior pontuação geral</span>
      <span class="mt-1 flex items-center gap-2 text-[40px] font-extrabold tabular-nums">
        <svg viewBox="0 0 24 24" class="h-10 w-10"><path d="M6 3h12v6a6 6 0 0 1-12 0Z" fill="#ffc933" /><path d="M6 5H3a4 4 0 0 0 4 5M18 5h3a4 4 0 0 1-4 5" fill="none" stroke="#ffc933" stroke-width="2" /><path d="M10.5 14h3v4h-3Z" fill="#e8a400" /><rect x="7" y="18" width="10" height="3.5" rx="1" fill="#ffc933" /><path d="m12 4.6.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3Z" fill="#fff6" /></svg>
        {{ formatNumber(bestScore) }}
      </span>
    </div>

    <div class="mx-auto mt-auto flex w-full max-w-xl flex-col gap-3 px-6 pb-4 pt-6">
      <button v-if="isActive && game" class="press flex w-full flex-col items-center rounded-full py-3.5 text-white" style="background: var(--primary-strong)" @click="navigateTo('/game')">
        <span class="text-[19px] font-bold">Continuar o jogo</span>
        <span class="flex items-center gap-1.5 text-[14px] font-medium opacity-90"><Icon :name="game.zen ? 'leaf' : 'clock'" :size="15" />{{ game.zen ? 'Zen' : formatTime(game.elapsed) }} - {{ game.weekly ? 'Semanal' : levelInfo(game.level).name }}</span>
      </button>
      <button
        class="press w-full rounded-full py-[18px] text-[19px] font-bold"
        :style="isActive ? { background: 'var(--surface)', color: 'var(--primary)' } : { background: 'var(--primary-strong)', color: '#fff' }"
        @click="sheet = true"
      >
        Novo jogo
      </button>
    </div>

    <LevelSheet v-model="sheet" :show-restart="isActive" @pick="(l, z) => play(l, z)" @restart="doRestart" />
  </div>
</template>

<style scoped>
.promo {
  position: relative;
  flex: 0 0 min(62vw, 228px);
  height: clamp(200px, 36dvh, 260px);
  border-radius: 22px;
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: clamp(28px, 5dvh, 44px) 14px 16px;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.18);
  overflow: hidden;
}
.promo::after {
  content: '';
  position: absolute;
  inset: auto -30% -50% -30%;
  height: 70%;
  background: radial-gradient(closest-side, rgba(255, 255, 255, 0.22), transparent);
  pointer-events: none;
}
.flame {
  background: var(--surface-2);
  color: var(--muted);
}
.flame.lit {
  background: linear-gradient(135deg, #ffb347, #ff6a3d);
  color: #fff;
}
.chip {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.22);
}
.art {
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.25));
}
.kicker {
  margin-top: 6px;
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.title {
  font-size: 19px;
  font-weight: 800;
  line-height: 1.2;
  margin-top: 2px;
}
.cta {
  margin-top: auto;
  padding: 7px 28px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 17px;
}
</style>
