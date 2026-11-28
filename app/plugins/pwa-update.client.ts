export default defineNuxtPlugin(() => {
  startUpdates(String(useRuntimeConfig().app.buildId ?? ''))
})
