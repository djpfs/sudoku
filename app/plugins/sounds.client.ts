import { preloadSounds } from '~/utils/feedback'

export default defineNuxtPlugin(() => {
  const settings = useSettings()
  const unlock = () => {
    if (!settings.value.sound) return
    preloadSounds()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
  watch(
    () => settings.value.sound,
    (on) => on && preloadSounds(),
  )
})
