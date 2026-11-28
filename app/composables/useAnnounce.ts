const live = reactive({ text: '', n: 0 })

export function announce(text: string) {
  live.n++
  live.text = ''
  const n = live.n
  setTimeout(() => {
    if (live.n === n) live.text = text
  }, 60)
}

export const useLiveRegion = () => live
