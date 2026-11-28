<script setup lang="ts">
import { levelInfo } from '~/utils/sudoku'

const { game, ui, tick, key, erase, undo, hint, applyHint, autoNotes, start, restart, useSecondChance, acceptLoss } = useGame()
const settings = useSettings()
const history = useHistory()
const themeOpen = ref(false)

if (!game.value) navigateTo('/', { replace: true })

const info = computed(() => (game.value ? levelInfo(game.value.level) : null))
const best = computed(() => (game.value ? computeStats(history.value, game.value.level).bestScore : 0))

let interval: ReturnType<typeof setInterval> | null = null
let wakeLock: { release: () => Promise<void> } | null = null

async function requestWake() {
  if (settings.value.autoLock || document.visibilityState !== 'visible') return
  try {
    const nav = navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }
    wakeLock = (await nav.wakeLock?.request('screen')) ?? null
  } catch {}
}

function onVisibility() {
  if (document.visibilityState === 'hidden') {
    if (game.value?.status === 'playing') ui.paused = true
  } else requestWake()
}

onMounted(() => {
  interval = setInterval(tick, 1000)
  window.addEventListener('keydown', key)
  document.addEventListener('visibilitychange', onVisibility)
  requestWake()
  if (game.value?.status === 'won' && !ui.win) navigateTo('/', { replace: true })
})

onBeforeUnmount(() => {
  if (interval) clearInterval(interval)
  window.removeEventListener('keydown', key)
  document.removeEventListener('visibilitychange', onVisibility)
  wakeLock?.release().catch(() => {})
})

watch(
  () => settings.value.autoLock,
  (v) => {
    if (v) wakeLock?.release().catch(() => {})
    else requestWake()
  },
)

const zen = computed(() => !!game.value?.zen)
const limit = computed(() => settings.value.mistakeLimit && !zen.value)
const modeLabel = computed(() => (game.value?.weekly ? 'Desafio semanal' : game.value?.daily ? 'Desafio diário' : zen.value ? 'Modo zen' : 'Dificuldade'))

async function newSame() {
  if (!game.value) return
  const lvl = game.value.level
  const wasZen = zen.value
  ui.win = null
  await start(lvl, { zen: wasZen })
}

function goHome() {
  ui.win = null
  navigateTo('/')
}

async function lossNew() {
  if (!game.value) return
  const lvl = game.value.level
  const wasZen = zen.value
  acceptLoss()
  await start(lvl, { zen: wasZen })
}

function lossHome() {
  acceptLoss()
  navigateTo('/')
}

function lossRestart() {
  acceptLoss()
  restart()
}
</script>

