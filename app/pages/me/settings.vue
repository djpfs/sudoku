<script setup lang="ts">
import type { ThemeMode } from '~/composables/useSettings'

const s = useSettings()
const { installed, install, platform } = useInstall()
const { state: cloud, signIn, signOut, sync, prepare } = useCloud()
onMounted(() => prepare())
const busy = ref(false)
const signingIn = async () => {
  busy.value = true
  await signIn()
  busy.value = false
}
const signingOut = async () => {
  busy.value = true
  await signOut()
  busy.value = false
}
const syncedAgo = computed(() => (cloud.lastSync ? new Date(cloud.lastSync).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''))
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
      <div v-if="cloud.configured">
        <div class="px-5 pb-2 text-[13px] font-semibold uppercase tracking-wider text-muted">Conta</div>
        <div v-if="cloud.user" class="card p-4">
          <div class="flex items-center gap-3">
            <img v-if="cloud.user.photo" :src="cloud.user.photo" alt="" class="h-12 w-12 rounded-full" referrerpolicy="no-referrer" />
            <span v-else class="flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white" style="background: var(--primary-strong)">{{ cloud.user.name.charAt(0).toUpperCase() }}</span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-[16px] font-semibold">{{ cloud.user.name }}</span>
              <span class="block truncate text-[13px] text-muted">{{ cloud.user.email || 'Conta Google' }}</span>
            </span>
          </div>
          <div class="mt-3 flex items-center gap-2 text-[13px] text-muted">
            <Icon name="refresh" :size="15" :class="{ 'animate-spin': cloud.syncing }" />
            {{ cloud.syncing ? 'Sincronizando...' : syncedAgo ? `Progresso salvo na nuvem às ${syncedAgo}` : 'Progresso salvo na nuvem' }}
          </div>
          <div class="mt-4 flex gap-2">
            <button class="press flex-1 rounded-full bg-surface2 py-2.5 text-sm font-semibold text-primary disabled:opacity-60" :disabled="cloud.syncing || busy" @click="sync">Sincronizar agora</button>
            <button class="press flex-1 rounded-full bg-surface2 py-2.5 text-sm font-semibold text-muted disabled:opacity-60" :disabled="busy" @click="signingOut">Sair</button>
          </div>
        </div>
        <button v-else class="card press flex w-full items-center gap-4 p-4 text-left disabled:opacity-60" :disabled="busy" @click="signingIn">
          <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
            <svg viewBox="0 0 48 48" class="h-6 w-6"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          </span>
          <span class="flex-1">
            <span class="block text-[16px] font-semibold">{{ busy ? 'Entrando...' : 'Entrar com Google' }}</span>
            <span class="block text-[13px] leading-snug text-muted">Opcional. Salva seu progresso na nuvem e sincroniza entre aparelhos.</span>
          </span>
        </button>
        <p v-if="cloud.error" class="px-5 pt-2 text-[13px]" style="color: var(--danger)" role="alert">{{ cloud.error }}</p>
        <p v-else class="px-5 pt-2 text-[13px] leading-snug text-muted">O jogo continua funcionando sem conta e sem internet. Com a conta, histórico, prêmios, níveis desbloqueados e configurações ficam guardados com segurança.</p>
      </div>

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

      <div class="px-5 pt-2 text-[13px] font-semibold uppercase tracking-wider text-muted">Níveis</div>
      <SettingRow v-model="s.unlockAll" label="Liberar todos os níveis" description="Permite jogar Especialista, Mestre e Extremo sem vencer os níveis anteriores. Suas conquistas de desbloqueio continuam dependendo das vitórias" />

    </div>
  </div>
</template>

<style scoped>
.group-row + .group-row {
  border-top: 1px solid var(--line);
}
</style>
