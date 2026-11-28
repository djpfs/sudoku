<script setup lang="ts">
const { exportData, importData, deleteAll, usage, lastBackup } = useData()
const storage = useStorageStatus()
const { state: cloud, deleteCloud } = useCloud()
const confirmCloud = ref(false)
const { installed } = useInstall()
const confirm = ref(false)
const failed = ref(false)
const size = ref(0)
onMounted(() => (size.value = usage()))

async function doImport() {
  failed.value = false
  const ok = await importData()
  if (!ok) failed.value = true
}

const rights = [
  { icon: 'info', title: 'Saber quais dados existem', text: 'O app guarda apenas suas configurações, o jogo em andamento, o histórico de partidas e as solicitações de ajuda que você criar. Se você entrar com Google, histórico, prêmios e configurações também ficam na sua conta.' },
  { icon: 'download', title: 'Acessar e levar seus dados', text: 'Baixe tudo em um arquivo JSON legível e importe em outro aparelho quando quiser.' },
  { icon: 'pencil', title: 'Corrigir', text: 'Ajuste preferências a qualquer momento em Configurações e Preferências de privacidade.' },
  { icon: 'trash', title: 'Eliminar', text: 'Apague definitivamente todos os dados deste aparelho com um toque.' },
]
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Direito à privacidade" back />
    <div class="flex flex-col gap-4 px-4 pt-6">
      <div class="hero flex items-center gap-4 rounded-[24px] p-5 text-white">
        <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/20"><Icon name="shield" :size="30" /></span>
        <div>
          <div class="text-lg font-extrabold leading-tight">Seus dados ficam com você</div>
          <div class="mt-1 text-sm">Sem anúncios, cookies de rastreamento ou analytics. A conta Google é opcional e serve só para guardar seu progresso.</div>
        </div>
      </div>

      <p class="px-2 text-[14px] leading-relaxed text-muted">De acordo com a Lei Geral de Proteção de Dados (LGPD), você tem direito de acesso, correção, portabilidade e eliminação dos seus dados. Como tudo fica armazenado apenas neste aparelho, você exerce esses direitos diretamente aqui.</p>

      <div class="card overflow-hidden">
        <div v-for="r in rights" :key="r.title" class="right flex gap-4 p-4">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style="background: var(--primary-soft); color: var(--primary)"><Icon :name="r.icon" :size="20" /></span>
          <div>
            <div class="font-bold">{{ r.title }}</div>
            <div class="mt-0.5 text-[14px] leading-relaxed text-muted">{{ r.text }}</div>
          </div>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="status flex items-center justify-between gap-3 px-5 py-3.5">
          <span>Armazenamento permanente</span>
          <span class="text-right font-semibold" :style="{ color: storage.persisted ? 'var(--primary)' : 'var(--muted)' }">
            {{ storage.persisted ? 'Ativado' : storage.supported ? 'Não garantido' : 'Indisponível' }}
          </span>
        </div>
        <div class="status flex items-center justify-between gap-3 px-5 py-3.5">
          <span>Último backup</span>
          <span class="font-semibold text-muted">{{ lastBackup ? formatDate(lastBackup) : 'Nunca' }}</span>
        </div>
        <div class="status flex items-center justify-between gap-3 px-5 py-3.5">
          <span>Espaço usado</span>
          <span class="font-semibold text-muted">{{ (size / 1024).toFixed(1) }} KB</span>
        </div>
      </div>
      <p v-if="!storage.persisted" class="px-2 text-[13px] leading-relaxed text-muted">
        {{ installed ? 'O sistema ainda não garantiu que os dados ficarão guardados para sempre.' : 'Jogando pelo navegador, o iPhone pode apagar os dados de sites que ficam alguns dias sem uso.' }}
        Para não perder nada, entre com sua conta Google em Configurações ou exporte um backup de vez em quando.
      </p>

      <div class="flex flex-col gap-3">
        <button class="press w-full rounded-full py-4 font-bold text-white" style="background: var(--primary-strong)" @click="exportData">Exportar meus dados</button>
        <button class="press w-full rounded-full bg-surface py-4 font-bold text-primary" @click="doImport">Importar dados</button>
        <p v-if="failed" class="text-center text-sm" style="color: var(--danger)">Arquivo inválido. Use um arquivo exportado por este app.</p>
        <button class="press w-full rounded-full py-4 font-bold" style="color: var(--danger)" @click="confirm = true">Apagar os dados deste aparelho</button>
        <button v-if="cloud.user" class="press w-full rounded-full py-4 font-bold" style="color: var(--danger)" @click="confirmCloud = true">Apagar meus dados da nuvem</button>
      </div>
    </div>

    <Sheet v-model="confirmCloud">
      <div class="p-6 text-center">
        <h3 class="text-xl font-bold">Apagar dados da nuvem?</h3>
        <p class="mt-2 text-sm text-muted">O progresso guardado na sua conta Google será removido e você sairá da conta. Os dados deste aparelho continuam aqui.</p>
        <button class="press mt-6 w-full rounded-full py-4 font-bold text-white" style="background: var(--danger)" @click="(confirmCloud = false), deleteCloud()">Apagar da nuvem</button>
        <button class="press mt-2 w-full rounded-full py-4 font-semibold text-primary" @click="confirmCloud = false">Cancelar</button>
      </div>
    </Sheet>

    <Sheet v-model="confirm">
      <div class="p-6 text-center">
        <h3 class="text-xl font-bold">Apagar todos os dados?</h3>
        <p class="mt-2 text-sm text-muted">Histórico, estatísticas, prêmios, níveis desbloqueados, jogo em andamento, solicitações e configurações serão removidos deste aparelho. Essa ação não pode ser desfeita.</p>
        <button class="press mt-6 w-full rounded-full py-4 font-bold text-white" style="background: var(--danger)" @click="deleteAll">Apagar tudo</button>
        <button class="press mt-2 w-full rounded-full py-4 font-semibold text-primary" @click="confirm = false">Cancelar</button>
      </div>
    </Sheet>
  </div>
</template>

<style scoped>
.hero {
  background: linear-gradient(140deg, #5e5ce6 0%, #2f86f0 100%);
  box-shadow: 0 14px 34px rgba(80, 90, 240, 0.3);
}
.status + .status {
  border-top: 1px solid var(--line);
}
.right + .right {
  border-top: 1px solid var(--line);
}
</style>
