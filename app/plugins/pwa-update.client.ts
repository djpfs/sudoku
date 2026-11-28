export default defineNuxtPlugin((nuxtApp) => {
  let registration: ServiceWorkerRegistration | undefined
  let last = 0

  const check = () => {
    if (!registration || registration.installing || !navigator.onLine) return
    if (Date.now() - last < 30000) return
    last = Date.now()
    registration.update().catch(() => {})
  }

  nuxtApp.hook('service-worker:registered', ({ registration: r }) => {
    registration = r
    check()
  })

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') check()
  })
  window.addEventListener('online', check)
  window.addEventListener('focus', check)
})
