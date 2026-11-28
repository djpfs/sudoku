const DEFER_KEY = 'sudoku:updateDeferred'

const state = reactive({
  available: false,
  dismissed: false,
  applying: false,
  checking: false,
  supported: false,
  failed: false,
  offline: 'pending' as 'pending' | 'ready' | 'unavailable',
  lastCheck: 0,
  current: '',
  remote: '',
})

let registration: ServiceWorkerRegistration | null = null
let started = false
let booting = true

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

async function hardReload() {
  try {
    const regs = await navigator.serviceWorker.getRegistrations()
    await Promise.all(regs.map((r) => r.unregister()))
    const keys = await caches.keys()
    await Promise.all(keys.map((k) => caches.delete(k)))
  } catch {}
  location.reload()
}

function apply() {
  if (state.applying) return
  state.applying = true
  setDeferred(false)
  const waiting = registration?.waiting
  if (!waiting) {
    hardReload()
    return
  }
  let done = false
  const reload = () => {
    if (done) return
    done = true
    location.reload()
  }
  navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true })
  waiting.postMessage({ type: 'SKIP_WAITING' })
  setTimeout(() => {
    if (done) return
    done = true
    hardReload()
  }, 5000)
}

function found() {
  if (booting && isDeferred()) {
    apply()
    return
  }
  state.available = true
}

function hasWaiting() {
  return !!registration?.waiting && !!registration.active
}

function track(r: ServiceWorkerRegistration) {
  r.addEventListener('updatefound', () => {
    const sw = r.installing
    if (!sw) return
    sw.addEventListener('statechange', () => {
      if (sw.state === 'installed' && r.active) found()
    })
  })
}

async function remoteBuild() {
  try {
    const res = await fetch(`/_nuxt/builds/latest.json?t=${Date.now()}`, { cache: 'no-store' })
    if (!res.ok) return ''
    const data = await res.json()
    return typeof data?.id === 'string' ? data.id : ''
  } catch {
    return ''
  }
}

function waitInstall(timeout: number) {
  const sw = registration?.installing
  if (!sw) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const end = () => {
      if (sw.state !== 'installing') resolve()
    }
    sw.addEventListener('statechange', end)
    setTimeout(resolve, timeout)
  })
}

async function check(force = false) {
  if (!navigator.onLine) return state.available
  if (!force && Date.now() - state.lastCheck < 30000) return state.available
  if (state.checking) return state.available
  state.lastCheck = Date.now()
  state.checking = true
  state.failed = false
  try {
    const remote = await remoteBuild()
    state.remote = remote
    if (!remote) state.failed = true
    if (registration) {
      try {
        await registration.update()
      } catch {}
      await new Promise((r) => setTimeout(r, 400))
      await waitInstall(20000)
    }
    const newer = !!remote && !!state.current && remote !== state.current
    if (hasWaiting() || newer) found()
  } finally {
    state.checking = false
  }
  return state.available
}

export async function startUpdates(current: string) {
  if (started || typeof window === 'undefined') return
  started = true
  state.current = current
  setTimeout(() => (booting = false), 10000)
  if (!('serviceWorker' in navigator)) {
    state.offline = 'unavailable'
    check(true)
    return
  }
  state.supported = true
  if (navigator.serviceWorker.controller) state.offline = 'ready'
  try {
    registration = await navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
  } catch {
    state.offline = navigator.serviceWorker.controller ? 'ready' : 'unavailable'
  }
  navigator.serviceWorker.ready.then(() => (state.offline = 'ready'))
  navigator.serviceWorker.addEventListener('controllerchange', () => (state.offline = 'ready'))
  if (registration) {
    track(registration)
    if (hasWaiting()) found()
  }
  await check(true)
  booting = false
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
