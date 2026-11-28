<script setup lang="ts">
const props = defineProps<{ title: string; back?: boolean | string }>()
const router = useRouter()

function goBack() {
  if (typeof props.back === 'string') return navigateTo(props.back)
  if (window.history.state?.back) return router.back()
  navigateTo('/me')
}
</script>

<template>
  <header class="sticky top-0 z-20 border-b pt-safe backdrop-blur-xl" style="background: var(--tab); border-color: var(--line)">
    <div class="relative mx-auto flex h-14 max-w-xl items-center justify-center px-14">
      <button v-if="back" class="press absolute left-2 flex h-10 w-10 items-center justify-center rounded-full text-primary" aria-label="Voltar" @click="goBack">
        <Icon name="back" :size="26" :stroke="2.4" />
      </button>
      <h1 class="truncate text-[17px] font-bold">{{ title }}</h1>
      <div class="absolute right-2"><slot name="right" /></div>
    </div>
  </header>
</template>
