import type { WinSummary } from '~/composables/useGame'
import { levelInfo } from './sudoku'
import { formatLongDate, formatNumber, formatTime } from './format'

const W = 1080
const H = 1350
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Rounded", "Segoe UI", Roboto, Inter, system-ui, sans-serif'

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export function shareTitle(s: WinSummary) {
  const lvl = levelInfo(s.level).name
  if (s.weekly) return `Desafio semanal · ${lvl}`
  if (s.daily) return `Desafio diário · ${formatLongDate(s.daily)}`
  return s.zen ? `${lvl} · Modo zen` : `Sudoku ${lvl}`
}

export function shareText(s: WinSummary, url: string) {
  const lvl = levelInfo(s.level).name
  const what = s.weekly ? `o desafio semanal (${lvl})` : s.daily ? `o desafio diário de ${formatLongDate(s.daily)} (${lvl})` : `um sudoku ${lvl}`
  const how = s.zen ? ' no modo zen' : ` em ${formatTime(s.time)} com ${formatNumber(s.score)} pontos`
  return `Resolvi ${what}${how} no Sudoku.app. Consegue me vencer? ${url}`
}

export async function renderShareCard(s: WinSummary, host: string): Promise<Blob | null> {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const bg = ctx.createRadialGradient(W / 2, 0, 80, W / 2, H * 0.4, H)
  bg.addColorStop(0, '#4aa3ff')
  bg.addColorStop(0.45, '#2f7bf0')
  bg.addColorStop(1, '#1a46a8')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.save()
  ctx.globalAlpha = 0.08
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 3
  const gx = 640
  const gy = -120
  const cell = 70
  for (let k = 0; k <= 9; k++) {
    ctx.lineWidth = k % 3 === 0 ? 7 : 3
    ctx.beginPath()
    ctx.moveTo(gx + k * cell, gy)
    ctx.lineTo(gx + k * cell, gy + 9 * cell)
    ctx.moveTo(gx, gy + k * cell)
    ctx.lineTo(gx + 9 * cell, gy + k * cell)
    ctx.stroke()
  }
  ctx.restore()

  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `800 64px ${FONT}`
  ctx.fillText('Sudoku.app', W / 2, 150)

  ctx.font = `600 40px ${FONT}`
  ctx.globalAlpha = 0.85
  ctx.fillText(shareTitle(s), W / 2, 222)
  ctx.globalAlpha = 1

  const cx = W / 2
  const cy = 420
  const glow = ctx.createRadialGradient(cx - 40, cy - 40, 20, cx, cy, 150)
  glow.addColorStop(0, '#ffe27a')
  glow.addColorStop(1, '#ffb400')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(cx, cy, 140, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#8a5300'
  ctx.lineWidth = 12
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - 55, cy - 70)
  ctx.lineTo(cx + 55, cy - 70)
  ctx.lineTo(cx + 55, cy - 10)
  ctx.quadraticCurveTo(cx + 55, cy + 40, cx, cy + 40)
  ctx.quadraticCurveTo(cx - 55, cy + 40, cx - 55, cy - 10)
  ctx.closePath()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(cx - 55, cy - 50)
  ctx.quadraticCurveTo(cx - 100, cy - 50, cx - 85, cy - 5)
  ctx.quadraticCurveTo(cx - 75, cy + 15, cx - 45, cy + 15)
  ctx.moveTo(cx + 55, cy - 50)
  ctx.quadraticCurveTo(cx + 100, cy - 50, cx + 85, cy - 5)
  ctx.quadraticCurveTo(cx + 75, cy + 15, cx + 45, cy + 15)
  ctx.moveTo(cx, cy + 40)
  ctx.lineTo(cx, cy + 75)
  ctx.moveTo(cx - 40, cy + 85)
  ctx.lineTo(cx + 40, cy + 85)
  ctx.stroke()

  ctx.fillStyle = '#fff'
  if (s.zen) {
    ctx.font = `800 120px ${FONT}`
    ctx.fillText('Resolvido!', W / 2, 760)
    ctx.font = `600 44px ${FONT}`
    ctx.globalAlpha = 0.85
    ctx.fillText('No modo zen, sem pressa', W / 2, 830)
    ctx.globalAlpha = 1
  } else {
    ctx.font = `600 38px ${FONT}`
    ctx.globalAlpha = 0.8
    ctx.fillText('TEMPO', W / 2, 655)
    ctx.globalAlpha = 1
    ctx.font = `800 150px ${FONT}`
    ctx.fillText(formatTime(s.time), W / 2, 800)
  }

  const stats = s.zen
    ? [
        ['Nível', levelInfo(s.level).name],
        ['Erros', String(s.mistakes)],
        ['Dicas', String(s.hints)],
      ]
    : [
        ['Pontos', formatNumber(s.score)],
        ['Erros', String(s.mistakes)],
        ['Dicas', String(s.hints)],
      ]
  const boxW = 280
  const gap = 30
  const startX = (W - (boxW * 3 + gap * 2)) / 2
  stats.forEach(([label, value], k) => {
    const x = startX + k * (boxW + gap)
    ctx.fillStyle = 'rgba(255,255,255,0.14)'
    rounded(ctx, x, 900, boxW, 170, 36)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.font = `800 ${value!.length > 7 ? 46 : 58}px ${FONT}`
    ctx.fillText(value!, x + boxW / 2, 990)
    ctx.font = `600 32px ${FONT}`
    ctx.globalAlpha = 0.8
    ctx.fillText(label!, x + boxW / 2, 1040)
    ctx.globalAlpha = 1
  })

  ctx.fillStyle = '#fff'
  ctx.font = `800 52px ${FONT}`
  ctx.fillText('Consegue me vencer?', W / 2, 1185)
  ctx.font = `600 36px ${FONT}`
  ctx.globalAlpha = 0.8
  ctx.fillText(host, W / 2, 1245)
  ctx.globalAlpha = 1

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'))
}

export async function shareResult(s: WinSummary): Promise<'shared' | 'downloaded' | 'copied' | 'cancelled' | 'failed'> {
  const url = location.origin
  const text = shareText(s, url)
  try {
    const blob = await renderShareCard(s, location.host)
    if (blob) {
      const file = new File([blob], 'sudoku-resultado.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, title: 'Sudoku.app' })
        return 'shared'
      }
      if (navigator.share) {
        await navigator.share({ text, title: 'Sudoku.app', url })
        return 'shared'
      }
      const href = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = href
      a.download = 'sudoku-resultado.png'
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(href), 2000)
      try {
        await navigator.clipboard.writeText(text)
      } catch {}
      return 'downloaded'
    }
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch (e) {
    if ((e as Error).name === 'AbortError') return 'cancelled'
    try {
      await navigator.clipboard.writeText(text)
      return 'copied'
    } catch {
      return 'failed'
    }
  }
}
