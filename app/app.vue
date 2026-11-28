<script setup lang="ts">
const route = useRoute()
const settings = useSettings()
const theme = useResolvedTheme()
const showTabs = computed(() => route.path !== '/game')
const themeColors = { light: '#f2f4f8', sepia: '#efe6d2', dark: '#111216' }

useHead({
  htmlAttrs: { lang: 'pt-BR' },
  meta: [{ name: 'theme-color', content: computed(() => themeColors[theme.value]), key: 'theme-color' }],
})

watchEffect(() => {
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = theme.value
})

useGame()
persisted<string>('sudoku:firstSeen', () => dateKey())

watch(
  () => settings.value.saveGame,
  (v) => setPersist('sudoku:game', v),
  { immediate: true },
)
</script>

<template>
  <NuxtPwaManifest />
  <NuxtPage />
  <TabBar v-if="showTabs" />
  <Loader />
  <UpdatePrompt />
  <InstallSheet />
  <div
    class="pointer-events-none fixed inset-0 z-[100] bg-black transition-opacity"
    :style="{ opacity: Math.max(0, 1 - settings.brightness) * 0.85 }"
    aria-hidden="true"
  />
</template>
