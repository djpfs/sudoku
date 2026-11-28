const editable = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest('input, textarea, select, [contenteditable="true"]')

export default defineNuxtPlugin(() => {
  const block = (e: Event) => {
    if (!editable(e.target)) e.preventDefault()
  }
  document.addEventListener('contextmenu', block)
  document.addEventListener('selectstart', block)
  document.addEventListener('copy', block)
  document.addEventListener('cut', block)
  document.addEventListener('dragstart', (e) => e.preventDefault())
  document.addEventListener('gesturestart', (e) => e.preventDefault())

  const internal = (e: MouseEvent) => {
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null
    if (!a) return null
    const href = a.getAttribute('href') ?? ''
    return href.startsWith('/') ? href : null
  }

  document.addEventListener(
    'click',
    (e) => {
      if (!(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return
      const href = internal(e)
      if (!href) return
      e.preventDefault()
      e.stopPropagation()
      navigateTo(href)
    },
    true,
  )

  document.addEventListener(
    'auxclick',
    (e) => {
      if (internal(e)) e.preventDefault()
    },
    true,
  )
  document.addEventListener(
    'mousedown',
    (e) => {
      if (e.button === 1 && internal(e)) e.preventDefault()
    },
    true,
  )
})
