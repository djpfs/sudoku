<script setup lang="ts">
import { GROUPS, LESSONS } from '~/utils/lessons'

const done = persisted<string[]>('sudoku:lessons', () => [])
const progress = computed(() => LESSONS.filter((l) => done.value.includes(l.id)).length)
const tab = ref<'app' | 'tech'>('tech')

const controls = [
  { icon: 'grid', title: 'Selecionar e preencher', text: 'Toque em uma célula vazia e depois em um número do teclado. O número pequeno abaixo de cada dígito mostra quantos ainda faltam no tabuleiro.' },
  { icon: 'pencil', title: 'Anotações', text: 'Com Anotações em ON, os números entram em miniatura como candidatos. Toque de novo no mesmo número para removê-lo da anotação.' },
  { icon: 'autoNotes', title: 'Anotar tudo', text: 'Preenche de uma vez as anotações de todas as células vazias com os candidatos possíveis. Ideal para os níveis Mestre e Extremo. Pode ser desfeito.' },
  { icon: 'target', title: 'Destacar número escolhido', text: 'Toque em um número do teclado sem célula vazia selecionada para iluminar onde ele já está e marcar com um ponto as células onde ele ainda pode entrar.' },
  { icon: 'eraser', title: 'Apagar', text: 'Limpa o número ou as anotações da célula selecionada. Números iniciais e números já confirmados não podem ser apagados.' },
  { icon: 'undo', title: 'Desfazer', text: 'Volta a última jogada, inclusive anotações. Pode ser usado várias vezes seguidas.' },
  { icon: 'bulb', title: 'Dica', text: 'Cada partida tem 3 dicas. Se houver um erro, a dica o aponta. Senão, mostra a próxima jogada lógica e explica a técnica antes de aplicar.' },
  { icon: 'target', title: 'Inserir mesmo número', text: 'Toque e segure um número para fixá-lo. Depois, cada célula tocada recebe esse número. Toque no número novamente para soltá-lo.' },
  { icon: 'pause', title: 'Pausar', text: 'O botão ao lado do tempo pausa a partida e esconde o tabuleiro. O jogo também pausa sozinho quando você sai do app.' },
  { icon: 'close', title: 'Erros', text: 'Com o limite de erros ligado, a partida termina no terceiro erro, com uma segunda chance por partida. A verificação automática marca em vermelho os números errados.' },
  { icon: 'medal', title: 'Pontuação', text: 'Cada acerto vale pontos conforme o nível, com 50% a mais se feito em até 10 segundos após o anterior. Completar linha, coluna, bloco ou todos os 9 de um número rende combos, e terminar rápido aumenta o bônus final.' },
  { icon: 'lock', title: 'Níveis', text: 'Fácil, Médio e Difícil já vêm liberados. Vença 5 partidas no Difícil para liberar o Especialista, 10 no Especialista para o Mestre e 14 no Mestre para o Extremo.' },
  { icon: 'calendar', title: 'Desafios diários', text: 'Um tabuleiro novo por dia, igual para todos. Complete todos os dias do mês para ganhar o troféu mensal.' },
  { icon: 'medal', title: 'Desafio semanal', text: 'Um tabuleiro de nível Mestre por semana, liberado para todos, com bônus de conclusão em dobro. Renova toda segunda-feira.' },
  { icon: 'flame', title: 'Dias seguidos', text: 'Vença pelo menos uma partida por dia para manter a sequência. Cada dia soma 5% de bônus na pontuação, até 50%. Com 7 dias seguidos você ganha uma dica extra por partida.' },
  { icon: 'leaf', title: 'Modo zen', text: 'Ative ao escolher a dificuldade para jogar sem cronômetro, sem pontuação e sem limite de erros.' },
  { icon: 'palette', title: 'Aparência', text: 'O botão de paleta no jogo ajusta o brilho e alterna entre claro, sépia e escuro, ou segue o tema do sistema.' },
  { icon: 'monitor', title: 'Atalhos de teclado', text: 'No computador: números 1 a 9 preenchem, setas movem a seleção, Backspace apaga, N liga as anotações, A anota tudo, H pede dica e Ctrl+Z desfaz.' },
]
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Como jogar" back />
    <div class="px-4 pt-4">
      <div class="card grid grid-cols-2 gap-1 p-1">
        <button
          v-for="t in [{ id: 'tech', l: 'Técnicas' }, { id: 'app', l: 'Controles do jogo' }] as const"
          :key="t.id"
          class="press rounded-[16px] py-2.5 text-sm font-semibold"
          :style="tab === t.id ? { background: 'var(--primary-strong)', color: '#fff' } : { color: 'var(--muted)' }"
          @click="tab = t.id"
        >
          {{ t.l }}
        </button>
      </div>

      <template v-if="tab === 'tech'">
        <div class="hero mt-4 flex items-center gap-4 rounded-[24px] p-5 text-white">
          <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/20"><Icon name="cap" :size="30" /></span>
          <div class="flex-1">
            <div class="text-lg font-extrabold leading-tight">Aprenda a resolver qualquer sudoku</div>
            <div class="mt-2 flex items-center gap-3">
              <div class="h-2 flex-1 overflow-hidden rounded-full bg-white/25"><div class="h-full rounded-full bg-white transition-all" :style="{ width: (progress / LESSONS.length) * 100 + '%' }" /></div>
              <span class="text-sm font-bold">{{ progress }}/{{ LESSONS.length }}</span>
            </div>
          </div>
        </div>

        <NuxtLink to="/me/rules" class="card press mt-4 flex items-center gap-4 p-4">
          <span class="flex h-10 w-10 items-center justify-center rounded-full text-white" style="background: #12b5cb"><Icon name="book" :size="20" /></span>
          <span class="flex-1"><span class="block font-bold">Regras do sudoku</span><span class="block text-[13px] text-muted">Comece por aqui se nunca jogou</span></span>
          <Icon name="chevron" :size="18" class="text-muted" />
        </NuxtLink>

        <section v-for="g in GROUPS" :key="g.id" class="mt-6">
          <div class="px-2 text-[13px] font-semibold uppercase tracking-wider text-muted">{{ g.title }}</div>
          <div class="px-2 pb-2 text-[13px] text-muted">{{ g.text }}</div>
          <div class="card overflow-hidden">
            <NuxtLink v-for="l in LESSONS.filter((x) => x.group === g.id)" :key="l.id" :to="`/me/howto/${l.id}`" class="lesson press flex items-center gap-4 px-4 py-3.5">
              <span
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[15px] font-extrabold"
                :style="done.includes(l.id) ? { background: 'var(--primary-strong)', color: '#fff' } : { background: 'var(--primary-soft)', color: 'var(--primary)' }"
              >
                <Icon v-if="done.includes(l.id)" name="check" :size="20" :stroke="3" />
                <template v-else>{{ LESSONS.indexOf(l) + 1 }}</template>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block font-bold">{{ l.title }}</span>
                <span class="block text-[13px] leading-snug text-muted">{{ l.summary }}</span>
              </span>
              <Icon name="chevron" :size="18" class="shrink-0 text-muted" />
            </NuxtLink>
          </div>
        </section>
      </template>

      <div v-else class="mt-4 flex flex-col gap-3">
        <div v-for="t in controls" :key="t.title" class="card flex gap-4 p-4">
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style="background: var(--primary-soft); color: var(--primary)"><Icon :name="t.icon" :size="22" /></span>
          <div>
            <h2 class="font-bold">{{ t.title }}</h2>
            <p class="mt-1 text-[14.5px] leading-relaxed text-muted">{{ t.text }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hero {
  background: linear-gradient(140deg, #ff9f0a 0%, #ff6a3d 100%);
  box-shadow: 0 14px 34px rgba(255, 120, 40, 0.3);
}
.lesson + .lesson {
  border-top: 1px solid var(--line);
}
</style>
