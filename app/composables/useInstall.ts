interface PromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: string }>
}

const deferred = shallowRef<PromptEvent | null>(null)
let bound = false

export function useInstall() {
  if (!bound && typeof window !== 'undefined') {
    bound = true
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault()
      deferred.value = e as PromptEvent
    })
    window.addEventListener('appinstalled', () => (deferred.value = null))
  }
  const canInstall = computed(() => !!deferred.value)
  async function install() {
    const e = deferred.value
    if (!e) return
    await e.prompt()
    await e.userChoice.catch(() => null)
    deferred.value = null
  }
  return { canInstall, install }
}
