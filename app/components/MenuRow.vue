<script setup lang="ts">
import { NuxtLink } from '#components'

const props = defineProps<{ label: string; icon: string; color: string; to?: string; detail?: string }>()
const emit = defineEmits<{ click: [] }>()
const tag = computed(() => (props.to ? NuxtLink : 'button'))
</script>

<template>
  <component :is="tag" :to="to" :type="to ? undefined : 'button'" class="menu-row press flex w-full items-center gap-4 pl-4 text-left" @click="!to && emit('click')">
    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-white" :style="{ background: color }">
      <Icon :name="icon" :size="20" :stroke="2.2" />
    </span>
    <span class="row-body flex min-h-[56px] flex-1 items-center gap-2 pr-4">
      <span class="flex-1 text-[16px] font-medium">{{ label }}</span>
      <span v-if="detail" class="text-sm text-muted">{{ detail }}</span>
      <Icon name="chevron" :size="18" class="text-muted" />
    </span>
  </component>
</template>

<style scoped>
.menu-row + .menu-row .row-body {
  border-top: 1px solid var(--line);
}
</style>
