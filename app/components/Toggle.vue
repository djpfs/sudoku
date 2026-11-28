<script setup lang="ts">
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="model"
    class="relative inline-flex h-[31px] w-[51px] shrink-0 items-center rounded-full transition-colors duration-200"
    :style="{ background: model ? 'var(--primary)' : 'var(--toggle-off)' }"
    @click="model = !model"
  >
    <span
      class="absolute left-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-md transition-transform duration-200"
      :style="{ transform: model ? 'translateX(20px)' : 'translateX(0)' }"
    />
  </button>
</template>
