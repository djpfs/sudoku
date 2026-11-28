export type ThemeMode = 'auto' | 'light' | 'sepia' | 'dark'

export interface Settings {
  theme: ThemeMode
  lightVariant: 'light' | 'sepia'
  brightness: number
  sound: boolean
  vibration: boolean
  solvedAnimation: boolean
  autoLock: boolean
  timer: boolean
  animatedScore: boolean
  statsMessages: boolean
  smartHints: boolean
  sameNumberInput: boolean
  mistakeLimit: boolean
  autoCheck: boolean
  highlightDuplicates: boolean
  highlightAreas: boolean
  highlightIdentical: boolean
  hideUsed: boolean
  showRemaining: boolean
  highlightPossible: boolean
  bigNumbers: boolean
  reduceMotion: boolean
  backupReminder: boolean
  autoRemoveNotes: boolean
  highlightCombos: boolean
  bestMove: boolean
  saveGame: boolean
  recordAbandoned: boolean
}

export const defaultSettings = (): Settings => ({
  theme: 'auto',
  lightVariant: 'light',
  brightness: 1,
  sound: false,
  vibration: true,
  solvedAnimation: true,
  autoLock: false,
  timer: true,
  animatedScore: true,
  statsMessages: true,
  smartHints: true,
  sameNumberInput: true,
  mistakeLimit: false,
  autoCheck: false,
  highlightDuplicates: true,
  highlightAreas: true,
  highlightIdentical: true,
  hideUsed: true,
  showRemaining: true,
  highlightPossible: true,
  bigNumbers: false,
  reduceMotion: false,
  backupReminder: true,
  autoRemoveNotes: true,
  highlightCombos: true,
  bestMove: true,
  saveGame: true,
  recordAbandoned: true,
})

export const useSettings = () => persisted<Settings>('sudoku:settings', defaultSettings, true)

const systemDark = ref(false)
let mediaBound = false

export function useResolvedTheme() {
  const settings = useSettings()
  if (!mediaBound && typeof window !== 'undefined' && window.matchMedia) {
    mediaBound = true
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    systemDark.value = mq.matches
    mq.addEventListener('change', (e) => (systemDark.value = e.matches))
  }
  return computed<'light' | 'sepia' | 'dark'>(() => {
    const t = settings.value.theme
    if (t === 'auto') return systemDark.value ? 'dark' : settings.value.lightVariant
    return t
  })
}
