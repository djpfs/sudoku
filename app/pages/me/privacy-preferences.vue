<script setup lang="ts">
const s = useSettings()
const cloud = useCloud().state
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Preferências de privacidade" back />
    <div class="flex flex-col gap-4 px-4 pt-6">
      <SettingRow v-model="s.saveGame" label="Salvar jogo em andamento" description="Guarda a partida atual para você continuar depois de fechar o app. Desligado, a partida é descartada ao sair." />
      <SettingRow v-model="s.recordAbandoned" label="Registrar partidas abandonadas" description="Inclui no histórico e nas estatísticas as partidas que você deixou sem terminar." />

      <div class="card overflow-hidden">
        <div v-for="item in [
          { icon: 'shield', label: 'Anúncios personalizados', value: 'Nunca' },
          { icon: 'chart', label: 'Coleta de métricas e analytics', value: 'Desativada' },
          { icon: 'user', label: 'Conta', value: cloud.user ? 'Google conectada' : 'Opcional' },
          { icon: 'monitor', label: 'Onde os dados ficam', value: cloud.user ? 'Aparelho e nuvem' : 'Neste aparelho' },
        ]" :key="item.label" class="info flex min-h-[56px] items-center gap-4 px-5 py-3">
          <Icon :name="item.icon" :size="20" class="text-muted" />
          <span class="flex-1 text-[15px] font-medium">{{ item.label }}</span>
          <span class="text-[14px] font-semibold text-primary">{{ item.value }}</span>
        </div>
      </div>
      <p class="px-2 text-[13px] leading-relaxed text-muted">Sem conta, nada sai do seu aparelho. Se você entrar com Google em Configurações, histórico, prêmios e configurações também são guardados na sua conta no Firebase (Google), visíveis só para você. Para baixar ou apagar seus dados, acesse Direito à privacidade.</p>
      <NuxtLink to="/me/privacy-rights" class="card press flex items-center justify-between px-5 py-4 font-semibold text-primary">
        Direito à privacidade
        <Icon name="chevron" :size="18" />
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.info + .info {
  border-top: 1px solid var(--line);
}
</style>
