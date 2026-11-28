const KEYS = ['sudoku:settings', 'sudoku:history', 'sudoku:game', 'sudoku:requests', 'sudoku:lessons', 'sudoku:firstSeen', 'sudoku:lastBackup']

const storage = reactive({ supported: false, persisted: null as boolean | null })

export async function protectStorage() {
  const s = typeof navigator !== 'undefined' ? navigator.storage : undefined
  if (!s?.persisted) return
  storage.supported = true
  try {
    storage.persisted = await s.persisted()
    if (!storage.persisted && s.persist) storage.persisted = await s.persist()
  } catch {
    storage.persisted = false
  }
}

export const useStorageStatus = () => storage

export function useData() {
  const lastBackup = persisted<number>('sudoku:lastBackup', () => 0)
  async function exportData(): Promise<'shared' | 'downloaded' | 'cancelled'> {
    const data: Record<string, unknown> = { app: 'sudoku', version: 2, exportedAt: new Date().toISOString() }
    for (const k of KEYS) {
      const raw = localStorage.getItem(k)
      if (raw) data[k] = JSON.parse(raw)
    }
    const name = `sudoku-backup-${dateKey()}.json`
    const json = JSON.stringify(data, null, 2)
    const mark = () => {
      try {
        localStorage.setItem('sudoku:lastBackup', JSON.stringify(Date.now()))
      } catch {}
      lastBackup.value = Date.now()
    }
    const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent))
    try {
      const file = new File([json], name, { type: 'application/json' })
      if (mobile && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Backup do Sudoku' })
        mark()
        return 'shared'
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled'
    }
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    mark()
    return 'downloaded'
  }

  function importData(): Promise<boolean> {
    return new Promise((resolve) => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'application/json,.json'
      input.onchange = async () => {
        const file = input.files?.[0]
        if (!file) return resolve(false)
        try {
          const data = JSON.parse(await file.text())
          if (data?.app !== 'sudoku') return resolve(false)
          for (const k of KEYS) {
            if (k in data) localStorage.setItem(k, JSON.stringify(data[k]))
          }
          resolve(true)
          location.reload()
        } catch {
          resolve(false)
        }
      }
      input.click()
    })
  }

  function deleteAll() {
    for (const k of KEYS) localStorage.removeItem(k)
    location.href = '/'
  }

  function usage() {
    let bytes = 0
    for (const k of KEYS) bytes += (localStorage.getItem(k) ?? '').length
    return bytes
  }

  return { exportData, importData, deleteAll, usage, lastBackup }
}
