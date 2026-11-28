import { effectScope, ref, watch, type Ref } from 'vue'

const cache = new Map<string, Ref<unknown>>()
const skip = new Set<string>()

export function setPersist(key: string, enabled: boolean) {
  if (enabled) {
    skip.delete(key)
    const r = cache.get(key)
    if (r) {
      try {
        localStorage.setItem(key, JSON.stringify(r.value))
      } catch {}
    }
  } else {
    skip.add(key)
    try {
      localStorage.removeItem(key)
    } catch {}
  }
}

export function persisted<T>(key: string, initial: () => T, merge = false): Ref<T> {
  if (cache.has(key)) return cache.get(key) as Ref<T>
  let value = initial()
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(key)
      if (raw !== null) {
        const parsed = JSON.parse(raw)
        value = merge && parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? { ...value, ...parsed } : parsed
      }
    } catch {}
  }
  const r = ref(value) as Ref<T>
  if (typeof localStorage !== 'undefined' && value !== null && value !== undefined && !skip.has(key)) {
    try {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }
  effectScope(true).run(() =>
    watch(
      r,
      (v) => {
        if (skip.has(key)) return
        try {
          if (v === null || v === undefined) localStorage.removeItem(key)
          else localStorage.setItem(key, JSON.stringify(v))
        } catch {}
      },
      { deep: true, flush: 'post' },
    ),
  )
  cache.set(key, r)
  return r
}
