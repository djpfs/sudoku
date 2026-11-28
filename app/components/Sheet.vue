<script setup lang="ts">
const open = defineModel<boolean>({ required: true })
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px]" @click="open = false" />
    </Transition>
    <Transition name="sheet">
      <div v-if="open" class="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg px-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
        <div class="card max-h-[calc(100dvh-24px-env(safe-area-inset-top))] overflow-y-auto overscroll-contain" style="box-shadow: var(--shadow); border-radius: 26px">
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
