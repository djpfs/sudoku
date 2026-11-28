<script setup lang="ts">
import type { ThemeMode } from '~/composables/useSettings'

const s = useSettings()
const { installed, install, platform } = useInstall()
const themes: { id: ThemeMode; label: string; icon: string }[] = [
  { id: 'auto', label: 'Automático', icon: 'monitor' },
  { id: 'light', label: 'Claro', icon: 'sun' },
  { id: 'sepia', label: 'Sépia', icon: 'book' },
  { id: 'dark', label: 'Escuro', icon: 'moon' },
]

const canVibrate = ref(true)
const canWake = ref(true)
onMounted(() => {
  canVibrate.value = 'vibrate' in navigator
  canWake.value = 'wakeLock' in navigator
})

function setTheme(id: ThemeMode) {
  s.value.theme = id
  if (id === 'light' || id === 'sepia') s.value.lightVariant = id
}
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Configurações" back />
    <div class="flex flex-col gap-4 px-4 pt-6">
      <div>
        <div class="px-5 pb-2 text-[13px] font-semibold uppercase tracking-wider text-muted">Aplicativo</div>
        <button class="card press flex w-full items-center gap-4 p-4 text-left" @click="install">
          <img src="/icon-192.png" alt="" class="h-12 w-12 rounded-[12px]" />
          <span class="flex-1">
            <span class="block text-[16px] font-semibold">{{ installed ? 'App instalado' : 'Instalar app' }}</span>
            <span class="block text-[13px] leading-snug text-muted">{{ installed ? 'Você está usando o app instalado.' : platform === 'desktop' ? 'Veja como instalar no iPhone e no Android' : 'Tela cheia, abre mais rápido e funciona offline' }}</span>
          </span>
          <Icon v-if="installed" name="check" :size="22" :stroke="2.6" class="text-primary" />
          <span v-else class="rounded-full px-4 py-2 text-sm font-bold text-white" style="background: var(--primary-strong)">Instalar</span>
        </button>
        <p class="px-5 pt-2 text-[13px] text-muted">Disponível para iPhone, iPad e Android. A experiência é melhor no app instalado.</p>
      </div>

      <div>
        <div class="px-5 pb-2 text-[13px] font-semibold uppercase tracking-wider text-muted">Aparência</div>
        <div class="card grid grid-cols-4 gap-1 p-1.5">
          <button
            v-for="t in themes"
            :key="t.id"
            class="press flex flex-col items-center gap-1.5 rounded-[15px] py-3 text-[13px] font-semibold"
            :style="s.theme === t.id ? { background: 'var(--primary-strong)', color: '#fff' } : { color: 'var(--muted)' }"
            @click="setTheme(t.id)"
          >
            <Icon :name="t.icon" :size="22" />
            {{ t.label }}
          </button>
        </div>
        <p class="px-5 pt-2 text-[13px] text-muted">O modo automático acompanha o tema claro ou escuro do sistema.</p>
      </div>

      <div class="card overflow-hidden">
        <label v-for="row in [
          { k: 'sound', l: 'Sons' },
          { k: 'vibration', l: 'Vibração' },
          { k: 'solvedAnimation', l: 'Animação de número solucionado' },
          { k: 'autoLock', l: 'Bloqueio automático' },
          { k: 'timer', l: 'Cronômetro' },
        ] as const" :key="row.k" class="group-row flex min-h-[56px] cursor-pointer items-center gap-4 px-5 py-3">
          <span class="flex-1 text-[16px] font-medium leading-snug">{{ row.l }}</span>
          <Toggle v-model="s[row.k]" />
        </label>
      </div>
      <p class="-mt-2 px-5 text-[13px] leading-snug text-muted">
        Com o bloqueio automático desligado, a tela permanece acesa durante a partida.<template v-if="!canWake"> Este navegador não permite manter a tela acesa.</template><template v-if="!canVibrate"> Este navegador não permite vibração (o Safari do iPhone não oferece esse recurso).</template>
      </p>

      <SettingRow v-model="s.animatedScore" label="Pontuação animada" description="Exibir pontos obtidos em cada jogada" />
      <SettingRow v-model="s.statsMessages" label="Mensagens estatísticas" description="Exibir mensagens sobre seu desempenho e recordes ao concluir um nível" />
      <SettingRow v-model="s.smartHints" label="Dicas inteligentes" description="As dicas educativas vão ensinar você como solucionar o sudoku" />
      <SettingRow v-model="s.sameNumberInput" label="Inserir mesmo número" description="Toque e segure um número para guardá-lo e usá-lo em várias células" />
      <SettingRow v-model="s.mistakeLimit" label="Limite de erros" description="Limite o número de erros possíveis a 3 por jogo" />
      <SettingRow v-model="s.autoCheck" label="Verificação automática de erros" description="Marcar números que não correspondem à solução final do sudoku" />
      <SettingRow v-model="s.highlightDuplicates" label="Destacar duplicados" description="Destacar números repetidos em cada linha, coluna e bloco" />
      <SettingRow v-model="s.highlightAreas" label="Destacar áreas" description="Destacar um bloco, coluna e linha para a célula selecionada" />
      <SettingRow v-model="s.highlightPossible" label="Destacar número escolhido" description="Ao tocar em um número do teclado, iluminar onde ele já está e marcar as células onde ele ainda pode entrar" />
      <SettingRow v-model="s.highlightIdentical" label="Destacar números idênticos" description="Ao selecionar uma célula com um número, o mesmo número é destacado em toda a tabela" />
      <SettingRow v-model="s.hideUsed" label="Ocultar números usados" description="Ocultar números que já foram colocados em 9 células diferentes" />
      <SettingRow v-model="s.showRemaining" label="Mostrar números restantes" description="Exibir abaixo de cada número do teclado quantas vezes ele ainda falta no tabuleiro" />
      <SettingRow v-model="s.autoRemoveNotes" label="Remover anotações automaticamente" description="Remover um número de todas as anotações quando ele for adicionado a uma célula" />
      <SettingRow v-model="s.highlightCombos" label="Destacar combos" description="Exibir efeitos animados quando você completa um grupo de células" />
      <SettingRow v-model="s.bestMove" label="Melhor jogada" description="Exibir uma mensagem após uma ótima jogada" />

      <div class="px-5 pt-2 text-[13px] font-semibold uppercase tracking-wider text-muted">Acessibilidade</div>
      <SettingRow v-model="s.bigNumbers" label="Números maiores" description="Aumenta os números e as anotações do tabuleiro e do teclado" />
      <SettingRow v-model="s.reduceMotion" label="Reduzir animações" description="Desliga efeitos de movimento. Também é ativado automaticamente quando o sistema pede menos movimento" />

      <div class="px-5 pt-2 text-[13px] font-semibold uppercase tracking-wider text-muted">Dados</div>
      <SettingRow v-model="s.backupReminder" label="Lembrete de backup" description="Avisar de tempos em tempos para exportar um backup do seu progresso" />
    </div>
  </div>
</template>

<style scoped>
.group-row + .group-row {
  border-top: 1px solid var(--line);
}
</style>
