<script setup lang="ts">
import type { Platform } from '~/composables/useInstall'

const { sheetOpen, platform, iosBrowser, canPrompt, prompt, installed } = useInstall()
const tab = ref<'ios' | 'android'>('ios')

watch(sheetOpen, (v) => {
  if (v) tab.value = platform.value === 'android' ? 'android' : 'ios'
})

const host = computed(() => (typeof location !== 'undefined' ? location.host : ''))
const here = (p: Platform) => platform.value === p

const iosSteps = computed(() => [
  iosBrowser.value === 'chrome'
    ? { icon: 'share', text: 'Toque no botão Compartilhar, na barra de endereço do Chrome.' }
    : iosBrowser.value === 'other'
      ? { icon: 'share', text: 'Abra o menu do navegador e toque em Compartilhar. Se não houver essa opção, abra o site no Safari.' }
      : { icon: 'share', text: 'Toque no botão Compartilhar, na barra inferior do Safari.' },
  { icon: 'plusSquare', text: 'Role a lista e toque em "Adicionar à Tela de Início".' },
  { icon: 'check', text: 'Toque em "Adicionar". O Sudoku aparece na tela inicial como um app.' },
])

const androidSteps = [
  { icon: 'dots', text: 'Toque no menu do Chrome, os três pontos no canto superior direito.' },
  { icon: 'download', text: 'Toque em "Instalar app" ou "Adicionar à tela inicial".' },
  { icon: 'check', text: 'Confirme em "Instalar". O Sudoku aparece na tela inicial e na lista de apps.' },
]
</script>

<template>
  <Sheet v-model="sheetOpen">
    <div class="max-h-[85dvh] overflow-y-auto p-5">
      <div class="flex items-center gap-4">
        <img src="/icon-192.png" alt="" class="h-14 w-14 rounded-[14px] shadow-md" />
        <div class="flex-1">
          <h3 class="text-lg font-extrabold leading-tight">Instalar o Sudoku</h3>
          <p class="text-[13px] text-muted">A experiência é melhor no app</p>
        </div>
        <button class="press flex h-9 w-9 items-center justify-center rounded-full bg-surface2 text-muted" aria-label="Fechar" @click="sheetOpen = false"><Icon name="close" :size="18" /></button>
      </div>

      <div v-if="installed" class="mt-5 rounded-2xl p-4 text-center font-semibold" style="background: var(--primary-soft); color: var(--primary)">O app já está instalado neste aparelho.</div>

      <template v-else>
        <div class="mt-5 grid grid-cols-3 gap-2 text-center text-[12px] font-semibold text-muted">
          <div class="rounded-2xl bg-surface2 px-2 py-3"><Icon name="monitor" :size="20" class="mx-auto mb-1 text-primary" />Tela cheia</div>
          <div class="rounded-2xl bg-surface2 px-2 py-3"><Icon name="bolt" :size="20" class="mx-auto mb-1 text-primary" />Abre mais rápido</div>
          <div class="rounded-2xl bg-surface2 px-2 py-3"><Icon name="wifiOff" :size="20" class="mx-auto mb-1 text-primary" />Funciona offline</div>
        </div>

        <button v-if="canPrompt" class="press mt-5 w-full rounded-full py-4 text-lg font-bold text-white" style="background: var(--primary-strong)" @click="prompt">Instalar agora</button>

        <div class="card mt-5 grid grid-cols-2 gap-1 p-1" style="background: var(--surface-2)">
          <button
            v-for="t in [{ id: 'ios', l: 'iPhone e iPad' }, { id: 'android', l: 'Android' }] as const"
            :key="t.id"
            class="press rounded-[16px] py-2.5 text-sm font-semibold"
            :style="tab === t.id ? { background: 'var(--surface)', color: 'var(--text)' } : { color: 'var(--muted)' }"
            @click="tab = t.id"
          >
            {{ t.l }}
          </button>
        </div>

        <ol class="mt-4 flex flex-col gap-3">
          <li v-for="(s, i) in tab === 'ios' ? iosSteps : androidSteps" :key="tab + i" class="flex items-center gap-4">
            <span class="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style="background: var(--primary-soft); color: var(--primary)">
              <Icon :name="s.icon" :size="21" />
              <span class="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold text-white" style="background: var(--primary-strong)">{{ i + 1 }}</span>
            </span>
            <span class="text-[15px] leading-snug">{{ s.text }}</span>
          </li>
        </ol>

        <p v-if="!here(tab)" class="mt-4 rounded-2xl bg-surface2 p-3 text-center text-[13px] text-muted">
          Abra <b class="text-ink">{{ host }}</b> no navegador do seu {{ tab === 'ios' ? 'iPhone' : 'Android' }} e siga os passos acima.
        </p>
      </template>
    </div>
  </Sheet>
</template>
