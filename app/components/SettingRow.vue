<script setup lang="ts">
defineProps<{ label: string; description?: string }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <div>
    <label class="card flex min-h-[56px] cursor-pointer items-center gap-4 px-5 py-3">
      <span class="flex-1 text-[16px] font-medium leading-snug">{{ label }}</span>
      <Toggle v-model="model" />
    </label>
    <p v-if="description" class="px-5 pb-1 pt-2 text-[13px] leading-snug text-muted">{{ description }}</p>
  </div>
</template>
