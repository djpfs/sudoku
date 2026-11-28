interface PromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: string }>
}

export type Platform = 'ios' | 'android' | 'desktop'

const deferred = shallowRef<PromptEvent | null>(null)
const installed = ref(false)
const sheetOpen = ref(false)
const platform = ref<Platform>('desktop')
const iosBrowser = ref<'safari' | 'chrome' | 'other'>('safari')
let bound = false

function detect() {
  const ua = navigator.userAgent
  const ipadOs = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1
  if (/iPhone|iPad|iPod/.test(ua) || ipadOs) platform.value = 'ios'
  else if (/Android/i.test(ua)) platform.value = 'android'
  else platform.value = 'desktop'
  iosBrowser.value = /CriOS/.test(ua) ? 'chrome' : /FxiOS|EdgiOS|OPiOS/.test(ua) ? 'other' : 'safari'
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true
  installed.value = !!standalone
}

export function bindInstall() {
  if (bound || typeof window === 'undefined') return
  bound = true
  detect()
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred.value = e as PromptEvent
  })
  window.addEventListener('appinstalled', () => {
    deferred.value = null
    installed.value = true
    sheetOpen.value = false
  })
  window.matchMedia?.('(display-mode: standalone)').addEventListener('change', detect)
}

export function useInstall() {
  bindInstall()
  const canPrompt = computed(() => !!deferred.value)
  const isMobile = computed(() => platform.value !== 'desktop')

  async function prompt() {
    const e = deferred.value
    if (!e) return false
    await e.prompt()
    const choice = await e.userChoice.catch(() => null)
    deferred.value = null
    if (choice?.outcome === 'accepted') {
      installed.value = true
      sheetOpen.value = false
    }
    return true
  }

  async function install() {
    if (await prompt()) return
    sheetOpen.value = true
  }

  return { canPrompt, installed, platform, iosBrowser, isMobile, sheetOpen, install, prompt }
}
