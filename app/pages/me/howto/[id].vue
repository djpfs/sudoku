<script setup lang="ts">
import { GROUPS, LESSONS, lessonById } from '~/utils/lessons'

const route = useRoute()
const done = persisted<string[]>('sudoku:lessons', () => [])
const lesson = computed(() => lessonById(route.params.id as string))
const step = ref(0)

watch(
  () => route.params.id,
  () => (step.value = 0),
)

if (!lesson.value) navigateTo('/me/howto', { replace: true })

const index = computed(() => (lesson.value ? LESSONS.indexOf(lesson.value) : -1))
const next = computed(() => LESSONS[index.value + 1])
const current = computed(() => lesson.value?.steps[step.value])
const isLast = computed(() => !!lesson.value && step.value === lesson.value.steps.length - 1)
const groupName = computed(() => GROUPS.find((g) => g.id === lesson.value?.group)?.title ?? '')

watch(
  isLast,
  (v) => {
    if (v && lesson.value && !done.value.includes(lesson.value.id)) done.value.push(lesson.value.id)
  },
  { immediate: true },
)

function go(n: number) {
  if (!lesson.value) return
  step.value = Math.min(lesson.value.steps.length - 1, Math.max(0, step.value + n))
}

let startX = 0
const touchStart = (e: TouchEvent) => (startX = e.touches[0]!.clientX)
const touchEnd = (e: TouchEvent) => {
  const dx = e.changedTouches[0]!.clientX - startX
  if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
}
</script>

<template>
  <div v-if="lesson && current" class="mx-auto flex min-h-[100dvh] max-w-xl flex-col pb-[calc(env(safe-area-inset-bottom)+92px)]">
    <PageHeader :title="lesson.title" back="/me/howto" />
    <div class="flex flex-1 flex-col px-4 pt-4">
      <div class="mb-3 flex items-center justify-between text-[13px] font-semibold text-muted">
        <span>{{ groupName }}</span>
        <span>Passo {{ step + 1 }} de {{ lesson.steps.length }}</span>
      </div>
      <div class="mx-auto w-[min(100%,max(260px,calc(100dvh-400px)))]" @touchstart.passive="touchStart" @touchend.passive="touchEnd">
        <MiniGrid
          :values="lesson.values"
          :notes="current.notes ?? lesson.notes"
          :area="current.area"
          :focus="current.focus"
          :same="current.same"
          :keep="current.keep"
          :drop="current.drop"
          :fill="current.fill"
        />
      </div>
      <div class="mt-3 flex justify-center gap-1.5">
        <button
          v-for="(_, i) in lesson.steps"
          :key="i"
          class="h-2 rounded-full transition-all"
          :style="{ width: i === step ? '22px' : '8px', background: i === step ? 'var(--primary)' : 'var(--surface-2)' }"
          :aria-label="`Passo ${i + 1}`"
          @click="step = i"
        />
      </div>
      <Transition name="fade" mode="out-in">
        <p :key="step" class="card mt-4 p-5 text-[15.5px] leading-relaxed">{{ current.text }}</p>
      </Transition>
      <div v-if="current.keep || current.drop" class="mt-3 flex flex-wrap gap-4 px-2 text-[12px] font-semibold text-muted">
        <span v-if="current.keep" class="flex items-center gap-1.5"><span class="h-3 w-3 rounded-[3px]" style="background: #2fb36b" />Candidato importante</span>
        <span v-if="current.drop" class="flex items-center gap-1.5"><span class="h-3 w-3 rounded-[3px]" style="background: var(--danger)" />Candidato eliminado</span>
      </div>

      <div class="mt-auto flex gap-3 pt-6">
        <button class="press flex-1 rounded-full bg-surface py-4 font-bold text-primary disabled:opacity-40" :disabled="step === 0" @click="go(-1)">Anterior</button>
        <button v-if="!isLast" class="press flex-1 rounded-full py-4 font-bold text-white" style="background: var(--primary-strong)" @click="go(1)">Próximo</button>
        <NuxtLink v-else-if="next" :to="`/me/howto/${next.id}`" class="press flex-1 rounded-full py-4 text-center font-bold text-white" style="background: var(--primary-strong)">Próxima técnica</NuxtLink>
        <NuxtLink v-else to="/me/howto" class="press flex-1 rounded-full py-4 text-center font-bold text-white" style="background: var(--primary-strong)">Concluir</NuxtLink>
      </div>
    </div>
  </div>
</template>
