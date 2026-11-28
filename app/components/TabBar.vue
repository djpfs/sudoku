<script setup lang="ts">
const route = useRoute()
const history = useHistory()
const todayDone = computed(() => history.value.some((r) => r.daily === dateKey() && r.result === 'won'))
const tabs = computed(() => [
  { to: '/', label: 'Início', icon: 'home', active: route.path === '/' },
  { to: '/daily', label: 'Desafios diários', icon: 'calendar', active: route.path.startsWith('/daily'), badge: !todayDone.value },
  { to: '/me', label: 'Eu', icon: 'user', active: route.path.startsWith('/me') },
])
</script>

<template>
  <nav class="tabbar fixed inset-x-0 bottom-0 z-30 border-t pb-safe backdrop-blur-xl" style="background: var(--tab); border-color: var(--line)">
    <div class="mx-auto flex max-w-xl">
      <NuxtLink
        v-for="t in tabs"
        :key="t.to"
        :to="t.to"
        class="press flex flex-1 flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold"
        :style="{ color: t.active ? 'var(--primary)' : 'var(--muted)' }"
      >
        <span class="relative">
          <Icon :name="t.icon" :size="26" :stroke="t.active ? 2.3 : 1.9" />
          <span v-if="t.badge" class="absolute -right-1.5 -top-1 h-2.5 w-2.5 rounded-full ring-2" style="background: var(--danger); --tw-ring-color: var(--surface)" />
        </span>
        {{ t.label }}
      </NuxtLink>
    </div>
  </nav>
</template>