<template>
  <div v-if="game && info" class="game mx-auto flex h-[100dvh] max-w-5xl flex-col overflow-hidden pt-safe pb-safe">
    <header class="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-2">
      <div class="flex justify-start">
        <NuxtLink to="/" class="press flex h-11 w-11 items-center justify-center rounded-full text-primary" aria-label="Voltar">
          <Icon name="back" :size="28" :stroke="2.4" />
        </NuxtLink>
      </div>
      <div v-if="zen" class="flex items-center gap-1.5 text-[19px] font-bold" style="color: var(--given)"><Icon name="leaf" :size="20" />Zen</div>
      <div v-else class="text-center text-[26px] font-extrabold tabular-nums leading-none" style="color: var(--given)" aria-live="off" :aria-label="`Pontuação ${formatNumber(game.score)}`">{{ formatNumber(game.score) }}</div>
      <div class="flex justify-end">
        <button class="press flex h-11 w-11 items-center justify-center rounded-full text-primary" aria-label="Tema" @click="themeOpen = !themeOpen">
          <Icon name="palette" :size="26" />
        </button>
        <NuxtLink to="/me/settings" class="press flex h-11 w-11 items-center justify-center rounded-full text-primary" aria-label="Configurações">
          <Icon name="settings" :size="26" />
        </NuxtLink>
      </div>
    </header>

    <div class="layout flex min-h-0 flex-1 flex-col justify-evenly gap-3 px-2 pb-2 lg:flex-row lg:items-center lg:justify-center lg:gap-10 lg:px-6">
      <section class="board-col flex flex-col">
        <div class="mb-2 grid grid-cols-3 items-end px-2 text-[13px] text-muted">
          <div>
            <template v-if="limit">
              <div class="font-semibold">Erros</div>
              <div class="text-[17px] font-bold" :style="{ color: game.mistakes ? 'var(--danger)' : 'var(--text)' }">{{ game.mistakes }}/{{ MAX_MISTAKES }}</div>
            </template>
            <template v-else-if="zen">
              <div class="font-semibold">Erros</div>
              <div class="text-[17px] font-bold text-ink">{{ game.mistakes }}</div>
            </template>
            <template v-else>
              <div class="font-semibold">Melhor</div>
              <div class="flex items-center gap-1 text-[17px] font-bold text-ink"><Icon name="trophy" :size="16" />{{ formatNumber(best) }}</div>
            </template>
          </div>
          <div class="text-center">
            <div class="font-semibold">{{ modeLabel }}</div>
            <div class="truncate text-[17px] font-bold text-ink">{{ info.name }}</div>
          </div>
          <div class="flex items-center justify-end gap-2">
            <div v-if="settings.timer && !zen" class="text-right">
              <div class="font-semibold">Tempo</div>
              <div class="text-[17px] font-bold tabular-nums text-ink">{{ formatTime(game.elapsed) }}</div>
            </div>
            <button class="press flex h-10 w-10 items-center justify-center rounded-full bg-surface2 text-ink" aria-label="Pausar partida" @click="ui.paused = true">
              <Icon name="pause" :size="18" :stroke="3" />
            </button>
          </div>
        </div>
        <div class="board-size mx-auto">
          <Board />
        </div>
      </section>

      <section class="controls relative mx-auto flex w-full max-w-[520px] flex-col gap-[clamp(8px,2dvh,22px)] lg:max-w-[380px]">
        <Transition name="pop">
          <div v-if="ui.hint" class="card fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+12px)] z-30 mx-auto flex max-w-[520px] flex-col gap-2 p-4 lg:absolute lg:inset-x-0 lg:bottom-0" style="box-shadow: var(--shadow); border: 1px solid var(--line)">
            <div class="flex items-center gap-2 font-bold text-primary"><Icon name="bulb" :size="20" />{{ ui.hint.title }}</div>
            <p class="text-[14px] leading-relaxed text-muted">{{ ui.hint.text }}</p>
            <div class="mt-1 flex justify-end gap-2">
              <button class="press rounded-full px-4 py-2 text-sm font-semibold text-muted" @click="ui.hint = null">Fechar</button>
              <button class="press rounded-full px-5 py-2 text-sm font-bold text-white" style="background: var(--primary-strong)" @click="applyHint()">Aplicar</button>
            </div>
          </div>
        </Transition>

        <div class="grid grid-cols-5 text-muted">
          <button class="tool press" aria-label="Desfazer" @click="undo"><Icon name="undo" :size="26" :stroke="1.8" /><span>Desfazer</span></button>
          <button class="tool press" aria-label="Apagar" @click="erase"><Icon name="eraser" :size="26" :stroke="1.8" /><span>Apagar</span></button>
          <button class="tool press" :class="{ on: ui.notesMode }" :aria-pressed="ui.notesMode" aria-label="Anotações" @click="ui.notesMode = !ui.notesMode">
            <span class="relative">
              <Icon name="pencil" :size="26" :stroke="1.8" />
              <span class="pill" :class="{ active: ui.notesMode }" aria-hidden="true">{{ ui.notesMode ? 'ON' : 'OFF' }}</span>
            </span>
            <span>Anotações</span>
          </button>
          <button class="tool press" aria-label="Anotar todos os candidatos" @click="autoNotes"><Icon name="autoNotes" :size="26" :stroke="1.8" /><span>Anotar tudo</span></button>
          <button class="tool press" :aria-label="`Dica, ${game.hintsLeft} restantes`" @click="hint">
            <span class="relative">
              <Icon name="bulb" :size="26" :stroke="1.8" />
              <span class="badge" :class="{ empty: !game.hintsLeft }" aria-hidden="true">{{ game.hintsLeft }}</span>
            </span>
            <span>Dica</span>
          </button>
        </div>

        <div v-if="ui.lockedDigit !== null" class="text-center text-[12px] font-semibold text-primary">Toque nas células para inserir {{ ui.lockedDigit }} · toque no número para soltar</div>
        <NumberPad />
      </section>
    </div>

    <ThemePopover v-model="themeOpen" />

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="ui.paused && game.status === 'playing'" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6 backdrop-blur-md">
          <div class="card w-full max-w-sm p-7 text-center" style="box-shadow: var(--shadow)">
            <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full" style="background: var(--primary-soft); color: var(--primary)">
              <Icon name="pause" :size="30" :stroke="3" />
            </div>
            <h2 class="text-2xl font-extrabold">Jogo pausado</h2>
            <div class="mt-5 grid grid-cols-3 gap-2 text-sm text-muted">
              <div v-if="!zen"><div>Tempo</div><div class="mt-1 text-base font-bold text-ink">{{ formatTime(game.elapsed) }}</div></div>
              <div v-else><div>Modo</div><div class="mt-1 text-base font-bold text-ink">Zen</div></div>
              <div><div>Nível</div><div class="mt-1 text-base font-bold text-ink">{{ info.name }}</div></div>
              <div><div>Erros</div><div class="mt-1 text-base font-bold text-ink">{{ game.mistakes }}</div></div>
            </div>
            <button class="press mt-7 w-full rounded-full py-4 text-lg font-bold text-white" style="background: var(--primary-strong)" @click="ui.paused = false">Continuar</button>
          </div>
        </div>
      </Transition>

      <Transition name="fade">
        <div v-if="game.status === 'over'" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6 backdrop-blur-md">
          <div class="card w-full max-w-sm p-7 text-center" style="box-shadow: var(--shadow)">
            <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full" style="background: var(--error-bg); color: var(--danger)">
              <Icon name="close" :size="30" :stroke="3" />
            </div>
            <h2 class="text-2xl font-extrabold">Fim de jogo</h2>
            <p class="mt-2 text-muted">Você cometeu {{ MAX_MISTAKES }} erros e perdeu esta partida.</p>
            <div class="mt-6 flex flex-col gap-3">
              <button v-if="!game.secondChance" class="press w-full rounded-full py-4 text-lg font-bold text-white" style="background: var(--primary-strong)" @click="useSecondChance">
                Segunda chance
              </button>
              <button class="press w-full rounded-full bg-surface2 py-4 text-lg font-bold text-primary" @click="lossNew">Novo jogo</button>
              <div class="flex gap-3">
                <button class="press flex-1 rounded-full py-3 font-semibold text-muted" @click="lossRestart">Reiniciar</button>
                <button class="press flex-1 rounded-full py-3 font-semibold text-muted" @click="lossHome">Início</button>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <Transition name="fade">
        <WinScreen v-if="ui.win" :summary="ui.win" @again="newSame" @home="goHome" />
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.board-size {
  width: min(100%, calc(100dvh - 350px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 300px);
}
@media (min-width: 1024px) {
  .board-size {
    width: min(600px, calc(100dvh - 160px));
  }
  .board-col {
    flex: 0 0 auto;
  }
}
.tool {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: clamp(4px, 1.2dvh, 12px) 0;
  font-size: 12px;
  font-weight: 600;
  border-radius: 16px;
  white-space: nowrap;
}
.tool.on {
  color: var(--primary);
}
.pill {
  position: absolute;
  top: -10px;
  right: -22px;
  font-size: 10px;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--muted);
  border: 2px solid var(--bg);
}
.pill.active {
  background: var(--primary-strong);
  color: #fff;
}
.badge {
  position: absolute;
  top: -8px;
  right: -12px;
  min-width: 20px;
  height: 20px;
  font-size: 11px;
  font-weight: 800;
  border-radius: 999px;
  background: var(--primary-strong);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--bg);
}
.badge.empty {
  background: var(--surface-2);
  color: var(--muted);
}
</style>
