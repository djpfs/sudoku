<script setup lang="ts">
interface HelpRequest {
  id: string
  category: string
  subject: string
  message: string
  createdAt: number
  sent: boolean
}

const requests = persisted<HelpRequest[]>('sudoku:requests', () => [])
const categories = ['Problema no jogo', 'Dúvida', 'Sugestão', 'Outro']
const form = reactive({ category: categories[0]!, subject: '', message: '' })
const composing = ref(false)
const notice = ref('')
const valid = computed(() => form.subject.trim().length > 2 && form.message.trim().length > 5)

function device() {
  return `${navigator.userAgent} | tela ${window.screen.width}x${window.screen.height} | ${navigator.onLine ? 'online' : 'offline'}`
}

function text(r: HelpRequest) {
  return `[${r.category}] ${r.subject}\n\n${r.message}\n\nCriada em ${formatDateTime(r.createdAt)}\nDispositivo: ${device()}`
}

function flash(msg: string) {
  notice.value = msg
  setTimeout(() => (notice.value = ''), 2200)
}

async function share(r: HelpRequest) {
  const body = text(r)
  try {
    if (navigator.share) {
      await navigator.share({ title: `Sudoku: ${r.subject}`, text: body })
      r.sent = true
      return
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return
  }
  try {
    await navigator.clipboard.writeText(body)
    r.sent = true
    flash('Solicitação copiada. Cole em um e-mail ou mensagem.')
  } catch {
    flash('Não foi possível copiar neste navegador.')
  }
}

function save() {
  if (!valid.value) return
  const r: HelpRequest = {
    id: Date.now().toString(36),
    category: form.category,
    subject: form.subject.trim(),
    message: form.message.trim(),
    createdAt: Date.now(),
    sent: false,
  }
  requests.value.unshift(r)
  form.subject = ''
  form.message = ''
  composing.value = false
  flash('Solicitação salva.')
}

function remove(id: string) {
  requests.value = requests.value.filter((r) => r.id !== id)
}
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Solicitações de ajuda" back>
      <template #right>
        <button class="press flex h-10 w-10 items-center justify-center rounded-full text-primary" aria-label="Nova solicitação" @click="composing = true">
          <Icon name="plus" :size="24" :stroke="2.4" />
        </button>
      </template>
    </PageHeader>
    <div class="flex flex-col gap-3 px-4 pt-6">
      <p class="px-2 text-[14px] leading-relaxed text-muted">
        Descreva o problema ou a sugestão. A solicitação fica salva neste aparelho e você pode enviá-la pelo app de e-mail ou mensagens, junto com os dados do aparelho que ajudam a investigar.
      </p>

      <div v-if="!requests.length" class="flex flex-col items-center py-14 text-center text-muted">
        <Icon name="mail" :size="48" :stroke="1.5" />
        <p class="mt-3 font-medium">Você ainda não criou solicitações.</p>
        <button class="press mt-5 rounded-full px-6 py-3 font-bold text-white" style="background: var(--primary-strong)" @click="composing = true">Nova solicitação</button>
      </div>

      <div v-for="r in requests" :key="r.id" class="card p-5">
        <div class="flex items-start gap-3">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 text-[12px] font-bold">
              <span class="rounded-full px-2 py-0.5" style="background: var(--primary-soft); color: var(--primary)">{{ r.category }}</span>
              <span :style="{ color: r.sent ? 'var(--primary)' : 'var(--muted)' }">{{ r.sent ? 'Enviada' : 'Não enviada' }}</span>
            </div>
            <div class="mt-2 font-bold">{{ r.subject }}</div>
            <p class="mt-1 line-clamp-3 whitespace-pre-line text-[14px] text-muted">{{ r.message }}</p>
            <div class="mt-2 text-[12px] text-muted">{{ formatDateTime(r.createdAt) }}</div>
          </div>
        </div>
        <div class="mt-4 flex gap-2">
          <button class="press flex-1 rounded-full py-2.5 text-sm font-bold text-white" style="background: var(--primary-strong)" @click="share(r)">{{ r.sent ? 'Enviar novamente' : 'Enviar' }}</button>
          <button class="press rounded-full bg-surface2 px-4 py-2.5 text-sm font-semibold text-muted" aria-label="Excluir" @click="remove(r.id)"><Icon name="trash" :size="18" /></button>
        </div>
      </div>
    </div>

    <Sheet v-model="composing">
      <form class="flex flex-col gap-3 p-5" @submit.prevent="save">
        <h3 class="text-center text-lg font-bold">Nova solicitação</h3>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="c in categories"
            :key="c"
            type="button"
            class="press rounded-full px-3.5 py-2 text-sm font-semibold"
            :style="form.category === c ? { background: 'var(--primary-strong)', color: '#fff' } : { background: 'var(--surface-2)', color: 'var(--muted)' }"
            @click="form.category = c"
          >
            {{ c }}
          </button>
        </div>
        <input v-model="form.subject" class="field" placeholder="Assunto" maxlength="80" />
        <textarea v-model="form.message" class="field min-h-[130px] resize-none" placeholder="Conte o que aconteceu ou o que você gostaria de ver no jogo" maxlength="2000" />
        <button type="submit" class="press mt-1 w-full rounded-full py-4 font-bold text-white disabled:opacity-40" style="background: var(--primary-strong)" :disabled="!valid">Salvar</button>
      </form>
    </Sheet>

    <Transition name="pop">
      <div v-if="notice" class="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+92px)] z-50 flex justify-center px-6">
        <div class="rounded-full px-5 py-3 text-sm font-semibold text-white shadow-xl" style="background: #1c2433">{{ notice }}</div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.field {
  width: 100%;
  border-radius: 14px;
  background: var(--surface-2);
  color: var(--text);
  padding: 14px 16px;
  font-size: 16px;
  outline: none;
  border: 2px solid transparent;
}
.field:focus {
  border-color: var(--primary);
}
.field::placeholder {
  color: var(--muted);
}
</style>
