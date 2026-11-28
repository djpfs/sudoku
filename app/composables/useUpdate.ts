const DEFER_KEY = 'sudoku:updateDeferred'

const state = reactive({
  available: false,
  dismissed: false,
  applying: false,
  checking: false,
  supported: false,
  offline: 'pending' as 'pending' | 'ready' | 'unavailable',
  lastCheck: 0,
})

let registration: ServiceWorkerRegistration | null = null
let started = false
const bootAt = Date.now()

function hasController() {
  return !!navigator.serviceWorker?.controller
}

function setDeferred(v: boolean) {
  try {
    if (v) localStorage.setItem(DEFER_KEY, '1')
    else localStorage.removeItem(DEFER_KEY)
  } catch {}
}

function isDeferred() {
  try {
    return localStorage.getItem(DEFER_KEY) === '1'
  } catch {
    return false
  }
}

function apply() {
  state.applying = true
  setDeferred(false)
  const waiting = registration?.waiting
  if (!waiting) {
    location.reload()
    return
  }
  let reloaded = false
  const reload = () => {
    if (reloaded) return
    reloaded = true
    location.reload()
  }
  navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true })
  waiting.postMessage({ type: 'SKIP_WAITING' })
  setTimeout(reload, 4000)
}

function onWaiting() {
  if (!hasController()) return
  if (isDeferred() && Date.now() - bootAt < 8000) {
    apply()
    return
  }
  state.available = true
}

function track(r: ServiceWorkerRegistration) {
  if (r.waiting) onWaiting()
  r.addEventListener('updatefound', () => {
    const sw = r.installing
    if (!sw) return
    sw.addEventListener('statechange', () => {
      if (sw.state === 'installed') onWaiting()
    })
  })
}

async function check(force = false) {
  if (!registration || !navigator.onLine) return false
  if (!force && Date.now() - state.lastCheck < 30000) return state.available
  state.lastCheck = Date.now()
  state.checking = true
  try {
    await registration.update()
    await new Promise((r) => setTimeout(r, 300))
    const installing = registration.installing
    if (installing) {
      await new Promise<void>((resolve) => {
        const done = () => {
          if (installing.state === 'installed' || installing.state === 'redundant' || installing.state === 'activated') resolve()
        }
        installing.addEventListener('statechange', done)
        setTimeout(resolve, 15000)
      })
    }
    if (registration.waiting) onWaiting()
  } catch {
  } finally {
    state.checking = false
  }
  return state.available
}

export async function startUpdates() {
  if (started || typeof window === 'undefined') return
  started = true
  if (!('serviceWorker' in navigator)) {
    state.offline = 'unavailable'
    return
  }
  state.supported = true
  if (hasController()) state.offline = 'ready'
  try {
    registration = await navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
  } catch {
    state.offline = hasController() ? 'ready' : 'unavailable'
    return
  }
  navigator.serviceWorker.ready.then(() => (state.offline = 'ready'))
  navigator.serviceWorker.addEventListener('controllerchange', () => (state.offline = 'ready'))
  track(registration)
  check(true)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') check()
  })
  window.addEventListener('focus', () => check())
  window.addEventListener('online', () => check(true))
  setInterval(() => check(), 15 * 60 * 1000)
}

export function useUpdate() {
  return {
    state,
    apply,
    check,
    later() {
      state.dismissed = true
      setDeferred(true)
    },
  }
}
