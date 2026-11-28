const KEYS = ['sudoku:settings', 'sudoku:history', 'sudoku:game', 'sudoku:requests', 'sudoku:lessons', 'sudoku:firstSeen']

export function useData() {
  function exportData() {
    const data: Record<string, unknown> = { app: 'sudoku', version: 2, exportedAt: new Date().toISOString() }
    for (const k of KEYS) {
      const raw = localStorage.getItem(k)
      if (raw) data[k] = JSON.parse(raw)
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sudoku-dados-${dateKey()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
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

  return { exportData, importData, deleteAll, usage }
}
